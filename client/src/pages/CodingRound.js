import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/axios';
import { useToast } from '../context/ToastContext';
import {
  Code,
  Play,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  Terminal,
  Clock,
  Sparkles,
  Loader2,
  ShieldCheck,
  History
} from 'lucide-react';

const CodingRound = () => {
  const { error: showError, success: showSuccess } = useToast();
  const [questions, setQuestions] = useState([]);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [analysis, setAnalysis] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [difficulty, setDifficulty] = useState('Beginner');
  const [generatingAI, setGeneratingAI] = useState(false);

  const selectQuestion = useCallback((question, lang = language) => {
    setSelectedQuestion(question);
    setCode(question.starterCode?.[lang] || question.starterCode?.javascript || '');
    setAnalysis(null);
  }, [language]);

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get(`/coding?difficulty=${difficulty}`);
      const list = response.data.questions || [];
      setQuestions(list);
      if (list.length > 0) {
        selectQuestion(list[0], language);
      }
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to load coding problems');
    } finally {
      setLoading(false);
    }
  }, [difficulty, language, selectQuestion, showError]);

  const fetchHistory = useCallback(async () => {
    try {
      const res = await api.get('/coding/history');
      setHistory(res.data.submissions || []);
    } catch {
      // Ignore silent history fetch error
    }
  }, []);

  useEffect(() => {
    fetchQuestions();
    fetchHistory();
  }, [fetchQuestions, fetchHistory]);

  const handleLanguageChange = (newLanguage) => {
    setLanguage(newLanguage);
    if (selectedQuestion) {
      setCode(selectedQuestion.starterCode?.[newLanguage] || '');
    }
  };

  const handleSubmit = async () => {
    if (!selectedQuestion || !code.trim()) return;
    setSubmitting(true);
    setAnalysis(null);

    try {
      const response = await api.post('/coding/analyze', {
        questionId: selectedQuestion.id,
        code,
        language,
        customTitle: selectedQuestion.title,
        customDescription: selectedQuestion.description,
        customTestCases: selectedQuestion.examples?.map((ex) => ({ input: ex.input, expected: ex.output })) || []
      });
      setAnalysis(response.data.analysis);
      showSuccess(`Code analysis complete: ${response.data.analysis.score}/100`);
      fetchHistory();
    } catch (err) {
      showError(err.response?.data?.message || 'Code analysis failed');
    } finally {
      setSubmitting(false);
    }
  };

  const generateAIQuestion = async () => {
    setGeneratingAI(true);
    try {
      const response = await api.post('/ai/generate-coding-question', {
        difficulty,
        language
      });

      const newQuestion = {
        id: Date.now(),
        title: response.data.title,
        description: response.data.description,
        difficulty: response.data.difficulty || difficulty,
        examples: response.data.examples || [],
        constraints: response.data.constraints || [],
        expectedComplexity: { time: 'Optimal', space: 'Optimal' },
        starterCode: response.data.starterCode || { javascript: '', java: '' }
      };

      setQuestions((prev) => [newQuestion, ...prev]);
      selectQuestion(newQuestion, language);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to generate coding question');
    } finally {
      setGeneratingAI(false);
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
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Coding Practice & Complexity Analysis</h1>
          <p className="text-sm text-slate-500 mt-1 flex items-center gap-1.5">
            <ShieldCheck size={15} className="text-indigo-600" />
            Static & AI Code Analysis mode — evaluates logic, edge cases, and Big-O complexity safely without executing untrusted server code.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={generateAIQuestion}
            disabled={generatingAI}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 transition disabled:opacity-50"
          >
            {generatingAI ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
            AI Generate Problem
          </button>

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-800 outline-none"
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Problems + Description */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
            <h2 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <Terminal size={16} className="text-indigo-600" /> DSA Problems ({difficulty})
            </h2>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {questions.map((q) => (
                <button
                  key={q.id}
                  onClick={() => selectQuestion(q)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition flex items-center justify-between ${
                    selectedQuestion?.id === q.id
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-950 font-semibold'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <span className="text-sm truncate">{q.title}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 shrink-0 ml-2">{q.difficulty}</span>
                </button>
              ))}
            </div>
          </div>

          {selectedQuestion && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900">{selectedQuestion.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{selectedQuestion.description}</p>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Examples</h4>
                <div className="space-y-2">
                  {(selectedQuestion.examples || []).map((ex, idx) => (
                    <div key={idx} className="rounded-xl bg-slate-50 border border-slate-200 p-3 font-mono text-xs space-y-1">
                      <div><span className="text-slate-500">Input:</span> <span className="text-slate-900">{ex.input}</span></div>
                      <div><span className="text-slate-500">Output:</span> <span className="text-emerald-700">{ex.output}</span></div>
                    </div>
                  ))}
                </div>
              </div>

              {selectedQuestion.constraints?.length > 0 && (
                <div className="rounded-xl bg-indigo-50/70 border border-indigo-100 p-3.5">
                  <h4 className="text-xs font-semibold text-indigo-900 mb-1.5 flex items-center gap-1.5">
                    <Clock size={14} /> Constraints
                  </h4>
                  <ul className="text-xs text-indigo-950 space-y-1 font-mono">
                    {selectedQuestion.constraints.map((c, idx) => <li key={idx}>• {c}</li>)}
                  </ul>
                </div>
              )}
            </div>
          )}

          {history.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <History size={16} className="text-slate-400" /> Recent Submissions
              </h3>
              <div className="space-y-2">
                {history.slice(0, 5).map((sub) => (
                  <div key={sub._id} className="flex items-center justify-between text-xs rounded-xl bg-slate-50 border border-slate-200 px-3 py-2">
                    <div>
                      <div className="font-semibold text-slate-800">{sub.title}</div>
                      <div className="text-slate-500">{sub.language} · {sub.metrics?.estimatedTimeComplexity}</div>
                    </div>
                    <span className="font-bold text-indigo-600">{sub.score}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Code Editor + Analysis Output */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Code size={18} className="text-indigo-600" />
                <select
                  value={language}
                  onChange={(e) => handleLanguageChange(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-800 outline-none"
                >
                  <option value="javascript">JavaScript (ES6+)</option>
                  <option value="java">Java 17+</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => selectQuestion(selectedQuestion)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200"
                >
                  <RefreshCw size={14} /> Reset
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting || !code.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50"
                >
                  {submitting ? <Loader2 className="animate-spin" size={16} /> : <Play size={16} />}
                  {submitting ? 'Analyzing...' : 'Analyze Code'}
                </button>
              </div>
            </div>

            <div className="p-4">
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                rows={16}
                spellCheck={false}
                className="w-full font-mono text-sm p-4 rounded-xl bg-slate-900 text-slate-100 border border-slate-700 focus:border-indigo-500 outline-none resize-y"
              />
            </div>
          </div>

          {analysis && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Code & Complexity Analysis</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{analysis.executionDisclaimer}</p>
                </div>
                <div className="text-3xl font-bold text-indigo-600">{analysis.score}/100</div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                  <div className="text-xs text-slate-500">Estimated Time Complexity</div>
                  <div className="text-base font-bold text-slate-900 font-mono mt-0.5">{analysis.estimatedTimeComplexity}</div>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                  <div className="text-xs text-slate-500">Estimated Space Complexity</div>
                  <div className="text-base font-bold text-slate-900 font-mono mt-0.5">{analysis.estimatedSpaceComplexity}</div>
                </div>
              </div>

              {analysis.issues?.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-amber-800 mb-2 flex items-center gap-1.5">
                    <AlertTriangle size={16} /> Review Findings
                  </h4>
                  <ul className="space-y-1.5 text-sm text-amber-950">
                    {analysis.issues.map((issue, idx) => (
                      <li key={idx} className="bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">{issue}</li>
                    ))}
                  </ul>
                </div>
              )}

              {analysis.testCaseReview?.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 mb-2 flex items-center gap-1.5">
                    <CheckCircle size={16} className="text-emerald-600" /> Test Case Trace Review
                  </h4>
                  <div className="space-y-2">
                    {analysis.testCaseReview.map((tc, idx) => (
                      <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-mono space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">Case {tc.testCase}</span>
                          <span className={`px-2 py-0.5 rounded-full font-sans font-semibold ${
                            tc.status === 'likely-pass' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                          }`}>
                            {tc.status}
                          </span>
                        </div>
                        <div className="text-slate-600">Input: {tc.input} · Expected: {tc.expected}</div>
                        {tc.note && <div className="font-sans text-slate-700">{tc.note}</div>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CodingRound;
