import React, { useState, useEffect } from 'react';
import './index.css';

const API_BASE = "https://coursecreationbackend.onrender.com";

function App() {
  const [outlineSubject, setOutlineSubject] = useState("");
  const [outlineBookFile, setOutlineBookFile] = useState(null);
  const [outlineStatus, setOutlineStatus] = useState(null);

  const [materialBookFile, setMaterialBookFile] = useState(null);
  const [materialOutlineFile, setMaterialOutlineFile] = useState(null);
  const [startWeek, setStartWeek] = useState(1);
  const [endWeek, setEndWeek] = useState(2);
  const [materialStatus, setMaterialStatus] = useState(null);

  useEffect(() => {
    let interval;
    if (outlineStatus?.status === "processing" && outlineStatus?.taskId) {
      interval = setInterval(async () => {
        try {
          const res = await fetch(`${API_BASE}/api/status/${outlineStatus.taskId}`);
          const data = await res.json();
          if (data.status === "completed") {
            setOutlineStatus({ status: "completed", message: "Outline generated successfully!", files: data.files });
            clearInterval(interval);
          } else if (data.status === "failed") {
            setOutlineStatus({ status: "error", message: data.error || "An error occurred." });
            clearInterval(interval);
          }
        } catch (e) {
          console.error(e);
        }
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [outlineStatus]);

  useEffect(() => {
    let interval;
    if (materialStatus?.status === "processing" && materialStatus?.taskId) {
      interval = setInterval(async () => {
        try {
          const res = await fetch(`${API_BASE}/api/status/${materialStatus.taskId}`);
          const data = await res.json();
          if (data.status === "completed") {
            setMaterialStatus({ status: "completed", message: data.result, files: data.files });
            clearInterval(interval);
          } else if (data.status === "failed") {
            setMaterialStatus({ status: "error", message: data.error || "An error occurred." });
            clearInterval(interval);
          }
        } catch (e) {
          console.error(e);
        }
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [materialStatus]);

  const handleGenerateOutline = async (e) => {
    e.preventDefault();
    if (!outlineSubject || !outlineBookFile) return;
    setOutlineStatus({ status: "processing", message: "Uploading book & starting AI engines..." });
    
    const formData = new FormData();
    formData.append("subject_name", outlineSubject);
    formData.append("book_file", outlineBookFile);

    try {
      const res = await fetch(`${API_BASE}/api/generate-outline`, {
        method: "POST",
        body: formData
      });
      const data = await res.json();
      setOutlineStatus({ status: "processing", taskId: data.task_id, message: "Agents are analyzing the book..." });
    } catch (e) {
      setOutlineStatus({ status: "error", message: "Failed to connect to backend." });
    }
  };

  const handleGenerateMaterial = async (e) => {
    e.preventDefault();
    if (!materialBookFile || !materialOutlineFile) return;
    setMaterialStatus({ status: "processing", message: "Uploading files & starting deep research..." });
    
    const formData = new FormData();
    formData.append("start_week", startWeek);
    formData.append("end_week", endWeek);
    formData.append("book_file", materialBookFile);
    formData.append("outline_file", materialOutlineFile);

    try {
      const res = await fetch(`${API_BASE}/api/generate-material`, {
        method: "POST",
        body: formData
      });
      const data = await res.json();
      setMaterialStatus({ status: "processing", taskId: data.task_id, message: "Building slides and notes..." });
    } catch (e) {
      setMaterialStatus({ status: "error", message: "Failed to connect to backend." });
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>AI Course Architect</h1>
        <p>Automate your curriculum design with multi-agent AI. Build professional outlines and comprehensive weekly materials from a single textbook.</p>
      </header>

      <div className="grid">
        {/* Outline Generator */}
        <div className="glass-card" style={{ animationDelay: '0.1s' }}>
          <h2>1. Course Outline</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '1rem', lineHeight: '1.5' }}>
            Our Senior Curriculum Architect will analyze your textbook and generate a complete 14-week professional syllabus.
          </p>
          
          <form onSubmit={handleGenerateOutline}>
            <div className="form-group">
              <label>Subject Name</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. Artificial Intelligence" 
                value={outlineSubject} 
                onChange={e => setOutlineSubject(e.target.value)} 
                required 
              />
            </div>
            <div className="form-group">
              <label>Upload Book PDF</label>
              <input 
                type="file" 
                accept=".pdf"
                className="form-input" 
                onChange={e => setOutlineBookFile(e.target.files[0])} 
                required 
              />
            </div>
            <button type="submit" className="btn" disabled={outlineStatus?.status === 'processing'}>
              {outlineStatus?.status === 'processing' ? 'Generating...' : 'Generate Outline'}
            </button>
          </form>

          {outlineStatus && (
            <div className="status-box" style={{ borderColor: outlineStatus.status === 'error' ? '#ef4444' : '', flexDirection: 'column', alignItems: 'flex-start', gap: '1rem' }}>
              <div className="status-text">
                {outlineStatus.status === 'processing' && <div className="spinner"></div>}
                <span style={{ color: outlineStatus.status === 'error' ? '#fca5a5' : '' }}>
                  {outlineStatus.message}
                </span>
              </div>
              {outlineStatus.status === 'completed' && outlineStatus.files && outlineStatus.files.length > 0 && (
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', width: '100%', marginTop: '0.5rem' }}>
                  {outlineStatus.files.map(file => (
                    <a key={file} href={`${API_BASE}/api/download/${file}`} className="download-btn" download>
                      {file.includes('pdf') ? '📄' : '📝'} Download {file}
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Material Generator */}
        <div className="glass-card" style={{ animationDelay: '0.2s' }}>
          <h2>2. Weekly Materials</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '1rem', lineHeight: '1.5' }}>
            A team of researchers and designers will build PowerPoint slides and in-depth reading materials based on the outline.
          </p>
          
          <form onSubmit={handleGenerateMaterial}>
            <div className="form-group">
              <label>Upload Book PDF</label>
              <input 
                type="file" 
                accept=".pdf"
                className="form-input" 
                onChange={e => setMaterialBookFile(e.target.files[0])} 
                required 
              />
            </div>
            <div className="form-group">
              <label>Upload Outline JSON</label>
              <input 
                type="file" 
                accept=".json"
                className="form-input" 
                onChange={e => setMaterialOutlineFile(e.target.files[0])} 
                required 
              />
            </div>
            <div style={{ display: 'flex', gap: '1.5rem' }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Start Week</label>
                <input 
                  type="number" 
                  min="1" max="14"
                  className="form-input" 
                  value={startWeek} 
                  onChange={e => setStartWeek(e.target.value)} 
                  required 
                />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label>End Week</label>
                <input 
                  type="number" 
                  min="1" max="14"
                  className="form-input" 
                  value={endWeek} 
                  onChange={e => setEndWeek(e.target.value)} 
                  required 
                />
              </div>
            </div>
            <button type="submit" className="btn" disabled={materialStatus?.status === 'processing'}>
              {materialStatus?.status === 'processing' ? 'Generating...' : 'Build Materials'}
            </button>
          </form>

          {materialStatus && (
            <div className="status-box" style={{ borderColor: materialStatus.status === 'error' ? '#ef4444' : '', flexDirection: 'column', alignItems: 'flex-start', gap: '1rem' }}>
              <div className="status-text">
                {materialStatus.status === 'processing' && <div className="spinner"></div>}
                <span style={{ color: materialStatus.status === 'error' ? '#fca5a5' : '' }}>
                  {materialStatus.message}
                </span>
              </div>
              {materialStatus.status === 'completed' && materialStatus.files && materialStatus.files.length > 0 && (
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', width: '100%', marginTop: '0.5rem' }}>
                  {materialStatus.files.map(file => (
                    <a key={file} href={`${API_BASE}/api/download/${file}`} className="download-btn" download>
                      {file.includes('pdf') ? '📄' : '📊'} Download {file}
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
