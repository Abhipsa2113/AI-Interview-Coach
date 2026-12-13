import { useState, useRef } from 'react'
import { uploadResume, analyzeResume } from '../utils/api'

export default function UploadStep({ onComplete }) {
  const [dragging, setDragging] = useState(false)
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef()

  const handleFile = (f) => {
    if (!f) return
    const isPdf = f.name?.toLowerCase().endsWith('.pdf') || f.type === 'application/pdf'
    if (!isPdf) {
      setError('Please upload a PDF file.')
      return
    }
    setFile(f)
    setError('')
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  const handleSubmit = async () => {
    if (!file) return
    setLoading(true)
    setError('')
    try {
      const uploadRes = await uploadResume(file)
      const { resume_text, filename } = uploadRes.data

      let analysis = null
      try {
        const analysisRes = await analyzeResume(resume_text)
        analysis = analysisRes.data
      } catch {
        // analysis is optional
      }

      onComplete({ resumeText: resume_text, filename, analysis })
    } catch (err) {
      setError(err.response?.data?.detail || 'Upload failed. Make sure the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="upload-step">
      <div className="step-header">
        <span className="step-badge">Step 1</span>
        <h2>Upload your resume</h2>
        <p>We'll parse your resume and generate questions tailored to your experience.</p>
      </div>

      <div
        className={`drop-zone ${dragging ? 'dragging' : ''} ${file ? 'has-file' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf"
          className="sr-only"
          style={{ position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', whiteSpace: 'nowrap', border: 0 }}
          onChange={(e) => handleFile(e.target.files[0])}
        />
        {file ? (
          <div className="file-selected">
            <div className="file-icon">📄</div>
            <div>
              <div className="file-name">{file.name}</div>
              <div className="file-size">{(file.size / 1024).toFixed(1)} KB • PDF</div>
            </div>
            <button
              className="remove-btn"
              onClick={(e) => { e.stopPropagation(); setFile(null) }}
            >✕</button>
          </div>
        ) : (
          <div className="drop-content">
            <div className="drop-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                <polyline points="17 8 12 3 7 8"/>
                <line x1="12" y1="3" x2="12" y2="15"/>
              </svg>
            </div>
            <div className="drop-text">Drop your PDF here, or click to browse</div>
            <div className="drop-sub">PDF files only • Max 10MB</div>
          </div>
        )}
      </div>

      {error && <div className="error-msg">{error}</div>}

      <button
        className="btn-primary"
        onClick={handleSubmit}
        disabled={!file || loading}
      >
        {loading ? (
          <span className="loading-row"><span className="spinner" /> Parsing resume…</span>
        ) : (
          'Parse Resume & Continue →'
        )}
      </button>

      <style>{`
        .upload-step { max-width: 560px; margin: 0 auto; }

        .step-header { margin-bottom: 32px; }
        .step-badge {
          display: inline-block;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: .08em;
          text-transform: uppercase;
          color: var(--accent-2);
          background: var(--accent-glow);
          border: 1px solid var(--accent-border);
          border-radius: 20px;
          padding: 3px 10px;
          margin-bottom: 12px;
        }
        .step-header h2 { font-size: 26px; margin-bottom: 8px; }
        .step-header p { color: var(--text-muted); }

        .drop-zone {
          border: 2px dashed var(--border-light);
          border-radius: var(--radius-lg);
          padding: 40px 24px;
          cursor: pointer;
          transition: all .2s;
          margin-bottom: 16px;
          background: var(--surface);
        }
        .drop-zone:hover, .drop-zone.dragging {
          border-color: var(--accent);
          background: var(--accent-glow);
        }
        .drop-zone.has-file { border-style: solid; border-color: var(--accent); }

        .drop-content { display: flex; flex-direction: column; align-items: center; gap: 10px; }
        .drop-icon { color: var(--text-muted); }
        .drop-text { font-weight: 500; color: var(--text-heading); }
        .drop-sub { font-size: 13px; color: var(--text-muted); }

        .file-selected {
          display: flex; align-items: center; gap: 14px;
        }
        .file-icon { font-size: 28px; }
        .file-name { font-weight: 600; color: var(--text-heading); word-break: break-all; }
        .file-size { font-size: 12px; color: var(--text-muted); margin-top: 2px; }
        .remove-btn {
          margin-left: auto;
          background: none; border: none; cursor: pointer;
          color: var(--text-muted); font-size: 16px;
          width: 28px; height: 28px;
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          transition: all .15s;
        }
        .remove-btn:hover { background: var(--border); color: var(--red); }

        .error-msg {
          background: var(--red-bg);
          border: 1px solid rgba(248,113,113,.3);
          color: var(--red);
          border-radius: var(--radius-sm);
          padding: 10px 14px;
          font-size: 13px;
          margin-bottom: 16px;
        }

        .btn-primary {
          width: 100%;
          padding: 14px;
          background: var(--accent);
          color: #fff;
          border: none;
          border-radius: var(--radius);
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: all .2s;
          font-family: inherit;
        }
        .btn-primary:hover:not(:disabled) { background: #5a52d5; transform: translateY(-1px); }
        .btn-primary:disabled { opacity: .45; cursor: not-allowed; transform: none; }

        .loading-row { display: flex; align-items: center; gap: 8px; justify-content: center; }
        .spinner {
          width: 16px; height: 16px;
          border: 2px solid rgba(255,255,255,.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin .7s linear infinite;
          display: inline-block;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
