import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../utils/axios';
import {
  FileText,
  Upload,
  CheckCircle,
  XCircle,
  AlertCircle,
  Sparkles,
  Loader2,
  X,
  Trash2,
  Clock,
  HelpCircle,
  Briefcase
} from 'lucide-react';

const ROLES = [
  'Full Stack Developer',
  'MERN Stack',
  'Frontend Developer',
  'Backend Developer',
  'Java Developer',
  'AI/ML Engineer',
  'Data Analyst',
  'Cyber Security Analyst'
];

const ResumeAnalyzer = () => {
  const { user } = useAuth();
  const { error: showError, success: showSuccess } = useToast();

  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [targetRole, setTargetRole] = useState(user?.targetRole || 'Full Stack Developer');
  const [pdfFile, setPdfFile] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchHistory = useCallback(async () => {
    try {
      const res = await api.get('/resume/history');
      setHistory(res.data.resumes || []);
    } catch {
      // Ignore silent history fetch error
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handlePdfUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      showError('Only PDF files are supported.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showError('PDF size must be 5MB or less.');
      return;
    }
    setPdfFile(file);
  };

  const handleAnalyze = async () => {
    if (!resumeText.trim() && !pdfFile) {
      setError('Please upload a PDF resume or paste your resume text.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      let response;
      if (pdfFile) {
        const formData = new FormData();
        formData.append('resume', pdfFile);
        formData.append('targetRole', targetRole);
        if (jobDescription.trim()) formData.append('jobDescription', jobDescription.trim());
        if (resumeText.trim()) formData.append('resumeText', resumeText.trim());
        response = await api.post('/resume/analyze', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        response = await api.post('/resume/analyze', {
          resumeText: resumeText.trim(),
          targetRole,
          jobDescription: jobDescription.trim()
        });
      }

      setAnalysisResult({
        extractedData: response.data.extractedData,
        analysis: response.data.analysis,
        source: response.data.source
      });
      showSuccess('Resume analysis saved!');
      fetchHistory();
    } catch (err) {
      const msg = err.response?.data?.message || 'Resume analysis failed.';
      setError(msg);
      showError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteHistory = async (id) => {
    try {
      await api.delete(`/resume/${id}`);
      setHistory((prev) => prev.filter((item) => item._id !== id));
      showSuccess('Analysis removed');
    } catch {
      showError('Could not delete record');
    }
  };

  const analysis = analysisResult?.analysis;
  const extracted = analysisResult?.extractedData;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">AI Resume Analyzer & ATS Matcher</h1>
        <p className="text-sm text-slate-500 mt-1">
          Upload your PDF resume, compare against a target role or job description, and generate project-specific interview questions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Form */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Target Role</label>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-indigo-600 outline-none"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Upload PDF Resume (Max 5MB)</label>
              {pdfFile ? (
                <div className="flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="text-indigo-600 shrink-0" size={20} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{pdfFile.name}</p>
                      <p className="text-xs text-slate-500">{(pdfFile.size / 1024).toFixed(1)} KB</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPdfFile(null)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <label className="block border-2 border-dashed border-slate-300 rounded-xl p-5 text-center hover:border-indigo-500 cursor-pointer transition">
                  <input type="file" accept="application/pdf" onChange={handlePdfUpload} className="hidden" />
                  <Upload className="mx-auto text-slate-400 mb-2" size={24} />
                  <p className="text-sm font-medium text-slate-700">Click to select a PDF file</p>
                  <p className="text-xs text-slate-400 mt-0.5">Parsed securely in memory</p>
                </label>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Or Paste Resume Text</label>
              <textarea
                rows={6}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste resume content if you prefer not to upload a PDF..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-indigo-600 outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Job Description (Optional)</label>
              <textarea
                rows={4}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste a target job description to compute keyword & TF-IDF match score..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-indigo-600 outline-none resize-none"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 flex items-center gap-2">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <button
              onClick={handleAnalyze}
              disabled={loading}
              className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
              {loading ? 'Analyzing Resume...' : 'Analyze Resume'}
            </button>
          </div>

          {/* Saved History */}
          {history.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <h2 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <Clock size={16} className="text-slate-400" /> Recent Resume Analyses
              </h2>
              <div className="space-y-2">
                {history.slice(0, 5).map((item) => (
                  <div
                    key={item._id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2.5 hover:bg-slate-50"
                  >
                    <button
                      type="button"
                      onClick={() => setAnalysisResult({
                        extractedData: item.extractedData,
                        analysis: item.analysis,
                        source: item.source
                      })}
                      className="text-left min-w-0 flex-1"
                    >
                      <div className="text-sm font-medium text-slate-900 truncate">{item.fileName}</div>
                      <div className="text-xs text-slate-500">
                        {item.targetRole} · ATS {item.analysis?.atsScore ?? 0}%
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteHistory(item._id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-7 space-y-5">
          {analysis ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <ScoreTile label="Overall Fit" value={`${analysis.score}%`} />
                <ScoreTile label="ATS Score" value={`${analysis.atsScore}%`} />
                <ScoreTile label="Completeness" value={`${analysis.completenessScore ?? analysis.score}%`} />
                <ScoreTile
                  label="JD Match"
                  value={analysis.jdMatchScore !== null && analysis.jdMatchScore !== undefined ? `${analysis.jdMatchScore}%` : 'N/A'}
                />
              </div>

              {analysis.roleSuitability && (
                <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start gap-3">
                  <Briefcase className="text-indigo-600 shrink-0 mt-0.5" size={18} />
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Role Suitability</div>
                    <p className="text-sm text-slate-800 mt-1">{analysis.roleSuitability}</p>
                  </div>
                </div>
              )}

              {extracted && (
                <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Extracted Resume Profile</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-xs font-semibold text-slate-400 uppercase">Candidate</div>
                      <div className="text-slate-900 font-medium mt-0.5">{extracted.candidateName || 'Candidate'}</div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-400 uppercase">Formatting</div>
                      <div className="text-slate-900 font-medium mt-0.5">{analysis.formatting?.overall || 'Reviewed'}</div>
                    </div>
                  </div>
                  {extracted.skills?.length > 0 && (
                    <div>
                      <div className="text-xs font-semibold text-slate-400 uppercase mb-2">Detected Skills</div>
                      <div className="flex flex-wrap gap-1.5">
                        {extracted.skills.map((skill, idx) => (
                          <span key={idx} className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-medium">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                  <h3 className="text-sm font-bold text-emerald-700 mb-3 flex items-center gap-2">
                    <CheckCircle size={16} /> Strengths
                  </h3>
                  <ul className="space-y-2 text-sm text-slate-700">
                    {(analysis.strengths || []).map((s, idx) => (
                      <li key={idx} className="bg-emerald-50 rounded-xl px-3 py-2">{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                  <h3 className="text-sm font-bold text-rose-700 mb-3 flex items-center gap-2">
                    <XCircle size={16} /> Missing Keywords & Gaps
                  </h3>
                  <ul className="space-y-2 text-sm text-slate-700">
                    {(analysis.weaknesses || []).map((w, idx) => (
                      <li key={idx} className="bg-rose-50 rounded-xl px-3 py-2">{w}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                <h3 className="text-base font-bold text-slate-900">Improvement Suggestions</h3>
                <ul className="space-y-2 text-sm text-slate-700">
                  {[...(analysis.suggestions || []), ...(analysis.projectImprovements || [])].map((s, idx) => (
                    <li key={idx} className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5">{s}</li>
                  ))}
                </ul>
              </div>

              {analysis.interviewQuestions?.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 p-6">
                  <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
                    <HelpCircle size={18} className="text-violet-600" /> Project-Based Interview Questions
                  </h3>
                  <ul className="space-y-2 text-sm text-slate-700">
                    {analysis.interviewQuestions.map((q, idx) => (
                      <li key={idx} className="rounded-xl bg-violet-50 border border-violet-100 px-3.5 py-2.5 text-violet-950">{q}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center">
              <FileText size={44} className="mx-auto text-slate-300 mb-3" />
              <h3 className="text-lg font-semibold text-slate-800">Ready to Analyze Your Resume</h3>
              <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                Upload a PDF or paste your resume text to see your ATS readiness, missing role keywords, and tailored project interview questions.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ScoreTile = ({ label, value }) => (
  <div className="bg-white rounded-2xl border border-slate-200 p-4 text-center shadow-sm">
    <div className="text-2xl font-bold text-slate-900">{value}</div>
    <div className="text-xs text-slate-500 mt-0.5">{label}</div>
  </div>
);

export default ResumeAnalyzer;
