import { useState } from 'react'
import { generateQuestions } from '../utils/api'

export default function ResumePreviewStep({ resumeText, filename, analysis, onComplete, onBack }) {
  const [numQuestions, setNumQuestions] = useState(5)
  const [focusArea, setFocusArea] = useState('general')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleGenerate = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await generateQuestions(resumeText, numQuestions, focusArea)
      onComplete(res.data.questions)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate questions. Try again.')
    } finally {
      setLoading(false)
    }
  }

  const focusOptions = [
    { value: 'general', label: 'Balanced', desc: 'Mix of technical & behavioral' },
    { value: 'technical', label: 'Technical', desc: 'Skills, tools & projects' },
    { value: 'behavioral', label: 'Behavioral', desc: 'STAR-format experience' },
  ]

  return (
    <div className="preview-step">
      <button className="back-btn" onClick={onBack}>← Back</button>

      <div className="step-header">
        <span className="step-badge">Step 2</span>
        <h2>Resume parsed successfully</h2>
        <p>Review your profile and configure the interview.</p>
      </div>

      {analysis && (
        <div className="analysis-card">
          <div className="candidate-header">
            <div className="candidate-avatar">{(analysis.name || 'U')[0].toUpperCase()}</div>
            <div>
              <div className="candidate-name">{analysis.name || 'Candidate'}</div>
              <div className="candidate-title">{analysis.title || 'Professional'}</div>
            </div>
            <div className="exp-badge">{analysis.experience_years || '?'}y exp</div>
          </div>

          {analysis.summary && (
            <p className="candidate-summary">{analysis.summary}</p>
          )}

          {analysis.skills?.length > 0 && (
            <div className="skills-row">
              {analysis.skills.slice(0, 8).map((s, i) => (
                <span key={i} className="skill-tag">{s}</span>
              ))}
            </div>
          )}

          <div className="meta-row">
            {analysis.education && (
              <div className="meta-item">
                <span className="meta-label">Education</span>
                <span>{analysis.education}</span>
              </div>
            )}
            {analysis.top_companies?.length > 0 && (
              <div className="meta-item">
                <span className="meta-label">Experience at</span>
                <span>{analysis.top_companies.join(', ')}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {!analysis && (
        <div className="raw-preview">
          <div className="preview-label">📄 {filename}</div>
          <div className="preview-text">{resumeText.slice(0, 400)}…</div>
        </div>
      )}

      <div className="config-section">
        <h3>Interview settings</h3>

        <div className="config-row">
          <label className="config-label">Number of questions</label>
          <div className="num-selector">
            {[3, 5, 8, 10].map(n => (
              <button
                key={n}
                className={`num-btn ${numQuestions === n ? 'active' : ''}`}
                onClick={() => setNumQuestions(n)}
              >{n}</button>
            ))}
          </div>
        </div>

        <div className="config-row">
          <label className="config-label">Focus area</label>
          <div className="focus-grid">
            {focusOptions.map(opt => (
              <button
                key={opt.value}
                className={`focus-btn ${focusArea === opt.value ? 'active' : ''}`}
                onClick={() => setFocusArea(opt.value)}
              >
                <span className="focus-label">{opt.label}</span>
                <span className="focus-desc">{opt.desc}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && <div className="error-msg">{error}</div>}

      <button className="btn-primary" onClick={handleGenerate} disabled={loading}>
        {loading ? (
          <span className="loading-row"><span className="spinner" /> Generating questions…</span>
        ) : (
          `Generate ${numQuestions} Questions →`
        )}
      </button>

      <style>{`
        .preview-step { max-width: 620px; margin: 0 auto; }
        .back-btn {
          background: none; border: none; cursor: pointer;
          color: var(--text-muted); font-size: 13px; padding: 0;
          margin-bottom: 24px; display: block;
          font-family: inherit;
          transition: color .15s;
        }
        .back-btn:hover { color: var(--text); }

        .step-header { margin-bottom: 24px; }
        .step-badge {
          display: inline-block;
          font-size: 11px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase;
          color: var(--accent-2); background: var(--accent-glow);
          border: 1px solid var(--accent-border);
          border-radius: 20px; padding: 3px 10px; margin-bottom: 12px;
        }
        .step-header h2 { font-size: 26px; margin-bottom: 8px; }
        .step-header p { color: var(--text-muted); }

        .analysis-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          padding: 24px;
          margin-bottom: 28px;
        }
        .candidate-header { display: flex; align-items: center; gap: 14px; margin-bottom: 14px; }
        .candidate-avatar {
          width: 44px; height: 44px;
          background: linear-gradient(135deg, var(--accent), var(--accent-2));
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 18px; font-weight: 700; color: #fff;
          flex-shrink: 0;
        }
        .candidate-name { font-weight: 700; color: var(--text-heading); font-size: 16px; }
        .candidate-title { color: var(--text-muted); font-size: 13px; margin-top: 2px; }
        .exp-badge {
          margin-left: auto;
          background: var(--accent-glow);
          border: 1px solid var(--accent-border);
          color: var(--accent-2);
          border-radius: 20px;
          padding: 4px 12px;
          font-size: 12px;
          font-weight: 600;
          white-space: nowrap;
        }
        .candidate-summary { color: var(--text-muted); font-size: 13px; line-height: 1.6; margin-bottom: 14px; }
        .skills-row { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 16px; }
        .skill-tag {
          background: var(--surface-2);
          border: 1px solid var(--border);
          border-radius: 6px;
          padding: 3px 10px;
          font-size: 12px;
          color: var(--text);
        }
        .meta-row { display: flex; gap: 24px; flex-wrap: wrap; border-top: 1px solid var(--border); padding-top: 14px; }
        .meta-item { display: flex; flex-direction: column; gap: 2px; }
        .meta-label { font-size: 11px; text-transform: uppercase; letter-spacing: .06em; color: var(--text-muted); }
        .meta-item > span:last-child { font-size: 13px; color: var(--text-heading); }

        .raw-preview {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 20px;
          margin-bottom: 28px;
        }
        .preview-label { font-weight: 600; margin-bottom: 10px; color: var(--text-heading); }
        .preview-text { font-size: 13px; color: var(--text-muted); white-space: pre-wrap; max-height: 160px; overflow: hidden; }

        .config-section { margin-bottom: 24px; }
        .config-section h3 { font-size: 16px; margin-bottom: 18px; color: var(--text-heading); }

        .config-row { margin-bottom: 20px; }
        .config-label { display: block; font-size: 13px; color: var(--text-muted); margin-bottom: 10px; font-weight: 500; }

        .num-selector { display: flex; gap: 8px; }
        .num-btn {
          width: 52px; height: 44px;
          border: 1px solid var(--border);
          background: var(--surface);
          border-radius: var(--radius-sm);
          color: var(--text);
          font-size: 15px; font-weight: 600;
          cursor: pointer; transition: all .15s;
          font-family: inherit;
        }
        .num-btn:hover { border-color: var(--accent); color: var(--accent-2); }
        .num-btn.active { border-color: var(--accent); background: var(--accent-glow); color: var(--accent-2); }

        .focus-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
        .focus-btn {
          padding: 12px;
          border: 1px solid var(--border);
          background: var(--surface);
          border-radius: var(--radius-sm);
          cursor: pointer; transition: all .15s;
          display: flex; flex-direction: column; gap: 4px;
          text-align: left;
          font-family: inherit;
        }
        .focus-btn:hover { border-color: var(--accent); background: var(--accent-glow); }
        .focus-btn.active { border-color: var(--accent); background: var(--accent-glow); }
        .focus-label { font-size: 13px; font-weight: 600; color: var(--text-heading); }
        .focus-desc { font-size: 11px; color: var(--text-muted); }

        .error-msg {
          background: var(--red-bg); border: 1px solid rgba(248,113,113,.3);
          color: var(--red); border-radius: var(--radius-sm);
          padding: 10px 14px; font-size: 13px; margin-bottom: 16px;
        }
        .btn-primary {
          width: 100%; padding: 14px;
          background: var(--accent); color: #fff;
          border: none; border-radius: var(--radius);
          font-size: 15px; font-weight: 600; cursor: pointer;
          transition: all .2s; font-family: inherit;
        }
        .btn-primary:hover:not(:disabled) { background: #5a52d5; transform: translateY(-1px); }
        .btn-primary:disabled { opacity: .45; cursor: not-allowed; transform: none; }
        .loading-row { display: flex; align-items: center; gap: 8px; justify-content: center; }
        .spinner {
          width: 16px; height: 16px;
          border: 2px solid rgba(255,255,255,.3); border-top-color: #fff;
          border-radius: 50%; animation: spin .7s linear infinite; display: inline-block;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
