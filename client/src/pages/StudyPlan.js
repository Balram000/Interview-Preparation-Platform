import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../utils/axios';
import { Calendar, CheckCircle2, Circle, Flame, Loader2, PlusCircle, Sparkles } from 'lucide-react';

const ROLES = [
  'Full Stack Developer',
  'MERN Stack',
  'Frontend Developer',
  'Backend Developer',
  'Java Developer',
  'AI/ML Engineer',
  'Data Analyst'
];

const StudyPlan = () => {
  const { user } = useAuth();
  const { error: showError, success: showSuccess } = useToast();

  const [activePlan, setActivePlan] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [form, setForm] = useState({
    targetRole: user?.targetRole || 'Full Stack Developer',
    durationDays: 14,
    dailyHours: 2,
    skillLevel: user?.experienceLevel || 'Intermediate'
  });

  const loadPlans = useCallback(async () => {
    try {
      const res = await api.get('/study-plans');
      setActivePlan(res.data.activePlan);
      setMetrics(res.data.metrics);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to load study plan');
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await api.post('/study-plans', form);
      setActivePlan(res.data.plan);
      setMetrics(res.data.metrics);
      showSuccess('Personalized study plan generated!');
    } catch (err) {
      showError(err.response?.data?.message || 'Could not create study plan');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleTask = async (taskId) => {
    if (!activePlan) return;
    try {
      const res = await api.patch(`/study-plans/${activePlan._id}/tasks/${taskId}`);
      setActivePlan(res.data.plan);
      setMetrics(res.data.metrics);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to update task');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-600" size={32} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Personalized Study Plan</h1>
          <p className="text-sm text-slate-500 mt-1">Adaptive schedule prioritized around your weak topics, daily hours, and weekly assessments.</p>
        </div>

        {activePlan && (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm font-semibold">
              <Flame size={16} className="text-amber-600" />
              {activePlan.streak?.current || 0} day streak
            </div>
            <div className="px-4 py-2 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-sm font-semibold">
              {metrics?.completionPercent || 0}% Complete ({metrics?.completedTasks || 0}/{metrics?.totalTasks || 0})
            </div>
          </div>
        )}
      </div>

      {/* Generator Form */}
      <form onSubmit={handleGenerate} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Sparkles size={18} className="text-indigo-600" /> Generate New Study Schedule
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Target Role</label>
            <select
              value={form.targetRole}
              onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
            >
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Duration</label>
            <select
              value={form.durationDays}
              onChange={(e) => setForm({ ...form, durationDays: Number(e.target.value) })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value={7}>7 Days</option>
              <option value={14}>14 Days</option>
              <option value={30}>30 Days</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Daily Study Time</label>
            <select
              value={form.dailyHours}
              onChange={(e) => setForm({ ...form, dailyHours: Number(e.target.value) })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value={1}>1 hr / day</option>
              <option value={2}>2 hrs / day</option>
              <option value={3}>3 hrs / day</option>
              <option value={4}>4 hrs / day</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Skill Level</label>
            <select
              value={form.skillLevel}
              onChange={(e) => setForm({ ...form, skillLevel: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={creating}
              className="w-full bg-indigo-600 text-white py-2.5 px-4 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {creating ? <Loader2 className="animate-spin" size={16} /> : <PlusCircle size={16} />}
              {creating ? 'Building...' : 'Build Plan'}
            </button>
          </div>
        </div>
      </form>

      {/* Active Schedule */}
      {activePlan ? (
        <>
          {metrics?.weeklyProgress?.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {metrics.weeklyProgress.map((wp) => (
                <div key={wp.week} className="bg-white rounded-2xl border border-slate-200 p-4">
                  <div className="flex justify-between text-xs font-semibold text-slate-600 mb-2">
                    <span>{wp.week}</span>
                    <span>{wp.completed}/{wp.total} tasks ({wp.percent}%)</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div className="bg-indigo-600 h-2 rounded-full transition-all" style={{ width: `${wp.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {(activePlan.schedule || []).map((dayItem) => (
              <div
                key={dayItem.day}
                className={`bg-white rounded-2xl border shadow-sm p-5 ${
                  dayItem.isWeeklyAssessment ? 'border-violet-300 bg-violet-50/20' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div>
                    <span className="text-xs font-semibold text-indigo-600 uppercase">Day {dayItem.day}</span>
                    <h3 className="text-base font-bold text-slate-900">{dayItem.title}</h3>
                  </div>
                  {dayItem.isWeeklyAssessment && (
                    <span className="px-2.5 py-1 rounded-full bg-violet-100 text-violet-700 text-xs font-semibold">
                      Weekly Assessment
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  {(dayItem.tasks || []).map((task) => (
                    <button
                      key={task._id}
                      type="button"
                      onClick={() => handleToggleTask(task._id)}
                      className={`w-full text-left flex items-start gap-3 p-3 rounded-xl border transition ${
                        task.completed
                          ? 'bg-emerald-50/60 border-emerald-200 text-slate-500 line-through'
                          : 'bg-slate-50 border-slate-200 hover:border-indigo-300 text-slate-800'
                      }`}
                    >
                      {task.completed ? (
                        <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <Circle size={18} className="text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium">{task.title}</div>
                        <div className="text-xs text-slate-400 mt-0.5 uppercase">
                          {task.type} · {task.durationMinutes || 30} min
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Calendar className="mx-auto text-slate-300 mb-3" size={40} />
          <h3 className="text-lg font-semibold text-slate-800">No Study Plan Yet</h3>
          <p className="text-sm text-slate-500 mt-1">Choose your role, duration, and daily hours above to generate your personalized roadmap.</p>
        </div>
      )}
    </div>
  );
};

export default StudyPlan;
