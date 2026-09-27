import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/axios';
import { FileText, Upload, CheckCircle, XCircle, AlertCircle, ArrowLeft, Sparkles, Loader2, X, Eye } from 'lucide-react';

const ResumeAnalyzer = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [resumeText, setResumeText] = useState('');
  const [targetRole, setTargetRole] = useState(user?.targetRole || 'Full Stack Developer');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pdfFile, setPdfFile] = useState(null);
  const [showPdfViewer, setShowPdfViewer] = useState(false);

  const handlePdfUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile(file);
    } else {
      alert('Please upload a PDF file');
    }
  };

  const handleRemovePdf = () => {
    setPdfFile(null);
  };

  const handleViewPdf = () => {
    setShowPdfViewer(true);
  };

  const handleClosePdfViewer = () => {
    setShowPdfViewer(false);
  };

  const handleAnalyze = async () => {
    if (!resumeText.trim() && !pdfFile) {
      setError('Please paste your resume text or upload a PDF');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const payload = {
        targetRole
      };

      if (resumeText.trim()) {
        payload.resumeText = resumeText;
      }

      if (pdfFile) {
        const pdfBase64 = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(pdfFile);
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
        });
        payload.resumePdf = pdfBase64;
        payload.resumeFileName = pdfFile.name;
      }

      const response = await api.post('/resume/analyze', payload);
      setAnalysis(response.data.analysis);
    } catch (err) {
      setError(err.response?.data?.message || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBg = (score) => {
    if (score >= 80) return 'from-green-50 to-green-100';
    if (score >= 60) return 'from-yellow-50 to-yellow-100';
    return 'from-red-50 to-red-100';
  };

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
                <FileText className="text-white" size={20} />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Resume Analyzer</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl shadow-soft p-8 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Sparkles className="text-primary-600" size={24} />
              Paste Your Resume
            </h2>

            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Target Role</label>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all bg-white cursor-pointer"
              >
                <option value="Frontend Developer">Frontend Developer</option>
                <option value="Backend Developer">Backend Developer</option>
                <option value="Full Stack Developer">Full Stack Developer</option>
                <option value="Java Developer">Java Developer</option>
                <option value="Cyber Security Analyst">Cyber Security Analyst</option>
              </select>
            </div>

            {/* PDF Upload Section */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Upload Resume PDF</label>
              {pdfFile ? (
                <div className="flex items-center justify-between bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
                  <div className="flex items-center gap-3">
                    <FileText className="text-blue-600" size={24} />
                    <div>
                      <p className="font-semibold text-gray-900">{pdfFile.name}</p>
                      <p className="text-sm text-gray-600">{(pdfFile.size / 1024).toFixed(2)} KB</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleViewPdf}
                      className="p-2 bg-white rounded-lg hover:bg-gray-100 transition text-gray-700"
                      title="View PDF"
                    >
                      <Eye size={18} />
                    </button>
                    <button
                      onClick={handleRemovePdf}
                      className="p-2 bg-red-100 rounded-lg hover:bg-red-200 transition text-red-600"
                      title="Remove PDF"
                    >
                      <X size={18} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-primary-400 transition cursor-pointer">
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={handlePdfUpload}
                    className="hidden"
                    id="pdf-upload-resume"
                  />
                  <label htmlFor="pdf-upload-resume" className="cursor-pointer">
                    <Upload className="text-gray-400 mx-auto mb-2" size={32} />
                    <p className="text-gray-600 font-medium mb-1">Upload your resume PDF</p>
                    <p className="text-gray-400 text-sm">Click to browse or drag and drop</p>
                  </label>
                </div>
              )}
            </div>

            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Or Paste Resume Text</label>
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                rows={10}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all resize-none"
                placeholder="Paste your resume text here (optional if PDF is uploaded)..."
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-6 flex items-center gap-2">
                <AlertCircle size={18} />
                {error}
              </div>
            )}

            <button
              onClick={handleAnalyze}
              disabled={loading}
              className="w-full bg-gradient-to-r from-primary-600 to-primary-700 text-white py-4 rounded-xl font-semibold hover:from-primary-700 hover:to-primary-800 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Analyzing...
                </>
              ) : (
                <>
                  Analyze Resume
                  <Upload size={20} />
                </>
              )}
            </button>
          </div>

          <div className="space-y-6">
            {analysis ? (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className={`bg-gradient-to-br ${getScoreBg(analysis.score)} rounded-2xl p-6 text-center shadow-soft border border-gray-100`}>
                    <p className="text-sm text-gray-600 mb-1">Overall Score</p>
                    <p className={`text-4xl font-bold ${getScoreColor(analysis.score)}`}>
                      {analysis.score}
                    </p>
                  </div>

                  <div className={`bg-gradient-to-br ${getScoreBg(analysis.atsScore)} rounded-2xl p-6 text-center shadow-soft border border-gray-100`}>
                    <p className="text-sm text-gray-600 mb-1">ATS Score</p>
                    <p className={`text-4xl font-bold ${getScoreColor(analysis.atsScore)}`}>
                      {analysis.atsScore}
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-soft p-8 border border-gray-100">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <CheckCircle className="text-green-600" size={20} />
                    Strengths
                  </h3>
                  <ul className="space-y-3">
                    {analysis.strengths.map((strength, index) => (
                      <li key={index} className="flex items-start gap-3 text-gray-700 bg-green-50 px-4 py-3 rounded-xl">
                        <span className="w-2 h-2 bg-green-500 rounded-full mt-2"></span>
                        {strength}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white rounded-2xl shadow-soft p-8 border border-gray-100">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <XCircle className="text-red-600" size={20} />
                    Weaknesses
                  </h3>
                  <ul className="space-y-3">
                    {analysis.weaknesses.map((weakness, index) => (
                      <li key={index} className="flex items-start gap-3 text-gray-700 bg-red-50 px-4 py-3 rounded-xl">
                        <span className="w-2 h-2 bg-red-500 rounded-full mt-2"></span>
                        {weakness}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white rounded-2xl shadow-soft p-8 border border-gray-100">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Suggestions</h3>
                  <ul className="space-y-3">
                    {analysis.suggestions.map((suggestion, index) => (
                      <li key={index} className="flex items-start gap-3 text-gray-700 bg-primary-50 px-4 py-3 rounded-xl">
                        <span className="w-2 h-2 bg-primary-500 rounded-full mt-2"></span>
                        {suggestion}
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            ) : (
              <div className="bg-white rounded-2xl shadow-soft p-12 border border-gray-100 text-center">
                <FileText size={64} className="text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">No Analysis Yet</h3>
                <p className="text-gray-600">Paste your resume text and click "Analyze Resume" to get started</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* PDF Viewer Modal */}
      {showPdfViewer && pdfFile && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <FileText className="text-primary-600" size={24} />
                <h3 className="text-lg font-bold text-gray-900">{pdfFile.name}</h3>
              </div>
              <button
                onClick={handleClosePdfViewer}
                className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-600"
              >
                <X size={24} />
              </button>
            </div>
            <div className="p-4 h-[calc(90vh-80px)] overflow-auto">
              <iframe
                src={URL.createObjectURL(pdfFile)}
                className="w-full h-full rounded-lg border border-gray-200"
                title="PDF Viewer"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeAnalyzer;
