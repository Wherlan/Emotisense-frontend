import React, { useState, useRef } from 'react';
import { Upload, Video, BarChart3, Eye, Mic, TrendingUp, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';

export default function EmotiSenseApp() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [status, setStatus] = useState('idle'); // idle, uploading, processing, completed, error
  const [results, setResults] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);

  const API_URL = 'https://emotisense-production.up.railway.app';

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('video/')) {
      setSelectedFile(file);
      setStatus('idle');
      setResults(null);
    } else {
      alert('Please select a valid video file');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append('file', selectedFile);

    setStatus('uploading');
    setUploadProgress(0);

    try {
      const response = await fetch(`${API_URL}/api/upload`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      
      if (response.ok) {
        setSessionId(data.session_id);
        setStatus('processing');
        pollStatus(data.session_id);
      } else {
        throw new Error(data.detail || 'Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      setStatus('error');
      alert('Upload failed: ' + error.message);
    }
  };

  const pollStatus = async (id) => {
    const interval = setInterval(async () => {
      try {
        const response = await fetch(`${API_URL}/api/status/${id}`);
        const data = await response.json();

        if (data.status === 'completed') {
          clearInterval(interval);
          await fetchResults(id);
        } else if (data.status === 'failed') {
          clearInterval(interval);
          setStatus('error');
        }

        setUploadProgress(data.progress || 50);
      } catch (error) {
        console.error('Status check error:', error);
      }
    }, 2000);
  };

  const fetchResults = async (id) => {
    try {
      const response = await fetch(`${API_URL}/api/results/${id}`);
      const data = await response.json();
      
      setResults(data);
      setStatus('completed');
    } catch (error) {
      console.error('Fetch results error:', error);
      setStatus('error');
    }
  };

  const getScoreColor = (score) => {
    if (score >= 0.8) return 'text-green-500';
    if (score >= 0.6) return 'text-blue-500';
    if (score >= 0.4) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getScoreBg = (score) => {
    if (score >= 0.8) return 'bg-green-100 border-green-300';
    if (score >= 0.6) return 'bg-blue-100 border-blue-300';
    if (score >= 0.4) return 'bg-yellow-100 border-yellow-300';
    return 'bg-red-100 border-red-300';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-indigo-600 p-3 rounded-lg">
                <Video className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">EmotiSense</h1>
                <p className="text-sm text-gray-500">AI-Powered Performance Analytics</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">They say practice makes perfect, we say it builds confidence!</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Upload Section */}
        {status === 'idle' || status === 'uploading' ? (
          <div className="bg-white rounded-2xl shadow-xl p-8 border-2 border-dashed border-indigo-300">
            <div className="text-center">
              <Upload className="w-16 h-16 text-indigo-500 mx-auto mb-4" />
              <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                Upload Your Video
              </h2>
              <p className="text-gray-600 mb-6">
                Get instant feedback on your interview, presentation, or content
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                onChange={handleFileSelect}
                className="hidden"
              />

              {!selectedFile ? (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors duration-200 shadow-lg hover:shadow-xl"
                >
                  Select Video File
                </button>
              ) : (
                <div className="space-y-4">
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <p className="text-sm text-gray-700">
                      <span className="font-semibold">Selected:</span> {selectedFile.name}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>
                  
                  {status === 'uploading' ? (
                    <div className="space-y-2">
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-indigo-600 h-3 rounded-full transition-all duration-300"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                      <p className="text-sm text-gray-600">Uploading... {uploadProgress}%</p>
                    </div>
                  ) : (
                    <div className="flex space-x-3 justify-center">
                      <button
                        onClick={handleUpload}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors duration-200 shadow-lg hover:shadow-xl"
                      >
                        Analyze Video
                      </button>
                      <button
                        onClick={() => setSelectedFile(null)}
                        className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-3 rounded-lg font-semibold transition-colors duration-200"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-8 grid grid-cols-3 gap-4 text-left">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <Eye className="w-8 h-8 text-blue-600 mb-2" />
                  <h3 className="font-semibold text-sm text-gray-800">Facial Analysis</h3>
                  <p className="text-xs text-gray-600 mt-1">Eye contact, expressions, engagement</p>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <Mic className="w-8 h-8 text-purple-600 mb-2" />
                  <h3 className="font-semibold text-sm text-gray-800">Voice Analysis</h3>
                  <p className="text-xs text-gray-600 mt-1">Pace, tone, clarity, confidence</p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <BarChart3 className="w-8 h-8 text-green-600 mb-2" />
                  <h3 className="font-semibold text-sm text-gray-800">Performance Score</h3>
                  <p className="text-xs text-gray-600 mt-1">Overall rating (with insights)</p>
                </div>
              </div>
            </div>
          </div>
        ) : status === 'processing' ? (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <Clock className="w-20 h-20 text-indigo-500 mx-auto mb-6 animate-pulse" />
            <h2 className="text-3xl font-bold text-gray-800 mb-3">Analyzing Your Video</h2>
            <p className="text-gray-600 mb-8">
              Our AI is processing your facial expressions, voice patterns, and engagement levels...
            </p>
            <div className="w-full max-w-md mx-auto bg-gray-200 rounded-full h-3">
              <div
                className="bg-indigo-600 h-3 rounded-full transition-all duration-500 animate-pulse"
                style={{ width: '60%' }}
              />
            </div>
            <p className="text-sm text-gray-500 mt-4">This usually takes 30-60 seconds</p>
          </div>
        ) : status === 'completed' && results ? (
          <div className="space-y-6">
            {/* Overall Score Card */}
            <div className={`rounded-2xl shadow-xl p-8 border-2 ${getScoreBg(results.report.performance_score.overall)}`}>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-gray-800 mb-2">
                    Performance Score: {results.report.rating}
                  </h2>
                  <p className="text-gray-700 text-lg">
                    {results.report.summary}
                  </p>
                </div>
                <div className="text-center">
                  <div className={`text-6xl font-bold ${getScoreColor(results.report.performance_score.overall)}`}>
                    {(results.report.performance_score.overall * 100).toFixed(0)}
                  </div>
                  <p className="text-sm text-gray-600 mt-2">Overall Score</p>
                </div>
              </div>
            </div>

            {/* Score Breakdown */}
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center mb-4">
                  <Eye className="w-6 h-6 text-blue-600 mr-2" />
                  <h3 className="text-xl font-bold text-gray-800">Facial Analysis</h3>
                </div>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-gray-600">Eye Contact</span>
                      <span className={`text-sm font-semibold ${getScoreColor(results.report.performance_score.breakdown.eye_contact)}`}>
                        {(results.report.performance_score.breakdown.eye_contact * 100).toFixed(0)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${results.report.performance_score.breakdown.eye_contact * 100}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-gray-600">Smile Authenticity</span>
                      <span className={`text-sm font-semibold ${getScoreColor(results.report.performance_score.breakdown.smile_authenticity)}`}>
                        {(results.report.performance_score.breakdown.smile_authenticity * 100).toFixed(0)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${results.report.performance_score.breakdown.smile_authenticity * 100}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-gray-600">Engagement</span>
                      <span className={`text-sm font-semibold ${getScoreColor(results.report.performance_score.breakdown.engagement)}`}>
                        {(results.report.performance_score.breakdown.engagement * 100).toFixed(0)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${results.report.performance_score.breakdown.engagement * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center mb-4">
                  <Mic className="w-6 h-6 text-purple-600 mr-2" />
                  <h3 className="text-xl font-bold text-gray-800">Voice Analysis</h3>
                </div>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-gray-600">Clarity</span>
                      <span className={`text-sm font-semibold ${getScoreColor(results.report.performance_score.breakdown.voice_clarity)}`}>
                        {(results.report.performance_score.breakdown.voice_clarity * 100).toFixed(0)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-purple-600 h-2 rounded-full"
                        style={{ width: `${results.report.performance_score.breakdown.voice_clarity * 100}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-gray-600">Confidence</span>
                      <span className={`text-sm font-semibold ${getScoreColor(results.report.performance_score.breakdown.voice_confidence)}`}>
                        {(results.report.performance_score.breakdown.voice_confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-purple-600 h-2 rounded-full"
                        style={{ width: `${results.report.performance_score.breakdown.voice_confidence * 100}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-gray-600">Engagement</span>
                      <span className={`text-sm font-semibold ${getScoreColor(results.report.performance_score.breakdown.voice_engagement)}`}>
                        {(results.report.performance_score.breakdown.voice_engagement * 100).toFixed(0)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-purple-600 h-2 rounded-full"
                        style={{ width: `${results.report.performance_score.breakdown.voice_engagement * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Insights & Recommendations */}
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center mb-4">
                  <CheckCircle className="w-6 h-6 text-green-600 mr-2" />
                  <h3 className="text-xl font-bold text-gray-800">Strengths</h3>
                </div>
                <ul className="space-y-2">
                  {results.report.strengths.map((strength, idx) => (
                    <li key={idx} className="flex items-start">
                      <span className="text-green-500 mr-2 mt-1">✓</span>
                      <span className="text-gray-700 text-sm">{strength}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center mb-4">
                  <AlertCircle className="w-6 h-6 text-orange-600 mr-2" />
                  <h3 className="text-xl font-bold text-gray-800">Areas to Improve</h3>
                </div>
                <ul className="space-y-2">
                  {results.report.weaknesses.map((weakness, idx) => (
                    <li key={idx} className="flex items-start">
                      <span className="text-orange-500 mr-2 mt-1">→</span>
                      <span className="text-gray-700 text-sm">{weakness}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Key Insights */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center mb-4">
                <TrendingUp className="w-6 h-6 text-indigo-600 mr-2" />
                <h3 className="text-xl font-bold text-gray-800">Key Insights</h3>
              </div>
              <div className="space-y-3">
                {results.report.insights.map((insight, idx) => (
                  <div key={idx} className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                    <p className="text-gray-700 text-sm">{insight}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Button */}
            <div className="text-center">
              <button
                onClick={() => {
                  setStatus('idle');
                  setSelectedFile(null);
                  setResults(null);
                  setSessionId(null);
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors duration-200 shadow-lg hover:shadow-xl"
              >
                Analyze Another Video
              </button>
            </div>
          </div>
        ) : status === 'error' ? (
          <div className="bg-red-50 border-2 border-red-300 rounded-2xl shadow-xl p-12 text-center">
            <XCircle className="w-20 h-20 text-red-500 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-gray-800 mb-3">Processing Failed</h2>
            <p className="text-gray-600 mb-8">
              We encountered an error while analyzing your video. Please try again.
            </p>
            <button
              onClick={() => {
                setStatus('idle');
                setSelectedFile(null);
              }}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors duration-200 shadow-lg hover:shadow-xl"
            >
              Try Again
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}