import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/axios';
import { useToast } from '../context/ToastContext';
import {
  Users,
  FileText,
  HelpCircle,
  TrendingUp,
  Trash2,
  ShieldCheck,
  Search,
  Activity,
  Plus,
  Loader2,
  UserCheck,
  UserX
} from 'lucide-react';

const AdminPanel = () => {
  const { error: showError, success: showSuccess } = useToast();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users');

  const [newQuestion, setNewQuestion] = useState({
    category: 'JavaScript',
    difficulty: 'Intermediate',
    type: 'Text',
    question: '',
    correctAnswer: '',
    explanation: '',
    topics: ''
  });
  const [creatingQuestion, setCreatingQuestion] = useState(false);

  const fetchAdminData = useCallback(async () => {
    try {
      const [statsRes, usersRes, qRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get(`/admin/users?search=${encodeURIComponent(search)}`),
        api.get('/admin/questions?limit=25')
      ]);
      setStats(statsRes.data.stats);
      setUsers(usersRes.data.users || []);
      setQuestions(qRes.data.questions || []);
      setCategories(qRes.data.categories || []);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to load admin console');
    } finally {
      setLoading(false);
    }
  }, [search, showError]);

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  const handleToggleActive = async (user) => {
    try {
      const res = await api.patch(`/admin/users/${user._id}`, { isActive: !user.isActive });
      setUsers((prev) => prev.map((u) => (u._id === user._id ? res.data.user : u)));
      showSuccess(`User ${res.data.user.isActive ? 'activated' : 'deactivated'}`);
    } catch (err) {
      showError(err.response?.data?.message || 'Action failed');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Delete this user and all their platform data?')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      showSuccess('User deleted');
      fetchAdminData();
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const handleCreateQuestion = async (e) => {
    e.preventDefault();
    setCreatingQuestion(true);
    try {
      const payload = {
        ...newQuestion,
        topics: newQuestion.topics.split(',').map((s) => s.trim()).filter(Boolean),
        expectedKeywords: newQuestion.topics.split(',').map((s) => s.trim()).filter(Boolean)
      };
      await api.post('/questions', payload);
      showSuccess('Question added to bank');
      setNewQuestion({
        category: 'JavaScript',
        difficulty: 'Intermediate',
        type: 'Text',
        question: '',
        correctAnswer: '',
        explanation: '',
        topics: ''
      });
      fetchAdminData();
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to create question');
    } finally {
      setCreatingQuestion(false);
    }
  };

  const handleDeleteQuestion = async (id) => {
    try {
      await api.delete(`/questions/${id}`);
      setQuestions((prev) => prev.filter((q) => q._id !== id));
      showSuccess('Question removed');
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to delete question');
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
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="text-indigo-600" size={24} /> Admin Operations Console
          </h1>
          <p className="text-sm text-slate-500 mt-1">Manage users, question bank, platform telemetry, and AI provider health.</p>
        </div>
      </div>

      {/* Platform Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard icon={Users} label="Total Users" value={stats?.totalUsers ?? 0} sub={`${stats?.activeUsers ?? 0} active`} />
        <StatCard icon={FileText} label="Interviews" value={stats?.totalInterviews ?? 0} sub={`Avg score ${stats?.averageScore ?? 0}%`} />
        <StatCard icon={HelpCircle} label="Active Questions" value={stats?.activeQuestions ?? 0} sub={`Top: ${stats?.topCategory || 'N/A'}`} />
        <StatCard icon={TrendingUp} label="Today Interviews" value={stats?.todayInterviews ?? 0} sub={`${stats?.totalResumes ?? 0} resumes · ${stats?.totalStudyPlans ?? 0} plans`} />
      </div>

      {/* AI Provider & System Health */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <h2 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
          <Activity size={16} className="text-indigo-600" /> AI & Infrastructure Health
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="text-xs text-slate-500">Primary LLM (Groq)</div>
            <div className="font-semibold text-slate-900 mt-0.5">
              {stats?.aiStatus?.primary?.configured ? `Connected (${stats.aiStatus.primary.model})` : 'Not Configured'}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="text-xs text-slate-500">Fallback LLM (OpenAI)</div>
            <div className="font-semibold text-slate-900 mt-0.5">
              {stats?.aiStatus?.fallback?.configured ? `Connected (${stats.aiStatus.fallback.model})` : 'Not Configured'}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="text-xs text-slate-500">MongoDB Connection</div>
            <div className="font-semibold text-slate-900 mt-0.5 capitalize">{stats?.databaseStatus || 'unknown'}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
            activeTab === 'users' ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
          }`}
        >
          Users ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('questions')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
            activeTab === 'questions' ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
          }`}
        >
          Question Bank ({questions.length})
        </button>
      </div>

      {activeTab === 'users' ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900">User Management</h2>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, role..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-600"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3 text-left">User</th>
                  <th className="px-5 py-3 text-left">Role</th>
                  <th className="px-5 py-3 text-left">Target Track</th>
                  <th className="px-5 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900">{u.name}</div>
                      <div className="text-xs text-slate-500">{u.email}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{u.targetRole}</td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        u.isActive !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                      }`}>
                        {u.isActive !== false ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      <button
                        onClick={() => handleToggleActive(u)}
                        title={u.isActive !== false ? 'Suspend User' : 'Activate User'}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                      >
                        {u.isActive !== false ? <UserX size={15} /> : <UserCheck size={15} />}
                      </button>
                      <button
                        onClick={() => handleDeleteUser(u._id)}
                        title="Delete User"
                        className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateQuestion} className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Plus size={17} className="text-indigo-600" /> Add Question
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={newQuestion.category}
                onChange={(e) => setNewQuestion({ ...newQuestion, category: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {(categories.length > 0 ? categories : ['JavaScript', 'React', 'Node.js', 'Java', 'DSA']).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select
                value={newQuestion.difficulty}
                onChange={(e) => setNewQuestion({ ...newQuestion, difficulty: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <textarea
              required
              rows={3}
              placeholder="Question prompt..."
              value={newQuestion.question}
              onChange={(e) => setNewQuestion({ ...newQuestion, question: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none"
            />
            <textarea
              rows={2}
              placeholder="Reference answer / explanation..."
              value={newQuestion.explanation}
              onChange={(e) => setNewQuestion({ ...newQuestion, explanation: e.target.value, correctAnswer: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none"
            />
            <input
              type="text"
              placeholder="Topics / keywords (comma-separated)"
              value={newQuestion.topics}
              onChange={(e) => setNewQuestion({ ...newQuestion, topics: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none"
            />
            <button
              type="submit"
              disabled={creatingQuestion}
              className="w-full bg-indigo-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50"
            >
              {creatingQuestion ? 'Saving...' : 'Add Question'}
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900">Recent Questions</h2>
            <div className="space-y-2.5 max-h-[520px] overflow-y-auto">
              {questions.map((q) => (
                <div key={q._id} className="rounded-xl border border-slate-200 p-3.5 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-indigo-600">{q.category} · {q.difficulty} · {q.type}</div>
                    <div className="text-sm font-medium text-slate-900 mt-1">{q.question}</div>
                  </div>
                  <button
                    onClick={() => handleDeleteQuestion(q._id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg shrink-0"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, sub }) => (
  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
    <div className="flex items-center justify-between mb-2">
      <span className="text-xs font-semibold text-slate-500">{label}</span>
      <Icon size={17} className="text-indigo-600" />
    </div>
    <div className="text-2xl font-bold text-slate-900">{value}</div>
    <div className="text-xs text-slate-500 mt-1">{sub}</div>
  </div>
);

export default AdminPanel;
