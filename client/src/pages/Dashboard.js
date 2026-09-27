import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/axios';
import { BookOpen, TrendingUp, Target, LogOut, BarChart3, Award, FileText, Code, MessageSquare, Sparkles, ArrowRight, Zap } from 'lucide-react';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/performance/stats/overview');
      setStats(response.data.stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const startInterview = (role, difficulty, mode) => {
    navigate('/interview', { state: { role, difficulty, mode } });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50">
      <header className="bg-white/80 backdrop-blur-lg shadow-sm border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
              <Sparkles className="text-white" size={20} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">AI Interview Prep</h1>
              <p className="text-gray-600 text-sm">Welcome back, {user?.name}!</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl transition text-gray-700 font-medium"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            icon={<BookOpen className="text-primary-600" size={24} />}
            value={stats?.totalInterviews || 0}
            label="Interviews Completed"
            gradient="from-blue-50 to-blue-100"
          />
          <StatCard
            icon={<TrendingUp className="text-green-600" size={24} />}
            value={`${stats?.averageScore || 0}%`}
            label="Average Score"
            gradient="from-green-50 to-green-100"
          />
          <StatCard
            icon={<Award className="text-yellow-600" size={24} />}
            value={`${stats?.bestScore || 0}%`}
            label="Best Score"
            gradient="from-yellow-50 to-yellow-100"
          />
          <StatCard
            icon={<Target className="text-purple-600" size={24} />}
            value={user?.targetRole}
            label="Target Role"
            gradient="from-purple-50 to-purple-100"
          />
        </div>

        <div className="bg-white rounded-2xl shadow-soft p-8 border border-gray-100 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Zap className="text-primary-600" size={24} />
            Start New Interview
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Role</label>
              <select id="role-select" className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all bg-white cursor-pointer">
                <option value="Frontend Developer">Frontend Developer</option>
                <option value="Backend Developer">Backend Developer</option>
                <option value="Full Stack Developer">Full Stack Developer</option>
                <option value="Java Developer">Java Developer</option>
                <option value="Cyber Security Analyst">Cyber Security Analyst</option>
                <option value="Data Analyst">Data Analyst</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Difficulty</label>
              <select id="difficulty-select" className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all bg-white cursor-pointer">
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Mode</label>
              <select id="mode-select" className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all bg-white cursor-pointer">
                <option value="Text">Text Answer</option>
                <option value="MCQ">MCQ</option>
              </select>
            </div>
          </div>

          <button
            onClick={() => {
              const role = document.getElementById('role-select').value;
              const difficulty = document.getElementById('difficulty-select').value;
              const mode = document.getElementById('mode-select').value;
              startInterview(role, difficulty, mode);
            }}
            className="w-full bg-gradient-to-r from-primary-600 to-primary-700 text-white py-4 rounded-xl font-semibold hover:from-primary-700 hover:to-primary-800 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 text-lg"
          >
            Start Interview
            <ArrowRight size={20} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ActionCard
            icon={<BarChart3 size={32} className="text-primary-600" />}
            title="Performance Analytics"
            description="View detailed analytics of your interview performance"
            onClick={() => navigate('/performance')}
            gradient="from-blue-50 to-blue-100"
          />
          
          <ActionCard
            icon={<FileText size={32} className="text-green-600" />}
            title="Resume Analyzer"
            description="AI-powered resume analysis and optimization"
            onClick={() => navigate('/resume-analyzer')}
            gradient="from-green-50 to-green-100"
          />

          <ActionCard
            icon={<Code size={32} className="text-purple-600" />}
            title="Coding Round"
            description="Practice coding problems with multiple languages"
            onClick={() => navigate('/coding-round')}
            gradient="from-purple-50 to-purple-100"
          />

          <ActionCard
            icon={<MessageSquare size={32} className="text-orange-600" />}
            title="HR Interview Practice"
            description="Practice HR questions with AI feedback"
            onClick={() => navigate('/hr-interview')}
            gradient="from-orange-50 to-orange-100"
          />
        </div>
      </main>
    </div>
  );
};

const StatCard = ({ icon, value, label, gradient }) => (
  <div className={`bg-gradient-to-br ${gradient} rounded-2xl p-6 shadow-soft border border-gray-100`}>
    <div className="flex items-center justify-between mb-4">
      {icon}
      <span className="text-sm text-gray-500 font-medium">Total</span>
    </div>
    <p className="text-3xl font-bold text-gray-900">{value}</p>
    <p className="text-gray-600 text-sm">{label}</p>
  </div>
);

const ActionCard = ({ icon, title, description, onClick, gradient }) => (
  <button
    onClick={onClick}
    className={`bg-gradient-to-br ${gradient} rounded-2xl p-6 shadow-soft border border-gray-100 hover:shadow-lg transition-all text-left group`}
  >
    <div className="mb-4 group-hover:scale-110 transition-transform">{icon}</div>
    <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
    <p className="text-gray-600 text-sm">{description}</p>
    <div className="mt-4 flex items-center gap-2 text-primary-600 font-medium group-hover:gap-3 transition-all">
      Get Started
      <ArrowRight size={16} />
    </div>
  </button>
);

export default Dashboard;
