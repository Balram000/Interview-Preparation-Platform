import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/axios';
import { useToast } from '../context/ToastContext';
import { BookOpen, Search, CheckCircle2, Circle, Sparkles, Send, Loader2, ChevronDown, ChevronUp } from 'lucide-react';

const TechnicalPrep = () => {
  const { error: showError, success: showSuccess } = useToast();
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('JavaScript');
  const [difficulty, setDifficulty] = useState('');
  const [search, setSearch] = useState('');
  const [questions, setQuestions] = useState([]);
  const [loadingCats, setLoadingCats] = useState(true);
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [practiceId, setPracticeId] = useState(null);
  const [practiceAnswer, setPracticeAnswer] = useState('');
  const [practiceResult, setPracticeResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadCategories = useCallback(async () => {
    try {
      const res = await api.get('/questions/categories');
      setCategories(res.data.categories || []);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to load technical categories');
    } finally {
      setLoadingCats(false);
    }
  }, [showError]);

  const loadQuestions = useCallback(async () => {
    setLoadingQuestions(true);
    try {
      const params = new URLSearchParams({ category: selectedCategory });
      if (difficulty) params.set('difficulty', difficulty);
      if (search.trim()) params.set('search', search.trim());
      const res = await api.get(`/questions?${params.toString()}`);
      setQuestions(res.data.questions || []);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to load questions');
    } finally {
      setLoadingQuestions(false);
    }
  }, [selectedCategory, difficulty, search, showError]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  const currentCatInfo = categories.find((c) => c.category === selectedCategory);
  const completedIds = new Set(currentCatInfo?.completedQuestionIds || []);

  const handleToggleComplete = async (questionId) => {
    try {
      await api.post(`/questions/${questionId}/complete`);
      await loadCategories();
    } catch (err) {
      showError(err.response?.data?.message || 'Could not update progress');
    }
  };

  const handlePracticeSubmit = async (questionId) => {
    if (!practiceAnswer.trim()) return;
    setSubmitting(true);
    setPracticeResult(null);
    try {
      const res = await api.post('/questions/practice-submit', {
        questionId,
        answer: practiceAnswer.trim()
      });
      setPracticeResult(res.data.evaluation);
      showSuccess(`Scored ${res.data.evaluation.score}%`);
      await loadCategories();
    } catch (err) {
      showError(err.response?.data?.message || 'Evaluation failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Technical Interview Preparation</h1>
        <p className="text-sm text-slate-500 mt-1">Study categorized questions with explanations, practical examples, follow-ups, and instant practice scoring.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar Categories */}
        <aside className="lg:col-span-4 xl:col-span-3">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-2 mb-3">
              14 Core Categories
            </h2>
            {loadingCats ? (
              <div className="space-y-2 p-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <div key={n} className="h-10 bg-slate-100 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="space-y-1">
                {categories.map((cat) => {
                  const active = cat.category === selectedCategory;
                  return (
                    <button
                      key={cat.category}
                      onClick={() => {
                        setSelectedCategory(cat.category);
                        setPracticeId(null);
                        setPracticeResult(null);
                      }}
                      className={`w-full text-left px-3 py-2.5 rounded-xl transition flex items-center justify-between ${
                        active
                          ? 'bg-indigo-50 text-indigo-700 font-semibold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-sm truncate">{cat.category}</span>
                      <span className="text-xs text-slate-500 shrink-0 ml-2">
                        {cat.completedCount}/{cat.totalQuestions}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </aside>

        {/* Questions Panel */}
        <section className="lg:col-span-8 xl:col-span-9 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${selectedCategory} questions...`}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-indigo-600 outline-none"
              />
            </div>

            <div className="flex gap-2">
              {['', 'Beginner', 'Intermediate', 'Advanced'].map((level) => (
                <button
                  key={level || 'all'}
                  onClick={() => setDifficulty(level)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition ${
                    difficulty === level
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {level || 'All'}
                </button>
              ))}
            </div>
          </div>

          {currentCatInfo && (
            <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <BookOpen size={20} />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900">{selectedCategory} Mastery</div>
                  <div className="text-xs text-slate-500">
                    {currentCatInfo.completedCount} of {currentCatInfo.totalQuestions} completed · Best Practice: {currentCatInfo.bestPracticeScore}%
                  </div>
                </div>
              </div>
              <div className="w-40 bg-slate-200 rounded-full h-2">
                <div
                  className="bg-indigo-600 h-2 rounded-full transition-all"
                  style={{ width: `${currentCatInfo.completionRate}%` }}
                />
              </div>
            </div>
          )}

          {loadingQuestions ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-28 bg-white rounded-2xl border border-slate-200 animate-pulse" />
              ))}
            </div>
          ) : questions.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
              <BookOpen className="mx-auto text-slate-300 mb-3" size={40} />
              <h3 className="text-base font-semibold text-slate-800">No questions matched</h3>
              <p className="text-sm text-slate-500 mt-1">
                Try clearing filters or run <code className="bg-slate-100 px-1.5 py-0.5 rounded">npm run seed:questions</code> on the server.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {questions.map((q) => {
                const isDone = completedIds.has(q._id);
                const isExpanded = expandedId === q._id;
                const isPracticing = practiceId === q._id;

                return (
                  <div key={q._id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            q.difficulty === 'Beginner'
                              ? 'bg-emerald-50 text-emerald-700'
                              : q.difficulty === 'Intermediate'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-rose-50 text-rose-700'
                          }`}>
                            {q.difficulty}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                            {q.type}
                          </span>
                          {q.topics?.map((t) => (
                            <span key={t} className="text-xs text-slate-500">#{t}</span>
                          ))}
                        </div>
                        <h3 className="text-base font-semibold text-slate-900">{q.question}</h3>
                      </div>

                      <button
                        onClick={() => handleToggleComplete(q._id)}
                        title={isDone ? 'Mark incomplete' : 'Mark completed'}
                        className={`p-2 rounded-xl transition ${
                          isDone ? 'text-emerald-600 bg-emerald-50' : 'text-slate-400 hover:bg-slate-100'
                        }`}
                      >
                        {isDone ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                      </button>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : q._id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        {isExpanded ? 'Hide Explanation' : 'View Explanation & Example'}
                      </button>
                      <button
                        onClick={() => {
                          setPracticeId(isPracticing ? null : q._id);
                          setPracticeAnswer('');
                          setPracticeResult(null);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                      >
                        <Sparkles size={14} /> Practice Answer
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-slate-100 space-y-3 text-sm">
                        {q.correctAnswer && (
                          <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-3 text-emerald-950">
                            <span className="font-semibold">Key Answer: </span>{q.correctAnswer}
                          </div>
                        )}
                        {q.explanation && (
                          <p className="text-slate-700 leading-relaxed"><span className="font-semibold text-slate-900">Explanation: </span>{q.explanation}</p>
                        )}
                        {q.example && (
                          <pre className="rounded-xl bg-slate-900 text-slate-100 p-3 text-xs font-mono overflow-x-auto">{q.example}</pre>
                        )}
                        {q.followUpQuestions?.length > 0 && (
                          <div>
                            <div className="text-xs font-semibold text-slate-500 mb-1">Follow-up Interview Questions</div>
                            <ul className="list-disc list-inside text-slate-700 space-y-1">
                              {q.followUpQuestions.map((fq, idx) => <li key={idx}>{fq}</li>)}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    {isPracticing && (
                      <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
                        {q.type === 'MCQ' && q.options?.length > 0 ? (
                          <div className="space-y-2">
                            {q.options.map((opt, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => setPracticeAnswer(opt.option)}
                                className={`w-full text-left px-3 py-2 rounded-xl border text-sm ${
                                  practiceAnswer === opt.option
                                    ? 'border-indigo-600 bg-indigo-50 font-medium'
                                    : 'border-slate-200 hover:bg-slate-50'
                                }`}
                              >
                                {opt.option}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <textarea
                            rows={4}
                            value={practiceAnswer}
                            onChange={(e) => setPracticeAnswer(e.target.value)}
                            placeholder="Write your practice answer..."
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-indigo-600 outline-none"
                          />
                        )}
                        <button
                          onClick={() => handlePracticeSubmit(q._id)}
                          disabled={submitting || !practiceAnswer.trim()}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 disabled:opacity-50"
                        >
                          {submitting ? <Loader2 className="animate-spin" size={14} /> : <Send size={14} />}
                          Evaluate Answer
                        </button>

                        {practiceResult && (
                          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm space-y-2">
                            <div className="font-bold text-slate-900">Score: {practiceResult.score}/100</div>
                            {practiceResult.strengths?.length > 0 && (
                              <p className="text-emerald-700">Strengths: {practiceResult.strengths.join(' · ')}</p>
                            )}
                            {practiceResult.missingConcepts?.length > 0 && (
                              <p className="text-rose-700">Missing: {practiceResult.missingConcepts.join(', ')}</p>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default TechnicalPrep;
