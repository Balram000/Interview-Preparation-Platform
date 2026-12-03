import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, FileText, ArrowLeft } from 'lucide-react';

const CONTENT = {
  privacy: {
    title: 'Privacy Policy',
    icon: Shield,
    sections: [
      {
        heading: 'Data We Store',
        body: 'InterviewAI Pro stores your account profile, mock interview transcripts, evaluation feedback, resume analyses, coding submissions, and study plans in MongoDB solely to power your personalized preparation analytics.'
      },
      {
        heading: 'Security & Isolation',
        body: 'Passwords are hashed using bcrypt. Protected routes require signed JWT bearer tokens, and every user resource enforces strict server-side ownership validation. Uploaded resumes are processed in memory for text extraction and are not shared publicly.'
      },
      {
        heading: 'Account Control',
        body: 'You can update your profile or permanently delete your account and associated preparation history at any time from Profile Settings.'
      }
    ]
  },
  terms: {
    title: 'Terms of Service',
    icon: FileText,
    sections: [
      {
        heading: 'Platform Usage',
        body: 'InterviewAI Pro provides AI-assisted mock interviews, resume feedback, coding complexity analysis, and statistical readiness indicators for educational and interview preparation purposes.'
      },
      {
        heading: 'AI & ML Disclaimers',
        body: 'AI feedback and machine-learning readiness indicators reflect your recorded practice history on this platform and are intended as study guidance rather than a guarantee of hiring outcomes.'
      }
    ]
  }
};

const Legal = ({ type = 'terms' }) => {
  const doc = CONTENT[type] || CONTENT.terms;
  const Icon = doc.icon;

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-600 mb-6">
          <ArrowLeft size={16} /> Back to Home
        </Link>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Icon size={20} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">{doc.title}</h1>
          </div>

          <div className="space-y-6">
            {doc.sections.map((section) => (
              <div key={section.heading}>
                <h2 className="text-lg font-semibold text-slate-900 mb-2">{section.heading}</h2>
                <p className="text-slate-600 leading-relaxed text-sm">{section.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Legal;
