import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../utils/axios';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import {
  BookOpen,
  TrendingUp,
  Target,
  Award,
  ArrowRight,
  Zap,
  Flame,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Clock
} from 'lucide-react';

const ROLES = [
  'Full Stack Developer',
  'MERN Stack',
  'Frontend Developer',
  'Backend Developer',
  'Java Developer',
  'DSA Round',
  'System Design',
  'AI/ML Engineer',
  'Data Analyst',
  'Cyber Security Analyst',
  'HR Interview'
];

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { error: showError } = useToast();

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [launchConfig, setLaunchConfig] = useState({
    role: user?.targetRole || 'Full Stack Developer',
    difficulty: user?.experienceLevel || 'Intermediate',
    mode: 'Text'
  });

  const fetchAnalytics = useCallback(async () => {
    try {
      const response = await api.get('/analytics/overview');
      setAnalytics(response.data.analytics);
    } catch (err) {
      showError(err.response?.data?.message || 'Unable to load dashboard analytics');
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const startInterview = () => {
    navigate('/interview', {
      state: {
        role: launchConfig.role,
        difficulty: launchConfig.difficulty,
        mode: launchConfig.mode,
        experienceLevel: launchConfig.difficulty,
        questionCount: 5,
        requestedDuration: 15
      }
    });
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <div className="h-8 w-64 bg-slate-200 rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 bg-white rounded-2xl border border-slate-200 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-72 bg-white rounded-2xl border border-slate-200 animate-pulse" />
          <div className="h-72 bg-white rounded-2xl border border-slate-200 animate-pulse" />
        </div>
      </div>
    );
  }

  const summary = analytics?.summary || {};
  const readiness = summary.readiness || {};

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Welcome Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome back, {user?.name}</h1>
          <p className="text-sm text-slate-500 mt-1">
            Target track: <span className="font-medium text-slate-700">{user?.targetRole || 'Full Stack Developer'}</span> · Suggested next difficulty:{' '}
            <span className="font-semibold text-indigo-600">{summary.nextDifficulty || user?.experienceLevel || 'Beginner'}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
            <Flame size={15} className="text-amber-600" />
            {analytics?.studyStreak || 0}d Streak
          </div>
          <Link
            to="/study-plan"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition"
          >
            <Calendar size={15} /> Study Plan
          </Link>
        </div>
      </div>

      {/* KPI Metrics (100% DB-backed) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <KpiCard
          icon={BookOpen}
          label="Interviews Completed"
          value={summary.totalInterviews ?? 0}
          sub={`Best score: ${summary.bestScore ?? 0}%`}
        />
        <KpiCard
          icon={TrendingUp}
          label="Average Score"
          value={`${summary.averageScore ?? 0}%`}
          sub={`Trend: ${summary.trend || 'stable'} (${summary.improvement >= 0 ? '+' : ''}${summary.improvement || 0}%)`}
        />
        <KpiCard
          icon={Award}
          label="Interview Readiness"
          value={`${summary.readinessScore ?? 0}%`}
          sub={`Confidence: ${Math.round((readiness.confidence || 0) * 100)}% (${readiness.modelType || 'baseline'})`}
          accent="indigo"
        />
        <KpiCard
          icon={Target}
          label="Practice Bank Progress"
          value={`${analytics?.practiceCompletion?.percent ?? 0}%`}
          sub={`${analytics?.practiceCompletion?.completedQuestions ?? 0}/${analytics?.practiceCompletion?.totalQuestions ?? 0} topics solved`}
        />
      </div>

      {/* Quick Mock Interview Launcher */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Zap size={18} className="text-indigo-600" /> Quick Start Mock Interview
          </h2>
          <Link to="/interview" className="text-xs font-semibold text-indigo-600 hover:underline">
            Advanced Config →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <select
            value={launchConfig.role}
            onChange={(e) => setLaunchConfig({ ...launchConfig, role: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 outline-none focus:border-indigo-600"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>

          <select
            value={launchConfig.difficulty}
            onChange={(e) => setLaunchConfig({ ...launchConfig, difficulty: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 outline-none focus:border-indigo-600"
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <select
            value={launchConfig.mode}
            onChange={(e) => setLaunchConfig({ ...launchConfig, mode: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 outline-none focus:border-indigo-600"
          >
            <option value="Text">Descriptive Text</option>
            <option value="MCQ">Multiple Choice (MCQ)</option>
          </select>

          <button
            onClick={startInterview}
            className="bg-indigo-600 text-white py-2.5 px-4 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition flex items-center justify-center gap-2"
          >
            Start Session <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* Charts & Topics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Weekly Activity & Average Score</h2>
              <p className="text-xs text-slate-500">Mock interviews and practice evaluations over the last 7 days</p>
            </div>
            <Link to="/performance" className="text-xs font-semibold text-indigo-600 hover:underline">
              Full Analytics
            </Link>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.weeklyProgress || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="avgScore" name="Avg Score (%)" fill="#4F46E5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Strongest & Weakest Topics */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">Topic Diagnostics (K-Means)</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {readiness.limitations || 'Clusters derived from your completed interview sessions.'}
            </p>
          </div>

          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-2 flex items-center gap-1.5">
              <CheckCircle2 size={14} /> Strongest Topics
            </div>
            {analytics?.strongTopics?.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {analytics.strongTopics.map((t) => (
                  <span key={t.topic} className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
                    {t.topic} ({t.score}%)
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">Complete an interview to identify strong topics.</p>
            )}
          </div>

          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-rose-700 mb-2 flex items-center gap-1.5">
              <AlertCircle size={14} /> Weakest Topics
            </div>
            {analytics?.weakTopics?.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {analytics.weakTopics.map((t) => (
                  <span key={t.topic} className="px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
                    {t.topic} ({t.score}%)
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">No weak topic clusters detected yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent History, Recommended Practice, Upcoming Goals */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Interviews */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Clock size={16} className="text-slate-400" /> Recent Interview History
          </h2>
          {analytics?.recentInterviews?.length > 0 ? (
            <div className="space-y-2.5">
              {analytics.recentInterviews.map((item) => (
                <div key={item._id} className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">{item.role}</div>
                    <div className="text-xs text-slate-500">
                      {item.difficulty} · {item.status} · {new Date(item.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <span className="text-sm font-bold text-indigo-600 ml-2">
                    {item.status === 'completed' ? `${item.totalScore}%` : 'In Progress'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No interviews yet. Launch your first mock session above.</p>
          )}
        </div>

        {/* Recommended Practice Sessions */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-base font-bold text-slate-900 mb-4">Recommended Practice</h2>
          <div className="space-y-3">
            {(analytics?.recommendedSessions || []).map((rec, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-semibold text-slate-900">{rec.focusTopic}</div>
                  <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 text-xs font-semibold">
                    {rec.difficulty}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">{rec.reason}</p>
                <button
                  type="button"
                  onClick={() => navigate('/interview', {
                    state: { role: rec.role, difficulty: rec.difficulty, mode: 'Text' }
                  })}
                  className="mt-2.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
                >
                  Practice now <ArrowRight size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Preparation Goals */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">Upcoming Study Goals</h2>
            <Link to="/study-plan" className="text-xs font-semibold text-indigo-600 hover:underline">
              Open Planner
            </Link>
          </div>
          {analytics?.upcomingGoals?.length > 0 ? (
            <div className="space-y-2.5">
              {analytics.upcomingGoals.map((goal, idx) => (
                <div key={idx} className="rounded-xl border border-slate-200 px-3.5 py-2.5">
                  <div className="text-xs font-semibold text-indigo-600 uppercase">Day {goal.day} · {goal.type}</div>
                  <div className="text-sm font-medium text-slate-800 mt-0.5">{goal.title}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-sm text-slate-500 space-y-3">
              <p>No active study plan tasks queued.</p>
              <Link
                to="/study-plan"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100"
              >
                Create Study Plan <ArrowRight size={14} />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const KpiCard = ({ icon: Icon, label, value, sub, accent }) => (
  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
    <div className="flex items-center justify-between mb-3">
      <span className="text-xs font-semibold text-slate-500">{label}</span>
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
        accent === 'indigo' ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-600'
      }`}>
        <Icon size={16} />
      </div>
    </div>
    <div className="text-2xl font-bold text-slate-900">{value}</div>
    <div className="text-xs text-slate-500 mt-1 truncate">{sub}</div>
  </div>
);

export default Dashboard;
