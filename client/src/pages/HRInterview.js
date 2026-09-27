import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/axios';
import { MessageSquare, Lightbulb, Send, CheckCircle, ArrowLeft, ArrowRight, Mic, MicOff } from 'lucide-react';

const HRInterview = () => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  useEffect(() => {
    fetchPracticeQuestions();
  }, []);

  const fetchPracticeQuestions = async () => {
    try {
      const response = await api.get('/api/hr/practice?count=3');
      setQuestions(response.data.questions);
    } catch (error) {
      console.error('Error fetching HR questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!answer.trim()) {
      alert('Please provide an answer');
      return;
    }

    setSubmitting(true);
    const currentQuestion = questions[currentQuestionIndex];

    try {
      const response = await api.post('/api/hr/evaluate', {
        questionId: currentQuestion.id,
        answer
      });
      setEvaluation(response.data.evaluation);
    } catch (error) {
      console.error('Error evaluating answer:', error);
      alert(error.response?.data?.message || 'Failed to evaluate answer. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    setEvaluation(null);
    setAnswer('');

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      navigate('/dashboard');
    }
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600">Loading questions...</p>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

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
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
                <MessageSquare className="text-white" size={20} />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">HR Interview Practice</h1>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-primary-50 px-4 py-2 rounded-xl">
            <span className="text-primary-600 font-bold">{currentQuestionIndex + 1}</span>
            <span className="text-gray-400">/</span>
            <span className="text-gray-600">{questions.length}</span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="w-full bg-gray-200 rounded-full h-3 mb-8 overflow-hidden">
          <div
            className="bg-gradient-to-r from-primary-600 to-primary-700 h-3 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
          ></div>
        </div>

        {evaluation ? (
          <div className="bg-white rounded-2xl p-8 shadow-soft border border-gray-100">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Your Feedback</h2>
                <p className="text-gray-600">AI-powered evaluation of your answer</p>
              </div>
              <div className={`text-5xl font-bold ${evaluation.score >= 70 ? 'text-green-600' : evaluation.score >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                {evaluation.score}
                <span className="text-2xl text-gray-400">/100</span>
              </div>
            </div>

            <div className="mb-8">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2 text-lg">
                <CheckCircle className="text-primary-600" size={24} />
                Feedback
              </h3>
              <ul className="space-y-3">
                {evaluation.feedback.map((item, index) => (
                  <li key={index} className="flex items-start gap-3 text-gray-700 leading-relaxed">
                    <span className="w-2 h-2 bg-primary-500 rounded-full mt-2 flex-shrink-0"></span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mb-8">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2 text-lg">
                <Lightbulb className="text-yellow-600" size={24} />
                Tips for Improvement
              </h3>
              <ul className="space-y-3">
                {evaluation.tips.map((tip, index) => (
                  <li key={index} className="flex items-start gap-3 text-gray-700 leading-relaxed">
                    <span className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0"></span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>

            <button
              onClick={handleNext}
              className="w-full bg-gradient-to-r from-primary-600 to-primary-700 text-white py-4 rounded-xl font-semibold hover:from-primary-700 hover:to-primary-800 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 text-lg"
            >
              {currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'Complete Practice'}
              <ArrowRight size={20} />
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-8 shadow-soft border border-gray-100">
            <div className="mb-6">
              <span className="inline-block bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm font-semibold mb-4">
                {currentQuestion?.category}
              </span>
              <h2 className="text-2xl font-bold text-gray-900 leading-relaxed">{currentQuestion?.question}</h2>
            </div>

            <div className="mb-8 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-6 border border-yellow-200">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Lightbulb className="text-yellow-600" size={22} />
                Pro Tips
              </h3>
              <ul className="space-y-3">
                {currentQuestion?.tips.map((tip, index) => (
                  <li key={index} className="flex items-start gap-3 text-gray-700 leading-relaxed">
                    <span className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0"></span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-bold text-gray-900 mb-3">Your Answer</label>
              <div className="relative">
                <textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  rows={8}
                  className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all resize-none text-gray-900 placeholder-gray-400"
                  placeholder="Type your answer here or use voice input..."
                />
                <button
                  onClick={toggleRecording}
                  className={`absolute bottom-4 right-4 p-3 rounded-xl transition-all ${
                    isRecording 
                      ? 'bg-red-500 text-white hover:bg-red-600 shadow-lg' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {isRecording ? <MicOff size={22} /> : <Mic size={22} />}
                </button>
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={submitting || !answer.trim()}
              className="w-full bg-gradient-to-r from-primary-600 to-primary-700 text-white py-4 rounded-xl font-semibold hover:from-primary-700 hover:to-primary-800 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg"
            >
              {submitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Evaluating...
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

export default HRInterview;
