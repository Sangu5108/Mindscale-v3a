import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Activity, Brain, CheckCircle, HeartPulse, Mic } from 'lucide-react';
import { XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState<any>(null);

  useEffect(() => {
    const fetchMetrics = () => {
      if (user) {
        api.get(`/dashboard/${user.user_id}/metrics`)
          .then(res => setMetrics(res.data))
          .catch(err => console.error(err));
      }
    };
    
    // Fetch immediately on mount
    fetchMetrics();
    
    // Poll every 10 seconds to ensure real-time updates after inputs
    const interval = setInterval(fetchMetrics, 10000);
    return () => clearInterval(interval);
  }, [user]);

  // Transform history for LineChart (reverse to get chronological order)
  const historyData = metrics?.history ? [...metrics.history].reverse().map((h: any) => ({
    date: h.date,
    mci: h.mindscale_composite_index
  })) : []; 

  const getWellnessDesc = (grade: string) => {
    switch (grade) {
      case "Healthy": return {
        desc: "Your data indicates excellent emotional stability, high resilience, and low physiological stress. You are currently maintaining a strong mental equilibrium.",
        actions: ["Continue your current positive habits", "Log your journal occasionally to maintain baseline data", "Use this energy to tackle complex tasks"]
      };
      case "Stressed": return {
        desc: "You are carrying a moderate cognitive load and elevated stress markers are present. Your system is working harder than usual to maintain balance.",
        actions: ["Prioritize obtaining 7-8 hours of sleep", "Schedule a 15-minute unplugged break today", "Consider a breathing exercise in the Voice module"]
      };
      case "At Risk": return {
        desc: "Multiple biomarkers indicate escalating distress and emotional depletion. Your current routine may be becoming unsustainable.",
        actions: ["We strongly recommend completing a full clinical assessment", "Review your long-term goals and adjust expectations", "Talk to a trusted friend or mentor about your workload"]
      };
      case "Crisis": return {
        desc: "Critical distress levels detected across your psychological and physiological analytics. Please prioritize your immediate safety and well-being.",
        actions: ["Take an immediate break from current stressors", "Review our local support and clinic resources on the Nearby Clinics tab", "Reach out to a healthcare professional"]
      };
      default: return {
        desc: "Complete more tracking exercises across the platform to build your comprehensive mental profile.",
        actions: ["Take the Clinical Assessment", "Speak into the Voice Analyzer", "Write a Journal Entry"]
      };
    }
  };

  const wellnessDetails = getWellnessDesc(metrics?.grade || "");

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-brand-blue to-blue-400 rounded-3xl p-8 md:p-12 text-white shadow-xl shadow-blue-200/50">
        <h1 className="text-3xl md:text-5xl font-extrabold mb-4 tracking-tight">Your Mental Wellness Journey</h1>
        <p className="text-blue-100 text-lg md:text-xl mb-8 max-w-2xl font-semibold leading-relaxed">
          MindScale AI combines clinical psychology with advanced voice and NLP analytics to provide a holistic view of your mental state.
        </p>
        <button 
          onClick={() => navigate('/assessments')} 
          className="bg-white text-brand-blue px-8 py-3 rounded-full font-extrabold shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all flex items-center gap-2"
        >
          <Activity size={20} />
          Start Analysis Journey
        </button>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 mb-4 px-2">Quick Navigation</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <ActionCard icon={<HeartPulse size={24} />} title="Assessments" desc="Clinical forms" onClick={() => navigate('/assessments')} />
          <ActionCard icon={<Brain size={24} />} title="Journal" desc="NLP analytics" onClick={() => navigate('/journal')} />
          <ActionCard icon={<Mic size={24} />} title="Voice" desc="Acoustic vibes" onClick={() => navigate('/voice')} />
          <ActionCard icon={<CheckCircle size={24} />} title="Goals" desc="Track progress" onClick={() => navigate('/goals')} />
        </div>
      </div>

      {/* Metrics Section */}
      {metrics?.has_data ? (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-800">Detailed Wellness Status</h2>
              <span className="text-xs font-bold bg-green-50 text-green-600 px-3 py-1 rounded-full flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> Live Sync Active
              </span>
            </div>
            
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="text-center w-full md:w-1/3 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                <div className="text-sm font-bold text-slate-400 tracking-widest uppercase mb-2">Composite Index</div>
                <div className="text-6xl font-extrabold text-brand-purple mb-4">{metrics.mci?.toFixed(1) || "0.0"}</div>
                <div className="inline-block px-5 py-2 bg-brand-purple text-white rounded-full text-lg font-bold shadow-md w-full">
                  Grade: {metrics.grade || "N/A"}
                </div>
                <div className="mt-4 text-left">
                  <p className="text-sm text-slate-600 font-medium leading-relaxed mb-4">
                    {wellnessDetails.desc}
                  </p>
                  <div className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Recommended Actions</h4>
                    <ul className="space-y-2">
                      {wellnessDetails.actions.map((action, idx) => (
                        <li key={idx} className="flex gap-2 text-sm text-slate-700 font-medium items-start">
                          <CheckCircle size={16} className="text-brand-blue shrink-0 mt-0.5" />
                          <span>{action}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
              <div className="w-full md:w-2/3">
                <h3 className="text-sm font-bold text-slate-500 mb-4 text-center">Biomarker Assessment Breakdown</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <BiomarkerCard 
                    title="Psychological Index" 
                    score={metrics.sub_scores?.psychological || 0} 
                    color="#8A6DF1"
                    desc={
                      (metrics.sub_scores?.psychological || 0) >= 70 ? "Optimal clinical scores indicating strong baseline stability." :
                      (metrics.sub_scores?.psychological || 0) >= 40 ? "Moderate clinical symptoms requiring attention." :
                      "Elevated clinical distress indicators."
                    }
                  />
                  <BiomarkerCard 
                    title="NLP Emotion" 
                    score={metrics.sub_scores?.nlp || 0} 
                    color="#4F8BF9"
                    desc={
                      (metrics.sub_scores?.nlp || 0) >= 70 ? "Positive linguistic sentiment and cognitive reframing." :
                      (metrics.sub_scores?.nlp || 0) >= 40 ? "Mixed sentiment in expressed daily thoughts." :
                      "Negative textual sentiment patterns."
                    }
                  />
                  <BiomarkerCard 
                    title="Voice Emotion" 
                    score={metrics.sub_scores?.voice || 0} 
                    color="#F59E0B"
                    desc={
                      (metrics.sub_scores?.voice || 0) >= 70 ? "Calm and steady vocal resonance." :
                      (metrics.sub_scores?.voice || 0) >= 40 ? "Slight tension and pitch variations." :
                      "High physiological stress in acoustic markers."
                    }
                  />
                  <BiomarkerCard 
                    title="Goal Progress" 
                    score={metrics.sub_scores?.goals || 0} 
                    color="#10B981"
                    desc={
                      (metrics.sub_scores?.goals || 0) >= 70 ? "Excellent daily habit consistency." :
                      (metrics.sub_scores?.goals || 0) >= 40 ? "Average engagement with daily routines." :
                      "Low daily routine adherence."
                    }
                  />
                </div>
              </div>
            </div>
            {metrics.history && metrics.history[0]?.analysis_insight && (
              <div className="mt-8 p-5 bg-blue-50 text-blue-900 rounded-2xl text-md font-medium border border-blue-100">
                💡 <b>AI Behavioral Insight:</b> {metrics.history[0].analysis_insight}
              </div>
            )}
          </div>
          
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 mt-6">
            <h2 className="text-xl font-bold text-slate-800 mb-6">Daily MCI Trending</h2>
            <div className="h-80 w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <LineChart data={historyData} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                   <XAxis dataKey="date" tick={{fontSize: 12, fill: '#64748b'}} tickMargin={10} axisLine={false} tickLine={false} />
                   <YAxis domain={[0, 100]} tick={{fontSize: 12, fill: '#64748b'}} axisLine={false} tickLine={false} />
                   <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                   <Line type="monotone" dataKey="mci" stroke="#4F8BF9" strokeWidth={4} activeDot={{ r: 8, fill: '#4F8BF9', stroke: '#fff', strokeWidth: 2 }} dot={{ r: 4, fill: '#4F8BF9', strokeWidth: 0 }} />
                 </LineChart>
               </ResponsiveContainer>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-12 shadow-sm border border-slate-100 text-center">
          <div className="w-20 h-20 bg-blue-50 text-brand-blue rounded-full flex items-center justify-center mx-auto mb-6">
             <Activity size={40} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">No Assessment Data Yet</h2>
          <p className="text-slate-500 mt-3 max-w-lg mx-auto mb-8 text-lg">Complete your clinical assessment and NLP journal to unlock your daily MindScale composite index and graphical analytics.</p>
          <button onClick={() => navigate('/assessments')} className="bg-brand-blue text-white px-8 py-3 rounded-full font-bold hover:shadow-lg transition-all shadow-md">Start Assessment</button>
        </div>
      )}
    </div>
  );
}

function BiomarkerCard({ title, score, desc, color }: any) {
  const dashArray = 2 * Math.PI * 36;
  const dashOffset = dashArray - (dashArray * (score || 0)) / 100;

  return (
    <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">{title}</h3>
      <div className="relative w-20 h-20 mb-3 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 96 96">
          <circle cx="48" cy="48" r="36" className="stroke-slate-200" strokeWidth="8" fill="none" />
          <circle cx="48" cy="48" r="36" stroke={color} strokeWidth="8" fill="none" strokeDasharray={dashArray} strokeDashoffset={dashOffset} strokeLinecap="round" className="transition-all duration-1000 ease-out" />
        </svg>
        <span className="absolute text-xl font-extrabold text-slate-800">{score.toFixed(0)}</span>
      </div>
      <p className="text-xs text-slate-500 font-medium leading-relaxed">{desc}</p>
    </div>
  );
}

function ActionCard({ icon, title, desc, onClick }: any) {
  return (
    <div 
      onClick={onClick}
      className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:border-brand-blue hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group"
    >
      <div className="text-slate-400 group-hover:text-brand-blue transition-colors mb-3">
        {icon}
      </div>
      <h3 className="font-bold text-slate-800">{title}</h3>
      <p className="text-sm text-slate-500 font-medium">{desc}</p>
    </div>
  );
}
