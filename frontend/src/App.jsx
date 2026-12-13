import { useState } from 'react'
import UploadStep from './components/UploadStep'
import ResumePreviewStep from './components/ResumePreviewStep'
import InterviewStep from './components/InterviewStep'
import ResultsStep from './components/ResultsStep'

const STEPS = ['Upload', 'Configure', 'Interview', 'Results']

export default function App() {
  const [step, setStep] = useState(0)
  const [resumeData, setResumeData] = useState(null) // { resumeText, filename, analysis }
  const [questions, setQuestions] = useState([])
  const [results, setResults] = useState([])

  const handleUploadComplete = (data) => {
    setResumeData(data)
    setStep(1)
  }

  const handleConfigComplete = (qs) => {
    setQuestions(qs)
    setStep(2)
  }

  const handleInterviewComplete = (res) => {
    setResults(res)
    setStep(3)
  }

  const handleRestart = () => {
    setStep(0)
    setResumeData(null)
    setQuestions([])
    setResults([])
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-inner">
          <div className="logo">
            <div className="logo-mark">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L2 7l10 5 10-5-10-5z" fill="var(--accent)" opacity=".9"/>
                <path d="M2 17l10 5 10-5" stroke="var(--accent-2)" strokeWidth="2" fill="none"/>
                <path d="M2 12l10 5 10-5" stroke="var(--accent)" strokeWidth="2" fill="none" opacity=".6"/>
              </svg>
            </div>
            <span className="logo-text">InterviewAI</span>
          </div>

          {step > 0 && step < 3 && (
            <div className="step-nav">
              {STEPS.map((s, i) => (
                <div key={i} className={`step-nav-item ${i === step ? 'active' : i < step ? 'done' : ''}`}>
                  <div className="step-nav-dot">
                    {i < step ? '✓' : i + 1}
                  </div>
                  <span className="step-nav-label">{s}</span>
                </div>
              ))}
            </div>
          )}

          <div className="header-right">
            {step > 0 && (
              <button className="header-restart" onClick={handleRestart}>
                New Session
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="app-main">
        {step === 0 && (
          <>
            <div className="hero">
              <div className="hero-badge">AI-Powered • Personalized • Real-time Feedback</div>
              <h1 className="hero-title">
                Ace your next<br />
                <span className="hero-accent">technical interview</span>
              </h1>
              <p className="hero-sub">
                Upload your resume. Get questions generated from your actual experience.<br />
                Answer them. Get scored by AI in seconds.
              </p>
              <div className="hero-flow">
                {['Upload Resume', 'AI Generates Questions', 'Answer & Get Scored', 'View Dashboard'].map((s, i) => (
                  <div key={i} className="flow-item">
                    <div className="flow-num">{i + 1}</div>
                    <div className="flow-label">{s}</div>
                    {i < 3 && <div className="flow-arrow">→</div>}
                  </div>
                ))}
              </div>
            </div>
            <UploadStep onComplete={handleUploadComplete} />
          </>
        )}

        {step === 1 && (
          <ResumePreviewStep
            resumeText={resumeData.resumeText}
            filename={resumeData.filename}
            analysis={resumeData.analysis}
            onComplete={handleConfigComplete}
            onBack={() => setStep(0)}
          />
        )}

        {step === 2 && (
          <InterviewStep
            questions={questions}
            resumeText={resumeData.resumeText}
            onComplete={handleInterviewComplete}
            onBack={() => setStep(1)}
          />
        )}

        {step === 3 && (
          <ResultsStep
            results={results}
            analysis={resumeData?.analysis}
            onRestart={handleRestart}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <span>Built with React + FastAPI + Gemini AI</span>
      </footer>

      <style>{`
        .app {
          min-height: 100vh;
          display: flex; flex-direction: column;
        }

        /* Header */
        .app-header {
          border-bottom: 1px solid var(--border, #e2e4ec);
          background: var(--surface, #ffffff);
          position: sticky; top: 0; z-index: 10;
        }
        .header-inner {
          max-width: 900px; margin: 0 auto;
          padding: 0 24px;
          height: 60px;
          display: flex; align-items: center; gap: 24px;
        }
        .logo { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
        .logo-mark {
          width: 34px; height: 34px;
          background: var(--surface-2);
          border: 1px solid var(--border);
          border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
        }
        .logo-text { font-family: 'Syne', sans-serif; font-weight: 700; font-size: 16px; color: var(--text-heading, #1a1d26); }

        .step-nav {
          display: flex; align-items: center; gap: 6px;
          flex: 1; justify-content: center;
        }
        .step-nav-item { display: flex; align-items: center; gap: 6px; }
        .step-nav-dot {
          width: 24px; height: 24px;
          border-radius: 50%;
          border: 1.5px solid var(--border);
          background: var(--surface);
          display: flex; align-items: center; justify-content: center;
          font-size: 11px; font-weight: 700; color: var(--text-muted);
          transition: all .2s;
        }
        .step-nav-item.active .step-nav-dot { border-color: var(--accent); background: var(--accent-glow); color: var(--accent-2); }
        .step-nav-item.done .step-nav-dot { border-color: var(--green); background: var(--green-bg); color: var(--green); }
        .step-nav-label { font-size: 12px; color: var(--text-muted); }
        .step-nav-item.active .step-nav-label { color: var(--accent-2); }
        .step-nav-item.done .step-nav-label { color: var(--green); }

        .header-right { margin-left: auto; flex-shrink: 0; }
        .header-restart {
          background: none; border: 1px solid var(--border);
          color: var(--text-muted); font-size: 12px; font-weight: 500;
          padding: 6px 14px; border-radius: 8px; cursor: pointer;
          transition: all .15s; font-family: inherit;
        }
        .header-restart:hover { border-color: var(--accent); color: var(--accent-2); }

        /* Main */
        .app-main {
          flex: 1;
          max-width: 900px;
          margin: 0 auto;
          width: 100%;
          padding: 48px 24px;
        }

        /* Hero (step 0 only) */
        .hero {
          text-align: center;
          margin-bottom: 52px;
        }
        .hero-badge {
          display: inline-block;
          font-size: 11px; font-weight: 600;
          letter-spacing: .1em; text-transform: uppercase;
          color: var(--accent-2);
          background: var(--accent-glow);
          border: 1px solid var(--accent-border);
          border-radius: 20px; padding: 5px 14px;
          margin-bottom: 20px;
        }
        .hero-title {
          font-size: clamp(36px, 6vw, 58px);
          font-weight: 800;
          line-height: 1.1;
          margin-bottom: 16px;
          color: var(--text-heading);
        }
        .hero-accent {
          background: linear-gradient(135deg, var(--accent), var(--accent-2));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .hero-sub {
          color: var(--text-muted);
          font-size: 16px; line-height: 1.6;
          max-width: 480px; margin: 0 auto 36px;
        }
        .hero-flow {
          display: flex; align-items: center; justify-content: center;
          gap: 8px; flex-wrap: wrap; margin-bottom: 48px;
        }
        .flow-item { display: flex; align-items: center; gap: 8px; }
        .flow-num {
          width: 26px; height: 26px;
          border-radius: 50%;
          background: var(--accent-glow);
          border: 1px solid var(--accent-border);
          color: var(--accent-2);
          display: flex; align-items: center; justify-content: center;
          font-size: 11px; font-weight: 700;
        }
        .flow-label { font-size: 13px; color: var(--text-muted); }
        .flow-arrow { color: var(--border-light); font-size: 14px; }

        /* Footer */
        .app-footer {
          border-top: 1px solid var(--border);
          padding: 16px 24px;
          text-align: center;
          font-size: 12px; color: var(--text-muted);
        }

        @media (max-width: 600px) {
          .step-nav { display: none; }
          .app-main { padding: 28px 16px; }
          .hero-flow { display: none; }
        }
      `}</style>
    </div>
  )
}
