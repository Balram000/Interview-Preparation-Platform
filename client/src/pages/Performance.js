import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/axios';
import { TrendingUp, Award, Target, BookOpen, ArrowLeft, Sparkles, BarChart3 } from 'lucide-react';

const Performance = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [performances, setPerformances] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPerformanceData();
  }, []);

  const fetchPerformanceData = async () => {
    try {
      const [statsRes, perfRes] = await Promise.all([
        api.get('/performance/stats/overview'),
        api.get('/performance')
      ]);
      setStats(statsRes.data.stats);
      setPerformances(perfRes.data.performances);
    } catch (error) {
      console.error('Error fetching performance data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600">Loading performance data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50">
      <header className="bg-white/80 backdrop-blur-lg shadow-sm border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft size={24} />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
                <BarChart3 className="text-white" size={20} />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Performance Analytics</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatCard
            icon={<BookOpen className="text-primary-600" size={24} />}
            value={stats?.totalInterviews || 0}
            label="Interviews"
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
            value={stats?.categories?.length || 0}
            label="Categories"
            gradient="from-purple-50 to-purple-100"
          />
        </div>

        {stats?.skills && (
          <div className="bg-white rounded-2xl shadow-soft p-8 border border-gray-100 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Sparkles className="text-primary-600" size={24} />
              Skills Overview
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <SkillBar label="Technical" value={stats.skills.technical} color="bg-primary-600" />
              <SkillBar label="Communication" value={stats.skills.communication} color="bg-green-600" />
              <SkillBar label="Confidence" value={stats.skills.confidence} color="bg-yellow-600" />
              <SkillBar label="Problem Solving" value={stats.skills.problemSolving} color="bg-purple-600" />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-soft p-8 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <TrendingUp className="text-green-600" size={20} />
              Strong Topics
            </h2>
            {stats?.strongTopics?.length > 0 ? (
              <ul className="space-y-3">
                {stats.strongTopics.map((topic, index) => (
                  <li key={index} className="flex items-center gap-3 text-gray-700 bg-green-50 px-4 py-3 rounded-xl">
                    <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                    {topic}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">No strong topics yet. Complete more interviews!</p>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-soft p-8 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Target className="text-red-600" size={20} />
              Weak Topics
            </h2>
            {stats?.weakTopics?.length > 0 ? (
              <ul className="space-y-3">
                {stats.weakTopics.map((topic, index) => (
                  <li key={index} className="flex items-center gap-3 text-gray-700 bg-red-50 px-4 py-3 rounded-xl">
                    <span className="w-3 h-3 bg-red-500 rounded-full"></span>
                    {topic}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">No weak topics detected. Keep practicing!</p>
            )}
          </div>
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

const SkillBar = ({ label, value, color }) => (
  <div>
    <p className="text-sm font-semibold text-gray-700 mb-2">{label}</p>
    <div className="w-full bg-gray-200 rounded-full h-3">
      <div
        className={`${color} h-3 rounded-full transition-all`}
        style={{ width: `${value}%` }}
      ></div>
    </div>
    <p className="text-sm font-bold mt-2 text-gray-900">{value}%</p>
  </div>
);

export default Performance;
