import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../utils/axios';
import { Clock, Send, ArrowRight, CheckCircle, XCircle, ArrowLeft, Sparkles, Loader2 } from 'lucide-react';

const Interview = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { role, difficulty, mode } = location.state || {};
  
  const [interview, setInterview] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [timeLeft, setTimeLeft] = useState(300);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!role || !difficulty || !mode) {
      navigate('/dashboard');
      return;
    }
    createInterview();
  }, [role, difficulty, mode]);

  useEffect(() => {
    if (timeLeft > 0 && interview?.status === 'in_progress') {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0) {
      handleSubmitAnswer();
    }
  }, [timeLeft, interview?.status]);

  const createInterview = async () => {
    try {
      const response = await api.post('/interviews', {
        role,
        difficulty,
        mode,
        useAI: true
      });
      setInterview(response.data.interview);
      await startInterview(response.data.interview._id);
    } catch (error) {
      console.error('Error creating interview:', error);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const startInterview = async (interviewId) => {
    try {
      await api.put(`/interviews/${interviewId}/start`);
      setInterview(prev => ({ ...prev, status: 'in_progress', startedAt: new Date() }));
    } catch (error) {
      console.error('Error starting interview:', error);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) {
      alert('Please provide an answer');
      return;
    }

    setIsSubmitting(true);
    const currentQuestion = interview.questions[currentQuestionIndex];

    try {
      const response = await api.put(
        `/interviews/${interview._id}/questions/${currentQuestion.question._id}`,
        {
          answer,
          timeTaken: 300 - timeLeft
        }
      );
      
      setFeedback(response.data.feedback);
      setInterview(prev => {
        const updatedQuestions = [...prev.questions];
        updatedQuestions[currentQuestionIndex] = {
          ...updatedQuestions[currentQuestionIndex],
          userAnswer: answer,
          aiFeedback: response.data.feedback
        };
        return { ...prev, questions: updatedQuestions };
      });
    } catch (error) {
      console.error('Error submitting answer:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNextQuestion = () => {
    setFeedback(null);
    setAnswer('');
    setTimeLeft(300);

    if (currentQuestionIndex < interview.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      completeInterview();
    }
  };

  const completeInterview = async () => {
    try {
      const response = await api.put(`/interviews/${interview._id}/complete`);
      navigate('/performance', { state: { interview: response.data.interview } });
    } catch (error) {
      console.error('Error completing interview:', error);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600">Loading interview...</p>
        </div>
      </div>
    );
  }

  if (!interview) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 flex items-center justify-center">
        <p className="text-gray-600">Loading interview...</p>
      </div>
    );
  }

  const currentQuestion = interview.questions[currentQuestionIndex]?.question;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50">
      <header className="bg-white/80 backdrop-blur-lg shadow-sm border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft size={24} />
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-900">{interview.role}</h1>
              <p className="text-gray-600 text-sm">{interview.difficulty} • {interview.mode}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-xl">
              <Clock size={18} className="text-gray-600" />
              <span className={`font-mono font-semibold ${timeLeft < 60 ? 'text-red-600' : 'text-gray-900'}`}>
                {formatTime(timeLeft)}
              </span>
            </div>
            <div className="text-gray-600 font-medium">
              {currentQuestionIndex + 1} / {interview.questions.length}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="w-full bg-gray-200 rounded-full h-3 mb-8">
          <div
            className="bg-gradient-to-r from-primary-600 to-primary-700 h-3 rounded-full transition-all shadow-sm"
            style={{ width: `${((currentQuestionIndex + 1) / interview.questions.length) * 100}%` }}
          ></div>
        </div>

        {feedback ? (
          <div className="bg-white rounded-2xl shadow-soft p-8 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Sparkles className="text-primary-600" size={24} />
              AI Feedback
            </h2>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 text-center border border-gray-100">
                <p className="text-3xl font-bold text-blue-600">{feedback.score}</p>
                <p className="text-sm text-gray-600">Score</p>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 text-center border border-gray-100">
                <p className="text-3xl font-bold text-green-600">{feedback.accuracy}%</p>
                <p className="text-sm text-gray-600">Accuracy</p>
              </div>
              <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl p-4 text-center border border-gray-100">
                <p className="text-3xl font-bold text-yellow-600">{feedback.communication}%</p>
                <p className="text-sm text-gray-600">Communication</p>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 text-center border border-gray-100">
                <p className="text-3xl font-bold text-purple-600">{feedback.confidence}%</p>
                <p className="text-sm text-gray-600">Confidence</p>
              </div>
            </div>

            {feedback.strengths?.length > 0 && (
              <div className="mb-6">
                <h3 className="font-semibold text-green-700 mb-3 flex items-center gap-2">
                  <CheckCircle size={18} />
                  Strengths
                </h3>
                <ul className="space-y-2">
                  {feedback.strengths.map((strength, index) => (
                    <li key={index} className="flex items-start gap-2 text-gray-700 bg-green-50 px-4 py-2 rounded-xl">
                      <span className="w-2 h-2 bg-green-500 rounded-full mt-2"></span>
                      {strength}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {feedback.missingConcepts?.length > 0 && (
              <div className="mb-6">
                <h3 className="font-semibold text-red-700 mb-3 flex items-center gap-2">
                  <XCircle size={18} />
                  Missing Concepts
                </h3>
                <ul className="space-y-2">
                  {feedback.missingConcepts.map((concept, index) => (
                    <li key={index} className="flex items-start gap-2 text-gray-700 bg-red-50 px-4 py-2 rounded-xl">
                      <span className="w-2 h-2 bg-red-500 rounded-full mt-2"></span>
                      {concept}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <button
              onClick={handleNextQuestion}
              className="w-full bg-gradient-to-r from-primary-600 to-primary-700 text-white py-4 rounded-xl font-semibold hover:from-primary-700 hover:to-primary-800 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 text-lg"
            >
              {currentQuestionIndex < interview.questions.length - 1 ? (
                <>
                  Next Question
                  <ArrowRight size={20} />
                </>
              ) : (
                'Complete Interview'
              )}
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-soft p-8 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Question {currentQuestionIndex + 1}
            </h2>
            
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 mb-6 border border-gray-200">
              <p className="text-lg text-gray-800 leading-relaxed">{currentQuestion?.question}</p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Your Answer
              </label>
              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                rows={6}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all resize-none"
                placeholder="Type your answer here..."
              />
            </div>

            <button
              onClick={handleSubmitAnswer}
              disabled={isSubmitting || !answer.trim()}
              className="w-full bg-gradient-to-r from-primary-600 to-primary-700 text-white py-4 rounded-xl font-semibold hover:from-primary-700 hover:to-primary-800 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Submitting...
                </>
              ) : (
                <>
                  Submit Answer
                  <Send size={20} />
                </>
              )}
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default Interview;
