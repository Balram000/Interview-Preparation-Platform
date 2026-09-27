import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/axios';
import { Code, Play, CheckCircle, XCircle, ArrowLeft, RefreshCw, Terminal, Zap, Clock, Sparkles, Loader2 } from 'lucide-react';

const CodingRound = () => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [difficulty, setDifficulty] = useState('Beginner');
  const [generatingAI, setGeneratingAI] = useState(false);

  useEffect(() => {
    fetchQuestions();
  }, [difficulty]);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/api/coding/questions?difficulty=${difficulty}`);
      setQuestions(response.data.questions);
      if (response.data.questions.length > 0) {
        selectQuestion(response.data.questions[0]);
      }
    } catch (error) {
      console.error('Error fetching questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const selectQuestion = (question) => {
    setSelectedQuestion(question);
    setCode(question.starterCode[language] || '');
    setResults(null);
  };

  const handleLanguageChange = (newLanguage) => {
    setLanguage(newLanguage);
    if (selectedQuestion) {
      setCode(selectedQuestion.starterCode[newLanguage] || '');
    }
  };

  const handleSubmit = async () => {
    if (!selectedQuestion || !code.trim()) {
      return;
    }

    setSubmitting(true);
    setResults(null);

    try {
      const response = await api.post('/api/coding/submit', {
        questionId: selectedQuestion.id,
        code,
        language
      });
      setResults(response.data);
    } catch (error) {
      console.error('Error submitting code:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    if (selectedQuestion) {
      setCode(selectedQuestion.starterCode[language] || '');
      setResults(null);
    }
  };

  const generateAIQuestion = async () => {
    setGeneratingAI(true);
    try {
      const response = await api.post('/api/ai/generate-coding-question', {
        difficulty,
        language
      });
      
      const newQuestion = {
        id: Date.now(),
        title: response.data.title,
        description: response.data.description,
        difficulty: response.data.difficulty,
        examples: response.data.examples || [],
        constraints: response.data.constraints || [],
        starterCode: response.data.starterCode || { javascript: '', python: '', java: '' }
      };
      
      setQuestions(prev => [newQuestion, ...prev]);
      selectQuestion(newQuestion);
    } catch (error) {
      console.error('Error generating AI question:', error);
      alert('Failed to generate AI question. Please try again.');
    } finally {
      setGeneratingAI(false);
    }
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50">
      <header className="bg-white/80 backdrop-blur-lg shadow-sm border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft size={24} />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
                <Code className="text-white" size={20} />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Coding Round</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={generateAIQuestion}
              disabled={generatingAI}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl font-medium hover:from-purple-700 hover:to-purple-800 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {generatingAI ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  AI Generate
                </>
              )}
            </button>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="px-4 py-2 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white cursor-pointer font-medium"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-soft border border-gray-100 overflow-hidden">
            <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
              <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                <Terminal className="text-primary-600" size={20} />
                Questions
              </h2>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {questions.map((question) => (
                  <button
                    key={question.id}
                    onClick={() => selectQuestion(question)}
                    className={`w-full text-left px-4 py-3 rounded-xl transition-all ${
                      selectedQuestion?.id === question.id
                        ? 'bg-gradient-to-r from-primary-50 to-primary-100 border-2 border-primary-500 shadow-md'
                        : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-gray-900">{question.title}</span>
                      <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                        question.difficulty === 'Beginner' ? 'bg-green-100 text-green-700' :
                        question.difficulty === 'Intermediate' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {question.difficulty}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {selectedQuestion && (
              <div className="p-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">{selectedQuestion.title}</h3>
                <p className="text-gray-700 mb-6 leading-relaxed">{selectedQuestion.description}</p>

                <div className="mb-6">
                  <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <Zap className="text-yellow-600" size={18} />
                    Examples
                  </h4>
                  {selectedQuestion.examples.map((example, index) => (
                    <div key={index} className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 mb-2 border border-gray-200">
                      <p className="text-sm text-gray-700 mb-1 font-mono">Input: <span className="text-primary-600">{example.input}</span></p>
                      <p className="text-sm text-gray-700 font-mono">Output: <span className="text-green-600">{example.output}</span></p>
                    </div>
                  ))}
                </div>

                <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                  <h4 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                    <Clock className="text-blue-600" size={18} />
                    Constraints
                  </h4>
                  <ul className="space-y-1">
                    {selectedQuestion.constraints?.map((constraint, index) => (
                      <li key={index} className="text-sm text-gray-700">{constraint}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-soft border border-gray-100 overflow-hidden flex flex-col">
            <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white flex justify-between items-center">
              <div className="flex items-center gap-4">
                <Code className="text-primary-600" size={24} />
                <select
                  value={language}
                  onChange={(e) => handleLanguageChange(e.target.value)}
                  className="px-4 py-2 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white cursor-pointer font-medium"
                >
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                  <option value="java">Java</option>
                </select>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleReset}
                  className="px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition flex items-center gap-2 font-medium"
                >
                  <RefreshCw size={18} />
                  Reset
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={submitting || !code.trim()}
                  className="px-6 py-2 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-primary-800 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {submitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Running...
                    </>
                  ) : (
                    <>
                      <Play size={18} />
                      Run Code
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="p-4 flex-grow">
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full h-96 font-mono text-sm p-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all resize-none bg-gray-900 text-gray-100 placeholder-gray-500"
                placeholder="Write your code here..."
                spellCheck={false}
              />
            </div>

            {results && (
              <div className="p-4 border-t border-gray-100 bg-gradient-to-br from-gray-50 to-white">
                <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                  {results.allPassed ? (
                    <CheckCircle className="text-green-600" size={24} />
                  ) : (
                    <XCircle className="text-red-600" size={24} />
                  )}
                  {results.message}
                </h4>
                <div className="space-y-2">
                  {results.results.map((result, index) => (
                    <div
                      key={index}
                      className={`p-4 rounded-xl border-2 ${
                        result.passed 
                          ? 'bg-green-50 border-green-200' 
                          : 'bg-red-50 border-red-200'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-3">
                        <span className="font-bold text-gray-900">Test Case {result.testCase}</span>
                        {result.passed ? (
                          <CheckCircle className="text-green-600" size={20} />
                        ) : (
                          <XCircle className="text-red-600" size={20} />
                        )}
                      </div>
                      <p className="text-sm text-gray-700 mb-1 font-mono">Input: <span className="text-primary-600">{result.input}</span></p>
                      <p className="text-sm text-gray-700 mb-1 font-mono">Expected: <span className="text-green-600">{result.expected}</span></p>
                      <p className="text-sm text-gray-700 font-mono">Output: <span className={result.passed ? 'text-green-600' : 'text-red-600'}>{result.output}</span></p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default CodingRound;
