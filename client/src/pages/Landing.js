import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ArrowRight,
  Brain,
  Code,
  FileText,
  BarChart3,
  MessageSquare,
  Calendar,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

const FEATURES = [
  {
    icon: Sparkles,
    title: 'AI Mock Interviews',
    desc: 'Role-tailored MCQ and descriptive sessions with 6-dimension evaluation, missing concepts, and suggested answers.'
  },
  {
    icon: Brain,
    title: 'In-Process ML Engine',
    desc: 'TF-IDF cosine similarity scoring, K-means weak-topic clustering, and Logistic Regression readiness prediction.'
  },
  {
    icon: FileText,
    title: 'PDF Resume & JD Matcher',
    desc: 'Upload PDF resumes to extract skills, audit ATS formatting, match job descriptions, and generate project questions.'
  },
  {
    icon: Code,
    title: 'DSA Code Analysis',
    desc: 'Java and JavaScript problem studio with Big-O complexity review and test-case trace analysis.'
  },
  {
    icon: MessageSquare,
    title: 'HR & STAR Practice',
    desc: '10 essential behavioral scenarios evaluated on clarity, relevance, STAR structure, and communication.'
  },
  {
    icon: Calendar,
    title: 'Adaptive Study Planner',
    desc: 'Personalized multi-week schedules prioritizing your weakest clusters with daily tasks and streak tracking.'
  }
];

const Landing = () => {
  const { user } = useAuth();

  return (
    <div className="bg-slate-50 text-slate-900">
      {/* Hero */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-20 md:py-24 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold mb-6">
            <Sparkles size={14} /> Built for Technical, DSA, System Design & HR Interviews
          </div>

          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-slate-900 max-w-4xl mx-auto leading-tight">
            Prepare smarter for engineering interviews with <span className="text-indigo-600">AI & ML diagnostics</span>
          </h1>

          <p className="mt-6 text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed">
            Practice realistic mock interviews, evaluate answers across six technical and communication dimensions, analyze your PDF resume, and follow a study plan driven by your real performance data.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to={user ? '/dashboard' : '/register'}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition shadow-sm"
            >
              {user ? 'Open Dashboard' : 'Start Free Preparation'} <ArrowRight size={18} />
            </Link>
            {!user && (
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-white border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition"
              >
                Sign In
              </Link>
            )}
          </div>

          <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto text-left">
            {[
              ['14 Technical Tracks', 'Java, MERN, DBMS, OS, CN, DSA, System Design, AI/ML'],
              ['6-Dimension Scoring', 'Accuracy, Conceptual, Relevance, Completeness, Clarity, Problem Solving'],
              ['Groq + OpenAI + ML', 'Structured LLM evaluation with deterministic TF-IDF fallback'],
              ['Real DB Analytics', 'Historical charts, K-means clusters, and readiness trends']
            ].map(([title, sub]) => (
              <div key={title} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-sm font-bold text-slate-900">{title}</div>
                <div className="text-xs text-slate-500 mt-1 leading-relaxed">{sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-slate-900">Complete Interview Preparation Workspace</h2>
          <p className="text-slate-500 mt-2">Every module reads and persists directly to your preparation profile.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                  <Icon size={20} />
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-2">{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Workflow */}
      <section className="bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-16 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">From weak-topic detection to interview readiness</h2>
            <p className="text-slate-500 mt-3 text-sm leading-relaxed">
              Every completed session updates your historical performance matrix. Our K-means topic clusterer separates weak concepts from mastered topics, while Logistic Regression estimates readiness with explicit confidence and data-size transparency.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-slate-700">
              {[
                '14 categorized technical question tracks with progress checkboxes',
                'Secure in-memory PDF parsing with zero unvalidated file execution',
                'Adaptive difficulty scaling based on recent rolling scores'
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <CheckCircle2 size={17} className="text-emerald-600 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
              <span>Live Architecture</span>
              <span className="text-indigo-600 flex items-center gap-1"><BarChart3 size={14} /> MERN + ML</span>
            </div>
            <div className="space-y-3 text-sm">
              {[
                ['1. Configure Session', 'Pick role, experience level, mode (Text / MCQ), and duration.'],
                ['2. Evaluate & Record', 'Receive structured 6-dimension scores and missing concepts.'],
                ['3. Cluster & Plan', 'K-means weak topics feed directly into your daily Study Plan.']
              ].map(([step, desc]) => (
                <div key={step} className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="font-semibold text-slate-900">{step}</div>
                  <div className="text-xs text-slate-500 mt-1">{desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
