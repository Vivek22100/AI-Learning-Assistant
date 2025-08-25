import React, { useState } from 'react';
import api from '../utils/api';
import './UploadSummarize.css';

const UploadSummarize = () => {
  const [file, setFile] = useState(null);
  const [inputText, setInputText] = useState('');
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dragActive, setDragActive] = useState(false);

  // Handle file upload
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setError('');
    } else if (selectedFile) {
      setError('Please select a PDF file only.');
      setFile(null);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type === 'application/pdf') {
      setFile(droppedFile);
      setError('');
    } else {
      setError('Please drop a PDF file only.');
    }
  };

  // Submit handler (works for both PDF and text)
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file && !inputText.trim()) {
      setError('Please upload a PDF or enter some text.');
      return;
    }

    setLoading(true);
    setError('');
    setSummary('');

    try {
      let response;
      if (file) {
        // PDF summarization
        const formData = new FormData();
        formData.append('pdf', file);
        response = await api.post('/ai/summarize', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        // Text summarization
        response = await api.post('/ai/summarize', { text: inputText });
      }

      setSummary(response.data.summary);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to summarize. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const removeFile = () => {
    setFile(null);
    setSummary('');
    setError('');
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(summary);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <div className="upload-container">
      <div className="upload-header">
        <h1>📝 Text & PDF Summarizer</h1>
        <p>Upload a PDF or paste text to get an AI-generated summary</p>
      </div>

      <div className="upload-content">
        {/* Left Column - Input Section */}
        <div className="upload-column">
          <form onSubmit={handleSubmit} className="upload-form">

            {/* PDF Upload Section */}
            <div 
              className={`file-drop-zone ${dragActive ? 'drag-active' : ''} ${file ? 'has-file' : ''}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              {file ? (
                <div className="file-info">
                  <div className="file-icon">📄</div>
                  <div className="file-details">
                    <p className="file-name">{file.name}</p>
                    <p className="file-size">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <button 
                    type="button" 
                    onClick={removeFile}
                    className="remove-file-btn"
                    title="Remove file"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <>
                  <p className="upload-text">
                    Drag & drop a PDF or <span className="browse-text">browse files</span>
                  </p>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileChange}
                    className="file-input"
                    id="file-input"
                  />
                  <label htmlFor="file-input" className="file-input-label">📂 Choose PDF</label>
                </>
              )}
            </div>

            {/* OR Divider */}
            <div className="divider">OR</div>

            {/* Text Input Section */}
            <textarea
              className="text-input"
              placeholder="Paste text here for summarization..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              rows={6}
            />

            {error && <div className="upload-error">{error}</div>}

            <button 
              type="submit" 
              className="upload-button"
              disabled={(!file && !inputText.trim()) || loading}
            >
              <span className="button-icon">⚡</span>
              {loading ? 'Summarizing...' : 'Generate Summary'}
            </button>
          </form>
        </div>

        {/* Right Column - Summary Section */}
        <div className="summary-column">
          <div className="summary-section">
            <div className="summary-header">
              <h2>✨ AI Generated Summary</h2>
              {summary && (
                <button onClick={copyToClipboard} className="copy-button" title="Copy to clipboard">
                  📋 Copy
                </button>
              )}
            </div>
            
            {summary ? (
              <div className="summary-card">
                <div className="summary-content">
                  <p className="summary-text">{summary}</p>
                </div>
              </div>
            ) : (
              <div className="summary-placeholder">
                <p>Upload a PDF or paste text to generate a summary</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadSummarize;
