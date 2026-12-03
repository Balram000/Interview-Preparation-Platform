import React, { useState, useRef, useEffect } from 'react';
import api from '../utils/axios';
import { Send, Sparkles, Bot, User, Loader2, Trash2, Copy, Check } from 'lucide-react';

const AIChat = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      content: 'Hello! I am your InterviewAI Pro coach. Ask me about technical concepts, DSA patterns, system design trade-offs, resume phrasing, or behavioral STAR stories.',
      timestamp: new Date().toISOString()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date().toISOString()
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await api.post('/ai/chat', {
        message: userMessage.content,
        conversationHistory: messages.slice(-10).map((m) => ({
          role: m.role,
          content: m.content
        }))
      });

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'assistant',
          content: response.data.response,
          timestamp: new Date().toISOString()
        }
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'assistant',
          content: 'Unable to reach the AI coach right now. Please try again shortly.',
          timestamp: new Date().toISOString()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyMessage = (content, id) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const suggestedQuestions = [
    'Explain event loop microtasks vs macrotasks in JS',
    'How do I design a URL shortener for high read traffic?',
    'Explain closures with a real React hook pitfall',
    'How to structure a project walkthrough in an interview?'
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 flex flex-col h-[calc(100vh-8rem)]">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center">
            <Sparkles className="text-white" size={18} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">AI Doubt Coach</h1>
            <p className="text-xs text-slate-500">Interactive Q&A for technical, coding, and HR doubts</p>
          </div>
        </div>
        <button
          onClick={() => setMessages([
            {
              id: Date.now(),
              role: 'assistant',
              content: 'Conversation reset. What topic would you like to explore?',
              timestamp: new Date().toISOString()
            }
          ])}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:text-red-600 hover:bg-red-50 transition"
        >
          <Trash2 size={14} /> Clear
        </button>
      </div>

      <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 overflow-y-auto space-y-4">
        {messages.map((message) => (
          <div key={message.id} className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {message.role === 'assistant' && (
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Bot size={16} />
              </div>
            )}
            <div className="max-w-[80%]">
              <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                message.role === 'user'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-50 border border-slate-200 text-slate-800'
              }`}>
                {message.content}
              </div>
              <div className="flex items-center gap-2 mt-1 px-1">
                <span className="text-[11px] text-slate-400">
                  {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                <button
                  onClick={() => handleCopyMessage(message.content, message.id)}
                  className="text-slate-400 hover:text-slate-600"
                  title="Copy"
                >
                  {copiedId === message.id ? <Check size={12} /> : <Copy size={12} />}
                </button>
              </div>
            </div>
            {message.role === 'user' && (
              <div className="w-8 h-8 rounded-lg bg-slate-200 text-slate-700 flex items-center justify-center shrink-0">
                <User size={16} />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Loader2 className="animate-spin text-indigo-600" size={16} /> Thinking...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {messages.length === 1 && (
        <div className="flex flex-wrap gap-2 my-3">
          {suggestedQuestions.map((q) => (
            <button
              key={q}
              onClick={() => setInput(q)}
              className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs text-slate-600 hover:border-indigo-300 hover:text-indigo-700 transition"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-3 flex gap-2.5">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask any technical, DSA, or HR question..."
          disabled={loading}
          className="flex-1 px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm outline-none focus:border-indigo-600"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="px-5 py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 disabled:opacity-50 transition flex items-center gap-2"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
};

export default AIChat;
