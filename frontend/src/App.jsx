import React, { useState } from 'react';
import axios from 'axios';

function App() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [html, setHtml] = useState('');
  const [error, setError] = useState(null);
  const [view, setView] = useState('upload'); // upload, preview, code

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const ext = selectedFile.name.split('.').pop().toLowerCase();
      if (['pdf', 'doc', 'docx'].includes(ext)) {
        setFile(selectedFile);
        setError(null);
      } else {
        setError('Please upload PDF, DOC, or DOCX file');
      }
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file');
      return;
    }

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('document', file);

    try {
      const response = await axios.post('http://localhost:3000/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.data.success) {
        setHtml(response.data.html);
        setView('preview');
      } else {
        setError(response.data.error || 'Generation failed');
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  const downloadHTML = () => {
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'generated-website.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            AI Website Builder
          </h1>
          <p className="text-gray-600 mt-1">Transform documents into stunning websites</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {view === 'upload' && (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold mb-6">Upload Your Document</h2>
            
            {/* File Upload */}
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center hover:border-blue-500 transition-colors">
              <div className="space-y-4">
                <div className="text-6xl">📄</div>
                <div>
                  <label className="cursor-pointer">
                    <span className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 inline-block">
                      Choose File
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
                {file && (
                  <p className="text-green-600 font-medium">✓ {file.name}</p>
                )}
                <p className="text-gray-500 text-sm">PDF, DOC, or DOCX (Max 10MB)</p>
              </div>
            </div>

            {error && (
              <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <button
              onClick={handleUpload}
              disabled={!file || loading}
              className="mt-6 w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-lg font-semibold text-lg hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Generating Website...' : 'Generate Website'}
            </button>

            {loading && (
              <div className="mt-4 text-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">This may take 30-60 seconds...</p>
              </div>
            )}
          </div>
        )}

        {view !== 'upload' && (
          <>
            {/* Toggle Buttons */}
            <div className="flex gap-4 mb-6">
              <button
                onClick={() => setView('preview')}
                className={`px-6 py-3 rounded-lg font-semibold ${
                  view === 'preview'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Live Preview
              </button>
              <button
                onClick={() => setView('code')}
                className={`px-6 py-3 rounded-lg font-semibold ${
                  view === 'code'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Source Code
              </button>
              <button
                onClick={downloadHTML}
                className="ml-auto px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700"
              >
                Download HTML
              </button>
              <button
                onClick={() => { setView('upload'); setHtml(''); setFile(null); }}
                className="px-6 py-3 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700"
              >
                New Upload
              </button>
            </div>

            {/* Preview */}
            {view === 'preview' && (
              <div className="bg-white rounded-xl shadow-xl overflow-hidden">
                <div className="bg-gray-100 px-4 py-2 flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="ml-4 text-sm text-gray-600">Live Preview</span>
                </div>
                <iframe
                  srcDoc={html}
                  className="w-full h-screen"
                  title="Website Preview"
                  sandbox="allow-scripts"
                />
              </div>
            )}

            {/* Code View */}
            {view === 'code' && (
              <div className="bg-gray-900 rounded-xl shadow-xl overflow-hidden">
                <div className="bg-gray-800 px-4 py-2 flex items-center justify-between">
                  <span className="text-gray-300 text-sm">index.html</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(html);
                      alert('Code copied to clipboard!');
                    }}
                    className="text-blue-400 hover:text-blue-300 text-sm"
                  >
                    Copy Code
                  </button>
                </div>
                <pre className="p-6 overflow-auto text-green-400 text-sm max-h-screen">
                  <code>{html}</code>
                </pre>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
