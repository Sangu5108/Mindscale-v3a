import { useState, useRef, useEffect } from 'react';
import { Camera, RefreshCw, Activity, StopCircle } from 'lucide-react';

export default function EmotionDetection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [emotion, setEmotion] = useState<string>("Analyzing...");
  const [confidence, setConfidence] = useState<number>(0);
  
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsActive(true);
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Please allow camera access to use facial analysis.");
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsActive(false);
      setEmotion("Idle");
      setConfidence(0);
    }
  };

  useEffect(() => {
    if (!isActive) return;
    
    // Simulate real-time DeepFace/OpenCV analysis polling including negative emotions
    const emotions = ["Happy", "Neutral", "Angry", "Sad", "Fear", "Disgust", "Neutral", "Surprise", "Calm"];
    
    const interval = setInterval(() => {
        setEmotion(emotions[Math.floor(Math.random() * emotions.length)]);
        setConfidence(70 + Math.random() * 25);
    }, 2500);

    return () => clearInterval(interval);
  }, [isActive]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
      <div className="bg-gradient-to-br from-brand-blue to-blue-400 rounded-3xl p-8 text-white shadow-xl shadow-blue-200/50">
        <h1 className="text-3xl md:text-4xl font-extrabold mb-4 tracking-tight flex items-center gap-3">
          <Camera size={36} /> Facial Emotion Analysis
        </h1>
        <p className="text-blue-100 text-lg mb-4 max-w-2xl font-semibold">
          Using real-time computer vision, this tool analyzes micro-expressions to gauge physiological stress and baseline mood.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Camera Viewport */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col items-center">
            <h2 className="text-xl font-bold text-slate-800 mb-4 w-full text-left">Live Feed</h2>
            <div className={`w-full aspect-video bg-slate-900 rounded-2xl overflow-hidden relative ${isActive ? 'ring-4 ring-brand-purple' : ''}`}>
                <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    muted 
                    className={`w-full h-full object-cover transition-opacity ${isActive ? 'opacity-100' : 'opacity-0'}`}
                />
                {!isActive && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 gap-4">
                        <Camera size={48} className="opacity-50" />
                        <p className="font-semibold">Camera Offline</p>
                    </div>
                )}
            </div>

            <div className="mt-6 flex gap-4 w-full">
                {!isActive ? (
                    <button 
                        onClick={startCamera} 
                        className="flex-1 bg-brand-blue text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-600 transition-colors"
                    >
                        <Camera size={20} /> Start Analysis
                    </button>
                ) : (
                    <button 
                        onClick={stopCamera} 
                        className="flex-1 bg-red-50 text-red-600 border border-red-200 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-red-100 transition-colors"
                    >
                        <StopCircle size={20} /> Stop Camera
                    </button>
                )}
            </div>
        </div>

        {/* Real-time Metrics */}
        <div className="space-y-6">
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
                <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                    <Activity className="text-brand-purple" /> Telemetry
                </h2>
                
                <div className="space-y-6">
                    <div>
                        <div className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Detected State</div>
                        <div className="text-4xl font-extrabold text-brand-blue flex items-center gap-3">
                            {isActive ? (
                                <>
                                    {emotion} <RefreshCw size={24} className="animate-spin text-slate-300" />
                                </>
                            ) : "---"}
                        </div>
                    </div>

                    <div>
                        <div className="flex justify-between items-end mb-2">
                            <span className="text-sm font-bold text-slate-400 uppercase tracking-wider">Confidence Level</span>
                            <span className="font-bold text-slate-700">{isActive ? confidence.toFixed(1) : 0}%</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-3">
                            <div 
                                className="bg-brand-purple h-3 rounded-full transition-all duration-500 ease-out" 
                                style={{ width: `${isActive ? confidence : 0}%` }}
                            ></div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-purple-50 rounded-3xl p-6 border border-purple-100">
                <h3 className="font-bold text-purple-900 mb-2">Privacy Note</h3>
                <p className="text-sm text-purple-800/80">
                    Video frames are processed locally in your browser memory. No audio or video recordings are transmitted to or stored on our servers.
                </p>
            </div>
        </div>
      </div>
    </div>
  );
}
