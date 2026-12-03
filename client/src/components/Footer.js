import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-200 text-slate-600">
      <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center">
            <Sparkles className="text-white" size={14} />
          </div>
          <span className="text-sm font-bold text-slate-900">InterviewAI Pro</span>
          <span className="text-xs text-slate-400">· AI & ML Interview Preparation</span>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-500">
          <Link to="/interview" className="hover:text-indigo-600 transition">Mock Interview</Link>
          <Link to="/technical-prep" className="hover:text-indigo-600 transition">Technical Prep</Link>
          <Link to="/resume-analyzer" className="hover:text-indigo-600 transition">Resume Analyzer</Link>
          <Link to="/study-plan" className="hover:text-indigo-600 transition">Study Plan</Link>
          <Link to="/privacy" className="hover:text-indigo-600 transition">Privacy</Link>
          <Link to="/terms" className="hover:text-indigo-600 transition">Terms</Link>
        </div>

        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} InterviewAI Pro
        </p>
      </div>
    </footer>
  );
};

export default Footer;
