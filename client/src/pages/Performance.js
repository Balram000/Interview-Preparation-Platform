import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/axios';
import { useToast } from '../context/ToastContext';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import {
  BarChart3,
  TrendingUp,
  Target,
  Brain,
  Award,
  BookOpen,
  Info
} from 'lucide-react';

const Performance = () => {
  const navigate = useNavigate();
  const { error: showError } = useToast();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = useCallback(async () => {
    try {
      const res = await api.get('/analytics/overview');
      setAnalytics(res.data.analytics);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to load analytics');
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <div className="h-8 w-56 bg-slate-200 rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-72 bg-white rounded-2xl border border-slate-200 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const summary = analytics?.summary || {};
  const readiness = summary.readiness || {};

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Performance Analytics & ML Insights</h1>
          <p className="text-sm text-slate-500 mt-1">Historical performance trends, topic clustering, and Logistic Regression readiness diagnostics.</p>
        </div>
        <button
          onClick={() => navigate('/interview')}
          className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition"
        >
          New Mock Interview
        </button>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <MetricCard icon={BookOpen} label="Completed Interviews" value={summary.totalInterviews ?? 0} />
        <MetricCard icon={TrendingUp} label="Average Score" value={`${summary.averageScore ?? 0}%`} />
        <MetricCard icon={Award} label="Best Score" value={`${summary.bestScore ?? 0}%`} />
        <MetricCard icon={Brain} label="ML Readiness" value={`${readiness.score ?? 0}%`} />
      </div>

      {/* ML Transparency Banner */}
      <div className="bg-white rounded-2xl border border-indigo-200 p-5 flex items-start gap-3">
        <Info className="text-indigo-600 shrink-0 mt-0.5" size={18} />
        <div className="text-sm space-y-1">
          <div className="font-semibold text-slate-900">
            Readiness Model: {readiness.modelType === 'logistic-regression' ? 'Personal Logistic Regression Classifier' : 'Baseline Average (Insufficient History)'} · Confidence {Math.round((readiness.confidence || 0) * 100)}%
          </div>
          <p className="text-slate-600 text-xs leading-relaxed">
            {readiness.limitations} · Adaptive difficulty suggestion: <span className="font-semibold text-indigo-700">{summary.nextDifficulty}</span> ({summary.difficultyReason})
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Interview Score & Readiness Trend */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
            <TrendingUp size={17} className="text-indigo-600" /> Score History & Readiness Trend
          </h2>
          <p className="text-xs text-slate-500 mb-4">Per-session score vs. rolling readiness average</p>
          {analytics?.readinessTrend?.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.readinessTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="session" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="score" name="Session Score" stroke="#4F46E5" strokeWidth={2.5} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="rollingAvg" name="Rolling Avg" stroke="#7C3AED" strokeWidth={2} strokeDasharray="4 4" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyChart message="Complete at least 1 mock interview to plot your score trajectory." />
          )}
        </div>

        {/* Technical vs HR Comparison */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
            <BarChart3 size={17} className="text-violet-600" /> Technical vs. HR Performance
          </h2>
          <p className="text-xs text-slate-500 mb-4">Average scores across technical/coding rounds vs. HR practice</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.technicalVsHr || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="avgScore" name="Average Score (%)" fill="#7C3AED" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Topic-Wise Scores */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
            <Target size={17} className="text-indigo-600" /> Topic-Wise Performance
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Clustered via {analytics?.clusterModel?.model || 'kmeans-v2'} (boundary {analytics?.clusterModel?.boundary ?? 60}%)
          </p>
          {analytics?.topicScores?.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.topicScores} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis dataKey="topic" type="category" width={110} tick={{ fontSize: 11, fill: '#475569' }} />
                  <Tooltip />
                  <Bar dataKey="score" name="Score (%)" fill="#4F46E5" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyChart message="Topic scores populate after completing interviews." />
          )}
        </div>

        {/* Weekly Improvement & Practice Completion */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">Weekly Improvement & Practice Completion</h2>
            <p className="text-xs text-slate-500">Sessions completed this week and question-bank mastery</p>
          </div>

          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.weeklyProgress || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="sessions" name="Sessions" fill="#16A34A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-2">
              <span>Technical Question Bank Completion</span>
              <span>
                {analytics?.practiceCompletion?.completedQuestions ?? 0} / {analytics?.practiceCompletion?.totalQuestions ?? 0} ({analytics?.practiceCompletion?.percent ?? 0}%)
              </span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2">
              <div
                className="bg-indigo-600 h-2 rounded-full transition-all"
                style={{ width: `${analytics?.practiceCompletion?.percent ?? 0}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard = ({ icon: Icon, label, value }) => (
  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
    <div className="flex items-center justify-between mb-2">
      <span className="text-xs font-semibold text-slate-500">{label}</span>
      <Icon size={17} className="text-indigo-600" />
    </div>
    <div className="text-2xl font-bold text-slate-900">{value}</div>
  </div>
);

const EmptyChart = ({ message }) => (
  <div className="h-64 flex items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-center px-4">
    <p className="text-sm text-slate-500">{message}</p>
  </div>
);

export default Performance;
