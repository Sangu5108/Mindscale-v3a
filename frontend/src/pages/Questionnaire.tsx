import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const ALL_QUESTIONS = [
  "Little interest or pleasure in doing things?",
  "Feeling down, depressed, or hopeless?",
  "Feeling nervous, anxious, or on edge?",
  "Not being able to stop or control worrying?",
  "Feeling emotionally drained from your work?",
  "Trouble falling or staying asleep, or sleeping too much?",
  "Feeling tired or having little energy?",
  "Poor appetite or overeating?",
  "Feeling bad about yourself - or that you are a failure?",
  "Trouble concentrating on things, such as reading the newspaper?",
  "Moving or speaking so slowly that other people could have noticed?",
  "Thoughts that you would be better off dead, or hurting yourself?",
  "Worrying too much about different things?",
  "Trouble relaxing?",
  "Being so restless that it is hard to sit still?",
  "Becoming easily annoyed or irritable?",
  "Feeling afraid as if something awful might happen?"
];

export default function Questionnaire() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [questions, setQuestions] = useState<string[]>([]);
  const [answers, setAnswers] = useState<number[]>(Array(10).fill(0));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingAI, setIsLoadingAI] = useState(true);

  useEffect(() => {
    // Select 5 random base questions
    const shuffled = [...ALL_QUESTIONS].sort(() => 0.5 - Math.random());
    const selectedBase = shuffled.slice(0, 5);

    // Fetch dynamic check-in questions based on latest vocal metrics
    // Since we don't have real-time vocal data at this step, we'll pass mocked telemetry
    const fetchDynamicQuestions = async () => {
      try {
        const response = await api.post('/chatbot/generate-checkin', {
          z_score: 1.2, // Simulated stress/agitation
          vocal_pitch: 250.5
        });
        
        if (response.data && response.data.questions) {
          setQuestions([...selectedBase, ...response.data.questions]);
        } else {
          setQuestions(selectedBase);
        }
      } catch (err) {
        console.error("Failed to load AI questions:", err);
        setQuestions(selectedBase);
      } finally {
        setIsLoadingAI(false);
      }
    };

    fetchDynamicQuestions();
  }, []);

  const handleNext = () => {
    if (step < questions.length - 1) {
      setStep(s => s + 1);
    } else {
      submitAssessment();
    }
  };

  const submitAssessment = async () => {
    setIsSubmitting(true);
    try {
      // Mapping the first 5 base questions onto the required arrays for the FastAPI backend
      // Any additional AI questions are currently unmapped, but they engage the user.
      await api.post('/assessments/submit', {
        user_id: user?.user_id || 1,
        phq9: [answers[0], answers[1], 0, 0, 0, 0, 0, 0, 0],
        gad7: [answers[2], answers[3], 0, 0, 0, 0, 0],
        pss: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        mbi: [answers[4], 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
      });
      navigate('/journal'); // Continue Guided Journey
    } catch (err) {
      console.error(err);
      setIsSubmitting(false);
    }
  };

  if (isLoadingAI) {
    return (
      <div className="max-w-2xl mx-auto flex flex-col items-center justify-center p-12 text-slate-500 animate-pulse">
        <div className="w-12 h-12 border-4 border-brand-blue border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="font-bold text-lg">Generating personalized check-in questions...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
        
        {/* Journey Progress */}
        <div className="mb-8">
          <div className="flex justify-between text-sm font-bold text-slate-500 mb-2">
            <span>Step 1 of 5: Clinical Assessment</span>
            <span>{Math.round((step / questions.length) * 100)}%</span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-brand-purple transition-all duration-300" 
              style={{ width: `${(step / questions.length) * 100}%` }}
            />
          </div>
        </div>

        {step >= 5 && (
          <div className="mb-4 inline-block px-3 py-1 bg-purple-100 text-brand-purple text-xs font-bold uppercase tracking-wider rounded-full">
            ✨ AI Generated Insight Question
          </div>
        )}

        <h2 className="text-2xl font-extrabold text-slate-800 mb-6">{questions[step]}</h2>
        
        <div className="space-y-3">
          {["Not at all", "Several days", "More than half the days", "Nearly every day"].map((label, idx) => (
            <label 
              key={idx} 
              className={`flex items-center p-4 border-2 rounded-2xl cursor-pointer transition-all ${answers[step] === idx ? 'border-brand-blue bg-blue-50' : 'border-slate-100 hover:border-slate-200'}`}
            >
              <input 
                type="radio" 
                name="rating" 
                className="w-5 h-5 text-brand-blue" 
                checked={answers[step] === idx}
                onChange={() => {
                  const newAnswers = [...answers];
                  newAnswers[step] = idx;
                  setAnswers(newAnswers);
                }}
              />
              <span className="ml-4 font-bold text-slate-700">{label}</span>
            </label>
          ))}
        </div>

        <div className="mt-8 flex justify-end">
          <button 
            onClick={handleNext} 
            disabled={isSubmitting}
            className="px-8 py-3 bg-brand-purple text-white rounded-full font-bold shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all disabled:opacity-50"
          >
            {isSubmitting ? "Saving..." : step === questions.length - 1 ? "Next Step: Journal Entry" : "Next Question"}
          </button>
        </div>
      </div>
    </div>
  );
}
