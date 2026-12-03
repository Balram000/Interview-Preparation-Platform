import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/axios';
import { useToast } from '../context/ToastContext';
import {
  MessageSquare,
  Lightbulb,
  Send,
  CheckCircle,
  ArrowRight,
  Mic,
  MicOff,
  BookOpen,
  HelpCircle,
  Loader2
} from 'lucide-react';

const HRInterview = () => {
  const navigate = useNavigate();
  const { error: showError, info: showInfo } = useToast();
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  const fetchQuestions = useCallback(async () => {
    try {
      const response = await api.get('/hr/questions');
      setQuestions(response.data.questions || []);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to load HR questions');
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const handleSubmit = async () => {
    if (!answer.trim()) {
      showError('Please provide an answer before submitting');
      return;
    }

    setSubmitting(true);
    const currentQuestion = questions[currentQuestionIndex];

    try {
      const response = await api.post('/hr/evaluate', {
        questionId: currentQuestion.id,
        answer: answer.trim()
      });
      setEvaluation(response.data.evaluation);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to evaluate answer. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    setEvaluation(null);
    setAnswer('');

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      navigate('/performance');
    }
  };

  const toggleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showInfo('Voice dictation is not supported in this browser; please type your response.');
      return;
    }

    if (isRecording) {
      setIsRecording(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.onstart = () => setIsRecording(true);
    recognition.onend = () => setIsRecording(false);
    recognition.onerror = () => setIsRecording(false);
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) {
        setAnswer((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    recognition.start();
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-600" size={32} />
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">HR & Behavioral Practice</h1>
          <p className="text-sm text-slate-500 mt-1">Practice STAR-structured responses across 10 essential HR interview themes.</p>
        </div>
        <div className="px-3.5 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 text-sm font-semibold">
          {currentQuestionIndex + 1} / {questions.length}
        </div>
      </div>

      {/* Topic Selector */}
      <div className="flex flex-wrap gap-2 mb-6">
        {questions.map((q, idx) => (
          <button
            key={q.id}
            onClick={() => {
              setCurrentQuestionIndex(idx);
              setEvaluation(null);
              setAnswer('');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              idx === currentQuestionIndex
                ? 'bg-indigo-600 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {q.category}
          </button>
        ))}
      </div>

      {evaluation ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8 space-y-6">
          <div className="flex items-center justify-between pb-5 border-b border-slate-100">
            <div>
              <h2 className="text-xl font-bold text-slate-900">HR Evaluation</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Evaluator: {evaluation.provider === 'ai' ? 'AI HR Coach' : 'TF-IDF & STAR Heuristic Scorer'}
              </p>
            </div>
            <div className={`text-4xl font-bold ${evaluation.score >= 70 ? 'text-emerald-600' : evaluation.score >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
              {evaluation.score}<span className="text-lg text-slate-400">/100</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              ['Clarity', evaluation.clarity ?? evaluation.score],
              ['Relevance', evaluation.relevance ?? evaluation.score],
              ['Structure', evaluation.structure ?? evaluation.score],
              ['Communication', evaluation.communication ?? evaluation.score]
            ].map(([label, val]) => (
              <div key={label} className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-center">
                <div className="text-xl font-bold text-slate-900">{val}%</div>
                <div className="text-xs text-slate-500">{label}</div>
              </div>
            ))}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-2 flex items-center gap-1.5">
              <CheckCircle className="text-indigo-600" size={16} /> Feedback
            </h3>
            <ul className="space-y-2">
              {(evaluation.feedback || []).map((item, idx) => (
                <li key={idx} className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5">{item}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-2 flex items-center gap-1.5">
              <Lightbulb className="text-amber-500" size={16} /> Improvement Tips
            </h3>
            <ul className="space-y-2">
              {(evaluation.tips || []).map((tip, idx) => (
                <li key={idx} className="text-sm text-amber-900 bg-amber-50 border border-amber-100 rounded-xl px-4 py-2.5">{tip}</li>
              ))}
            </ul>
          </div>

          {evaluation.sampleAnswer && (
            <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-4">
              <h3 className="text-sm font-semibold text-indigo-900 mb-1 flex items-center gap-1.5">
                <BookOpen size={15} /> Sample Strong Answer
              </h3>
              <p className="text-sm text-indigo-950 leading-relaxed">{evaluation.sampleAnswer}</p>
            </div>
          )}

          {evaluation.followUpQuestions?.length > 0 && (
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <h3 className="text-sm font-semibold text-slate-900 mb-2 flex items-center gap-1.5">
                <HelpCircle size={15} className="text-violet-600" /> Likely Follow-Up Questions
              </h3>
              <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
                {evaluation.followUpQuestions.map((fq, idx) => <li key={idx}>{fq}</li>)}
              </ul>
            </div>
          )}

          <button
            onClick={handleNext}
            className="w-full bg-indigo-600 text-white py-3.5 rounded-xl font-semibold hover:bg-indigo-700 transition flex items-center justify-center gap-2"
          >
            {currentQuestionIndex < questions.length - 1 ? 'Next HR Question' : 'View Performance Analytics'}
            <ArrowRight size={18} />
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8 space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold mb-3">
              <MessageSquare size={13} /> {currentQuestion?.category}
            </span>
            <h2 className="text-xl font-bold text-slate-900">{currentQuestion?.question}</h2>
          </div>

          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-800 mb-2 flex items-center gap-1.5">
              <Lightbulb size={14} /> Preparation Tips
            </h3>
            <ul className="space-y-1 text-sm text-amber-950">
              {currentQuestion?.tips?.map((tip, idx) => <li key={idx}>• {tip}</li>)}
            </ul>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Your Response</label>
            <div className="relative">
              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                rows={7}
                placeholder="Structure your response clearly (Situation, Task, Action, Result)..."
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 outline-none resize-none"
              />
              <button
                type="button"
                onClick={toggleVoiceInput}
                title="Voice dictation (Web Speech API)"
                className={`absolute bottom-3 right-3 p-2.5 rounded-xl transition ${
                  isRecording ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {isRecording ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={submitting || !answer.trim()}
            className="w-full bg-indigo-600 text-white py-3.5 rounded-xl font-semibold hover:bg-indigo-700 transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="animate-spin" size={18} /> Evaluating...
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

export default HRInterview;
