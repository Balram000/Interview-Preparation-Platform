import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../utils/axios';
import { useToast } from '../context/ToastContext';
import {
  Clock,
  Send,
  ArrowRight,
  CheckCircle,
  XCircle,
  Sparkles,
  Loader2,
  Play,
  Award,
  AlertCircle,
  BookOpen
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
  'HR Interview',
  'Company Specific'
];

const Interview = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { error: showError, success: showSuccess } = useToast();
  const initialState = location.state || {};

  const [config, setConfig] = useState({
    role: initialState.role || 'Full Stack Developer',
    category: initialState.category || 'Technical',
    experienceLevel: initialState.experienceLevel || initialState.difficulty || 'Intermediate',
    difficulty: initialState.difficulty || 'Intermediate',
    mode: initialState.mode || 'Text',
    questionCount: initialState.questionCount || 5,
    requestedDuration: initialState.requestedDuration || 15,
    useAI: true
  });

  const [interview, setInterview] = useState(null);
  const [finalReport, setFinalReport] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [timeLeft, setTimeLeft] = useState(300);
  const [isCreating, setIsCreating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [submitError, setSubmitError] = useState('');

  const createAndStartInterview = useCallback(async (cfg) => {
    setIsCreating(true);
    setSubmitError('');
    setFinalReport(null);
    setFeedback(null);
    setAnswer('');
    setCurrentQuestionIndex(0);

    try {
      const response = await api.post('/interviews', cfg);
      const created = response.data.interview;
      await api.put(`/interviews/${created._id}/start`);
      setInterview({ ...created, status: 'in_progress', startedAt: new Date().toISOString() });
      const perQuestionSeconds = Math.max(60, Math.round(((cfg.requestedDuration || 15) * 60) / (created.questions.length || 1)));
      setTimeLeft(perQuestionSeconds);
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not start mock interview.';
      showError(msg);
      setSubmitError(msg);
    } finally {
      setIsCreating(false);
    }
  }, [showError]);

  useEffect(() => {
    if (initialState.role && initialState.difficulty && initialState.mode) {
      createAndStartInterview({
        role: initialState.role,
        category: initialState.category || 'Technical',
        experienceLevel: initialState.experienceLevel || initialState.difficulty,
        difficulty: initialState.difficulty,
        mode: initialState.mode,
        questionCount: initialState.questionCount || 5,
        requestedDuration: initialState.requestedDuration || 15,
        useAI: true
      });
    }
  }, [initialState.role, initialState.difficulty, initialState.mode, initialState.category, initialState.experienceLevel, initialState.questionCount, initialState.requestedDuration, createAndStartInterview]);

  useEffect(() => {
    if (!interview || interview.status !== 'in_progress' || feedback || finalReport) return;
    if (timeLeft <= 0) return;

    const timer = setTimeout(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, interview, feedback, finalReport]);

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) {
      setSubmitError('Please enter or select an answer before submitting.');
      return;
    }

    setSubmitError('');
    setIsSubmitting(true);
    const currentItem = interview.questions[currentQuestionIndex];
    const perQuestionSeconds = Math.max(60, Math.round((config.requestedDuration * 60) / (interview.questions.length || 1)));

    try {
      const response = await api.put(
        `/interviews/${interview._id}/questions/${currentItem.question._id}`,
        {
          answer: answer.trim(),
          timeTaken: Math.max(0, perQuestionSeconds - timeLeft)
        }
      );

      setFeedback(response.data.feedback);
      setInterview((prev) => {
        const updated = [...prev.questions];
        updated[currentQuestionIndex] = {
          ...updated[currentQuestionIndex],
          userAnswer: answer.trim(),
          aiFeedback: response.data.feedback
        };
        return { ...prev, questions: updated };
      });
    } catch (err) {
      const msg = err.response?.data?.message || 'Answer evaluation failed. Please retry.';
      setSubmitError(msg);
      showError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNextQuestion = async () => {
    setFeedback(null);
    setAnswer('');
    setSubmitError('');
    const perQuestionSeconds = Math.max(60, Math.round((config.requestedDuration * 60) / (interview.questions.length || 1)));
    setTimeLeft(perQuestionSeconds);

    if (currentQuestionIndex < interview.questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      setIsCompleting(true);
      try {
        const response = await api.put(`/interviews/${interview._id}/complete`);
        setFinalReport(response.data.interview);
        showSuccess('Interview completed and saved to your analytics!');
      } catch (err) {
        showError(err.response?.data?.message || 'Failed to finalize interview.');
      } finally {
        setIsCompleting(false);
      }
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (isCreating) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin text-indigo-600 mx-auto mb-3" size={36} />
          <p className="text-slate-600 font-medium">Generating tailored interview questions...</p>
        </div>
      </div>
    );
  }

  // Final Report Screen
  if (finalReport) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 mb-2">
                <Award size={14} /> Interview Report
              </span>
              <h1 className="text-2xl font-bold text-slate-900">{finalReport.role}</h1>
              <p className="text-sm text-slate-500">
                {finalReport.difficulty} · {finalReport.mode} · {finalReport.questions?.length || 0} questions · {Math.round((finalReport.duration || 0) / 60)} min
              </p>
            </div>
            <div className="text-right">
              <div className={`text-4xl font-bold ${finalReport.totalScore >= 70 ? 'text-emerald-600' : finalReport.totalScore >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                {finalReport.totalScore}%
              </div>
              <div className="text-xs text-slate-500 font-medium">Overall Score</div>
            </div>
          </div>

          {finalReport.overallFeedback && (
            <div className="mt-6 rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700">
              {finalReport.overallFeedback}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5">
              <h3 className="font-semibold text-emerald-900 mb-3 flex items-center gap-2">
                <CheckCircle size={18} className="text-emerald-600" /> Strong Areas
              </h3>
              {finalReport.strongTopics?.length > 0 ? (
                <ul className="space-y-1.5 text-sm text-emerald-800">
                  {finalReport.strongTopics.map((topic, idx) => (
                    <li key={idx}>• {topic}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500">Keep practicing to build clear topic strengths.</p>
              )}
            </div>

            <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-5">
              <h3 className="font-semibold text-rose-900 mb-3 flex items-center gap-2">
                <XCircle size={18} className="text-rose-600" /> Focus Topics
              </h3>
              {finalReport.weakTopics?.length > 0 ? (
                <ul className="space-y-1.5 text-sm text-rose-800">
                  {finalReport.weakTopics.map((topic, idx) => (
                    <li key={idx}>• {topic}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500">No major weak topics flagged in this session.</p>
              )}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={() => {
                setInterview(null);
                setFinalReport(null);
              }}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 transition"
            >
              Start Another Interview
            </button>
            <button
              onClick={() => navigate('/performance')}
              className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition"
            >
              View Performance Analytics
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Configuration Screen
  if (!interview) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">AI Mock Interview</h1>
          <p className="text-slate-500 text-sm mt-1">Configure your session parameters to generate role-aligned questions and receive 6-dimension evaluation.</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8 space-y-6">
          {submitError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-center gap-2">
              <AlertCircle size={18} />
              <span>{submitError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Job Role / Track</label>
              <select
                value={config.role}
                onChange={(e) => setConfig({ ...config, role: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 outline-none"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Interview Category</label>
              <select
                value={config.category}
                onChange={(e) => setConfig({ ...config, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 outline-none"
              >
                <option value="Technical">Technical</option>
                <option value="HR">HR / Behavioral</option>
                <option value="Company Specific">Company Specific</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Experience Level</label>
              <select
                value={config.experienceLevel}
                onChange={(e) => setConfig({ ...config, experienceLevel: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 outline-none"
              >
                <option value="Beginner">Beginner (0–1 yrs)</option>
                <option value="Intermediate">Intermediate (1–4 yrs)</option>
                <option value="Advanced">Advanced (4+ yrs)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Difficulty</label>
              <select
                value={config.difficulty}
                onChange={(e) => setConfig({ ...config, difficulty: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 outline-none"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Answer Mode</label>
              <select
                value={config.mode}
                onChange={(e) => setConfig({ ...config, mode: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 outline-none"
              >
                <option value="Text">Descriptive Text (AI/ML Evaluated)</option>
                <option value="MCQ">Multiple Choice (MCQ)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Questions</label>
                <select
                  value={config.questionCount}
                  onChange={(e) => setConfig({ ...config, questionCount: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-indigo-600 outline-none"
                >
                  {[3, 5, 8, 10].map((n) => (
                    <option key={n} value={n}>{n} questions</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Duration</label>
                <select
                  value={config.requestedDuration}
                  onChange={(e) => setConfig({ ...config, requestedDuration: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-indigo-600 outline-none"
                >
                  {[10, 15, 30, 45].map((m) => (
                    <option key={m} value={m}>{m} mins</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <button
            onClick={() => createAndStartInterview(config)}
            className="w-full bg-indigo-600 text-white py-3.5 rounded-xl font-semibold hover:bg-indigo-700 transition flex items-center justify-center gap-2"
          >
            <Play size={18} /> Launch Mock Interview
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = interview.questions[currentQuestionIndex]?.question;
  const isMcq = currentQuestion?.type === 'MCQ' && Array.isArray(currentQuestion?.options) && currentQuestion.options.length > 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900">{interview.role}</h1>
          <p className="text-sm text-slate-500">
            {interview.difficulty} · {interview.mode} · Question {currentQuestionIndex + 1} of {interview.questions.length}
          </p>
        </div>
        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm font-mono font-semibold">
          <Clock size={16} className={timeLeft < 60 ? 'text-red-600' : 'text-slate-500'} />
          <span className={timeLeft < 60 ? 'text-red-600' : 'text-slate-800'}>{formatTime(timeLeft)}</span>
        </div>
      </div>

      <div className="w-full bg-slate-200 rounded-full h-2 mb-6">
        <div
          className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
          style={{ width: `${((currentQuestionIndex + 1) / interview.questions.length) * 100}%` }}
        />
      </div>

      {submitError && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-center gap-2">
          <AlertCircle size={18} />
          <span>{submitError}</span>
        </div>
      )}

      {feedback ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="text-indigo-600" size={20} /> Evaluation Feedback
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Evaluator: {feedback.provider === 'ai' ? 'AI Coach' : feedback.provider === 'mcq-deterministic' ? 'Exact MCQ Check' : 'TF-IDF Cosine ML Scorer'}
              </p>
            </div>
            <div className={`text-3xl font-bold ${feedback.score >= 70 ? 'text-emerald-600' : feedback.score >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
              {feedback.score}/100
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {[
              ['Technical', feedback.technicalAccuracy ?? feedback.accuracy ?? 0],
              ['Conceptual', feedback.conceptualUnderstanding ?? 0],
              ['Relevance', feedback.relevance ?? 0],
              ['Completeness', feedback.completeness ?? 0],
              ['Communication', feedback.communication ?? 0],
              ['Problem Solving', feedback.problemSolving ?? 0]
            ].map(([label, val]) => (
              <div key={label} className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-center">
                <div className="text-lg font-bold text-slate-900">{val}%</div>
                <div className="text-xs text-slate-500">{label}</div>
              </div>
            ))}
          </div>

          {feedback.strengths?.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-emerald-700 mb-2 flex items-center gap-1.5">
                <CheckCircle size={16} /> Strengths
              </h3>
              <ul className="space-y-1.5 text-sm text-slate-700">
                {feedback.strengths.map((s, idx) => (
                  <li key={idx} className="bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2">{s}</li>
                ))}
              </ul>
            </div>
          )}

          {(feedback.weaknesses?.length > 0 || feedback.missingConcepts?.length > 0) && (
            <div>
              <h3 className="text-sm font-semibold text-rose-700 mb-2 flex items-center gap-1.5">
                <XCircle size={16} /> Missing Concepts & Gaps
              </h3>
              <ul className="space-y-1.5 text-sm text-slate-700">
                {[...(feedback.weaknesses || []), ...(feedback.missingConcepts || [])].map((item, idx) => (
                  <li key={idx} className="bg-rose-50 border border-rose-100 rounded-lg px-3 py-2">{item}</li>
                ))}
              </ul>
            </div>
          )}

          {feedback.suggestedAnswer && (
            <div className="rounded-xl bg-indigo-50/70 border border-indigo-200 p-4">
              <h3 className="text-sm font-semibold text-indigo-900 mb-1 flex items-center gap-1.5">
                <BookOpen size={15} /> Suggested Improved Answer
              </h3>
              <p className="text-sm text-indigo-950 leading-relaxed">{feedback.suggestedAnswer}</p>
            </div>
          )}

          {feedback.recommendedTopics?.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Recommended Next Topics:</span>
              {feedback.recommendedTopics.map((topic, idx) => (
                <span key={idx} className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
                  {topic}
                </span>
              ))}
            </div>
          )}

          <button
            onClick={handleNextQuestion}
            disabled={isCompleting}
            className="w-full bg-indigo-600 text-white py-3.5 rounded-xl font-semibold hover:bg-indigo-700 transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isCompleting ? (
              <>
                <Loader2 className="animate-spin" size={18} /> Generating Final Report...
              </>
            ) : currentQuestionIndex < interview.questions.length - 1 ? (
              <>
                Next Question <ArrowRight size={18} />
              </>
            ) : (
              'Complete & View Report'
            )}
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8 space-y-6">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-5">
            <div className="flex flex-wrap gap-2 mb-2">
              {currentQuestion?.topics?.map((t) => (
                <span key={t} className="px-2 py-0.5 text-xs font-medium rounded bg-indigo-50 text-indigo-700">{t}</span>
              ))}
            </div>
            <p className="text-lg font-medium text-slate-900 leading-relaxed">{currentQuestion?.question}</p>
          </div>

          {isMcq ? (
            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-700">Select the best option</label>
              {currentQuestion.options.map((opt, idx) => {
                const selected = answer === opt.option;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAnswer(opt.option)}
                    className={`w-full text-left px-4 py-3.5 rounded-xl border transition flex items-center gap-3 ${
                      selected
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-950 font-medium'
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    <span className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${selected ? 'border-indigo-600' : 'border-slate-400'}`}>
                      {selected && <span className="w-2 h-2 rounded-full bg-indigo-600" />}
                    </span>
                    <span>{opt.option}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Your Answer</label>
              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                rows={7}
                placeholder="Explain the core concept, trade-offs, and a brief practical example..."
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 outline-none text-slate-900 resize-none"
              />
            </div>
          )}

          <button
            onClick={handleSubmitAnswer}
            disabled={isSubmitting || !answer.trim()}
            className="w-full bg-indigo-600 text-white py-3.5 rounded-xl font-semibold hover:bg-indigo-700 transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin" size={18} /> Evaluating Answer...
              </>
            ) : (
              <>
                Submit Answer <Send size={18} />
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default Interview;
