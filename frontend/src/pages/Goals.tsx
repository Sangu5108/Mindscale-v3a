import { useState, useEffect, useCallback } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Target, CheckCircle2, XCircle, AlertCircle, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

interface GoalMetrics {
  consistency: number;
  avg_effort: number;
  history?: any[];
}

export default function Goals() {
  const { user } = useAuth();
  
  const [hasCheckedIn, setHasCheckedIn] = useState(false);
  const [metrics, setMetrics] = useState<GoalMetrics | null>(null);
  const [goals, setGoals] = useState({ short_term: "", long_term: "" });
  const [isEditingGoals, setIsEditingGoals] = useState(false);
  
  // Form State
  const [action, setAction] = useState("yes");
  const [activity, setActivity] = useState("");
  const [effort, setEffort] = useState(5);
  const [saving, setSaving] = useState(false);

  const fetchGoalData = useCallback(async () => {
    if (!user) return;
    try {
      const [statusRes, metricsRes, currentGoalsRes] = await Promise.all([
        api.get(`/goals/${user.user_id}/status`),
        api.get(`/dashboard/${user.user_id}/metrics`),
        api.get(`/goals/${user.user_id}/current`)
      ]);
      setHasCheckedIn(statusRes.data.checked_in);
      setMetrics(metricsRes.data.goals);
      setGoals(currentGoalsRes.data);
    } catch (err) {
      console.error("Error fetching goals data", err);
    }
  }, [user]);

  useEffect(() => {
    fetchGoalData();
  }, [fetchGoalData]);

  const handleGoalUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      await api.put(`/goals/update`, {
        user_id: user.user_id,
        short_term: goals.short_term,
        long_term: goals.long_term
      });
      setIsEditingGoals(false);
    } catch (err) {
      console.error(err);
      alert("Failed to update goals. Please keep under 200 characters.");
    } finally {
      setSaving(false);
    }
  };

  const handleDailyCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    if (activity.trim().length < 5) {
      alert("Please provide a brief description of what you did.");
      return;
    }

    setSaving(true);
    try {
      await api.post('/goals/checkin', {
        user_id: user.user_id,
        goal_action: action,
        goal_activity: activity,
        effort_score: effort
      });
      setHasCheckedIn(true);
      fetchGoalData(); // Refresh rings
    } catch (err) {
      console.error(err);
      alert("Failed to submit daily check-in.");
    } finally {
      setSaving(false);
    }
  };

  // Rechart Data
  const consistencyVal = metrics?.consistency || 0;
  const effortVal = metrics?.avg_effort ? metrics.avg_effort * 10 : 0; // scale 1-10 to 100

  const consistencyData = [
    { name: 'Completed', value: consistencyVal, color: '#8A6DF1' },
    { name: 'Remaining', value: 100 - consistencyVal, color: '#f1f5f9' },
  ];
  
  const effortData = [
    { name: 'Effort', value: effortVal, color: '#4F8BF9' },
    { name: 'Remaining', value: 100 - effortVal, color: '#f1f5f9' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-blue-50 text-brand-blue rounded-xl">
            <Target size={28} />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800">Your Goal Tracker</h2>
            <p className="text-slate-500 font-medium">Manage your objectives and log daily progress.</p>
          </div>
        </div>

        {/* Active Goals Section */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 mb-8">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-700 text-lg">Current Objectives</h3>
                {!isEditingGoals && (
                    <button onClick={() => setIsEditingGoals(true)} className="text-sm font-bold text-brand-blue hover:underline">
                        Edit Goals
                    </button>
                )}
            </div>

            {isEditingGoals ? (
                <form onSubmit={handleGoalUpdate} className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-slate-500 mb-1">Short-Term Goal (This Month)</label>
                        <textarea 
                            value={goals.short_term}
                            onChange={(e) => setGoals({...goals, short_term: e.target.value})}
                            className="w-full bg-white border-2 border-slate-200 rounded-xl px-4 py-3 focus:border-brand-blue"
                            rows={2} maxLength={200} required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-500 mb-1">Long-Term Goal (6+ Months)</label>
                        <textarea 
                            value={goals.long_term}
                            onChange={(e) => setGoals({...goals, long_term: e.target.value})}
                            className="w-full bg-white border-2 border-slate-200 rounded-xl px-4 py-3 focus:border-brand-blue"
                            rows={2} maxLength={200} required
                        />
                    </div>
                    <div className="flex justify-end gap-3">
                        <button type="button" onClick={() => setIsEditingGoals(false)} className="px-5 py-2 rounded-xl text-slate-500 font-bold hover:bg-slate-200">Cancel</button>
                        <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-brand-blue text-white font-bold flex items-center gap-2">
                            <Save size={18} /> Save Updates
                        </button>
                    </div>
                </form>
            ) : (
                <div className="space-y-4">
                    <div>
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Short-Term</div>
                        <div className="text-slate-800 font-medium">{goals.short_term || "No short-term goal set."}</div>
                    </div>
                    <div>
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Long-Term</div>
                        <div className="text-slate-800 font-medium">{goals.long_term || "No long-term goal set."}</div>
                    </div>
                </div>
            )}
        </div>

        {/* Daily Check-In Section */}
        {!hasCheckedIn ? (
            <div className="bg-brand-blue/5 border border-brand-blue/20 rounded-2xl p-6 mb-8">
                <h3 className="font-bold text-brand-blue text-lg mb-4 flex items-center gap-2">
                   <Target size={20} /> Daily Goal Check-In
                </h3>
                <form onSubmit={handleDailyCheckIn} className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-3">Did you work towards your goals today?</label>
                        <div className="grid grid-cols-3 gap-3">
                            <label className={`cursor-pointer rounded-xl border-2 p-3 text-center transition-colors ${action === 'yes' ? 'border-green-500 bg-green-50 text-green-700' : 'border-slate-200 bg-white hover:border-green-200'}`}>
                                <input type="radio" value="yes" checked={action === 'yes'} onChange={(e) => setAction(e.target.value)} className="hidden" />
                                <CheckCircle2 size={24} className="mx-auto mb-1" />
                                <span className="font-bold">Yes</span>
                            </label>
                            <label className={`cursor-pointer rounded-xl border-2 p-3 text-center transition-colors ${action === 'partial' ? 'border-yellow-500 bg-yellow-50 text-yellow-700' : 'border-slate-200 bg-white hover:border-yellow-200'}`}>
                                <input type="radio" value="partial" checked={action === 'partial'} onChange={(e) => setAction(e.target.value)} className="hidden" />
                                <AlertCircle size={24} className="mx-auto mb-1" />
                                <span className="font-bold">Partial</span>
                            </label>
                            <label className={`cursor-pointer rounded-xl border-2 p-3 text-center transition-colors ${action === 'no' ? 'border-red-500 bg-red-50 text-red-700' : 'border-slate-200 bg-white hover:border-red-200'}`}>
                                <input type="radio" value="no" checked={action === 'no'} onChange={(e) => setAction(e.target.value)} className="hidden" />
                                <XCircle size={24} className="mx-auto mb-1" />
                                <span className="font-bold">No</span>
                            </label>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">What did you actually do?</label>
                        <textarea 
                            value={activity}
                            onChange={(e) => setActivity(e.target.value)}
                            placeholder="Briefly describe your efforts or why you couldn't work on them today..."
                            className="w-full bg-white border-2 border-slate-200 rounded-xl px-4 py-3 focus:border-brand-blue h-24"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2 flex justify-between">
                            <span>How much effort did you feel like you put in?</span>
                            <span className="text-brand-purple">{effort}/10</span>
                        </label>
                        <input 
                            type="range" 
                            min="1" max="10" 
                            value={effort}
                            onChange={(e) => setEffort(Number(e.target.value))}
                            className="w-full accent-brand-purple"
                        />
                    </div>

                    <button 
                        type="submit" 
                        disabled={saving}
                        className="w-full py-4 bg-brand-purple text-white rounded-xl font-bold shadow-lg shadow-purple-200 hover:bg-purple-600 transition-all text-lg"
                    >
                        {saving ? "Saving..." : "Log Progress"}
                    </button>
                </form>
            </div>
        ) : (
            <div className="bg-green-50 border border-green-200 text-green-800 rounded-2xl p-6 mb-8 text-center flex flex-col items-center">
                <CheckCircle2 size={48} className="mb-3 text-green-500" />
                <h3 className="font-bold text-xl mb-1">Check-In Completed!</h3>
                <p>You've already logged your progress for today. See you tomorrow!</p>
            </div>
        )}

        <div className="grid md:grid-cols-2 gap-8 mb-4">
          {/* Consistency Ring */}
          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col items-center">
            <h3 className="font-bold text-slate-600 mb-4">Consistency Score</h3>
            <div className="w-48 h-48 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={consistencyData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    startAngle={90}
                    endAngle={-270}
                    dataKey="value"
                    stroke="none"
                  >
                    {consistencyData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-3xl font-extrabold text-brand-purple">{consistencyVal.toFixed(0)}%</span>
              </div>
            </div>
          </div>

          {/* Effort Ring */}
          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col items-center">
            <h3 className="font-bold text-slate-600 mb-4">Avg Effort Score</h3>
            <div className="w-48 h-48 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={effortData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    startAngle={90}
                    endAngle={-270}
                    dataKey="value"
                    stroke="none"
                  >
                    {effortData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-3xl font-extrabold text-brand-blue">{metrics?.avg_effort || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
