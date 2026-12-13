import { useState } from 'react'
import { evaluateAnswer } from '../utils/api'

const categoryColors = {
  Technical: { bg: 'rgba(99,179,237,.1)', border: 'rgba(99,179,237,.3)', text: '#63b3ed' },
  Behavioral: { bg: 'rgba(154,230,180,.1)', border: 'rgba(154,230,180,.3)', text: '#68d391' },
  Experience: { bg: 'rgba(246,173,85,.1)', border: 'rgba(246,173,85,.3)', text: '#f6ad55' },
  'Problem-Solving': { bg: 'rgba(183,148,246,.1)', border: 'rgba(183,148,246,.3)', text: '#b794f4' },
}
const difficultyColors = {
  Easy: '#34d399',
  Medium: '#fbbf24',
  Hard: '#f87171',
}

export default function InterviewStep({ questions, resumeText, onComplete, onBack }) {
  const [current, setCurrent] = useState(0)
  const [answer, setAnswer] = useState('')
  const [evaluating, setEvaluating] = useState(false)
  const [evaluation, setEvaluation] = useState(null)
  const [results, setResults] = useState([])
  const [error, setError] = useState('')

  const q = questions[current]
  const isLast = current === questions.length - 1
  const catStyle = categoryColors[q.category] || categoryColors.Technical

  const handleEvaluate = async () => {
    if (!answer.trim()) return
    setEvaluating(true)
    setError('')
    try {
      const res = await evaluateAnswer(q.question, answer, resumeText)
      setEvaluation(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Evaluation failed. Try again.')
    } finally {
      setEvaluating(false)
    }
  }

  const handleNext = () => {
    const newResults = [...results, { question: q, answer, evaluation }]
    if (isLast) {
      onComplete(newResults)
    } else {
      setResults(newResults)
      setCurrent(c => c + 1)
      setAnswer('')
      setEvaluation(null)
      setError('')
    }
  }

  const scoreColor = (score) => {
    if (score >= 8) return 'var(--green)'
    if (score >= 5) return 'var(--yellow)'
    return 'var(--red)'
  }

  return (
    <div className="interview-step">
      {/* Progress bar */}
      <div className="progress-bar-container">
        <div className="progress-meta">
          <span>Question {current + 1} of {questions.length}</span>
          <span>{Math.round(((current) / questions.length) * 100)}% complete</span>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${(current / questions.length) * 100}%` }}
          />
        </div>
        <div className="q-dots">
          {questions.map((_, i) => (
            <div
              key={i}
              className={`q-dot ${i < current ? 'done' : i === current ? 'active' : ''}`}
            />
          ))}
        </div>
      </div>

      {/* Question card */}
      <div className="question-card">
        <div className="q-meta">
          <span className="q-category" style={{ background: catStyle.bg, border: `1px solid ${catStyle.border}`, color: catStyle.text }}>
            {q.category}
          </span>
          <span className="q-difficulty" style={{ color: difficultyColors[q.difficulty] || '#fbbf24' }}>
            {q.difficulty}
          </span>
        </div>
        <div className="q-number">Q{current + 1}</div>
        <p className="q-text">{q.question}</p>
      </div>

      {/* Answer area */}
      {!evaluation && (
        <div className="answer-area">
          <label className="answer-label">Your answer</label>
          <textarea
            className="answer-textarea"
            value={answer}
            onChange={e => setAnswer(e.target.value)}
            placeholder="Type your answer here. Be specific — mention your actual experiences, projects, and results…"
            rows={6}
            disabled={evaluating}
          />
          <div className="answer-footer">
            <span className="char-count">{answer.length} chars</span>
            {error && <span className="inline-error">{error}</span>}
            <button
              className="btn-evaluate"
              onClick={handleEvaluate}
              disabled={!answer.trim() || evaluating}
            >
              {evaluating ? (
                <span className="loading-row"><span className="spinner" /> Evaluating…</span>
              ) : (
                'Evaluate Answer →'
              )}
            </button>
          </div>
        </div>
      )}

      {/* Evaluation result */}
      {evaluation && (
        <div className="eval-card">
          <div className="score-row">
            <div className="score-circle" style={{ '--score-color': scoreColor(evaluation.score) }}>
              <span className="score-num">{evaluation.score}</span>
              <span className="score-denom">/10</span>
            </div>
            <div>
              <div className="grade-label" style={{ color: scoreColor(evaluation.score) }}>
                {evaluation.grade}
              </div>
              <div className="score-sub">{evaluation.detailed_feedback}</div>
            </div>
          </div>

          <div className="feedback-grid">
            {evaluation.strengths?.length > 0 && (
              <div className="feedback-col strengths">
                <div className="feedback-col-title">✓ Strengths</div>
                <ul>
                  {evaluation.strengths.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
            )}
            {evaluation.improvements?.length > 0 && (
              <div className="feedback-col improvements">
                <div className="feedback-col-title">↑ Improvements</div>
                <ul>
                  {evaluation.improvements.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
            )}
          </div>

          {evaluation.ideal_answer_points?.length > 0 && (
            <div className="ideal-section">
              <div className="feedback-col-title">💡 Key points for ideal answer</div>
              <ul className="ideal-list">
                {evaluation.ideal_answer_points.map((p, i) => <li key={i}>{p}</li>)}
              </ul>
            </div>
          )}

          <button className="btn-next" onClick={handleNext}>
            {isLast ? 'View Full Results →' : `Next Question (${current + 2}/${questions.length}) →`}
          </button>
        </div>
      )}

      <style>{`
        .interview-step { max-width: 680px; margin: 0 auto; }

        .progress-bar-container { margin-bottom: 28px; }
        .progress-meta {
          display: flex; justify-content: space-between;
          font-size: 12px; color: var(--text-muted); margin-bottom: 8px;
        }
        .progress-track {
          height: 4px; background: var(--surface-2); border-radius: 2px; overflow: hidden;
          margin-bottom: 10px;
        }
        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--accent), var(--accent-2));
          border-radius: 2px; transition: width .4s ease;
        }
        .q-dots { display: flex; gap: 6px; }
        .q-dot {
          width: 8px; height: 8px; border-radius: 50%;
          background: var(--border); transition: all .2s;
        }
        .q-dot.done { background: var(--accent); }
        .q-dot.active { background: var(--accent-2); transform: scale(1.3); }

        .question-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          padding: 28px;
          margin-bottom: 20px;
        }
        .q-meta { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; }
        .q-category {
          font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase;
          padding: 3px 10px; border-radius: 20px;
        }
        .q-difficulty { font-size: 12px; font-weight: 600; }
        .q-number { font-size: 11px; color: var(--text-muted); margin-bottom: 10px; font-weight: 600; letter-spacing: .05em; }
        .q-text { font-size: 18px; color: var(--text-heading); line-height: 1.5; font-weight: 500; }

        .answer-area { margin-bottom: 20px; }
        .answer-label { display: block; font-size: 13px; color: var(--text-muted); font-weight: 500; margin-bottom: 8px; }
        .answer-textarea {
          width: 100%; padding: 14px;
          background: var(--surface); border: 1px solid var(--border);
          border-radius: var(--radius); color: var(--text-heading);
          font-size: 14px; line-height: 1.6;
          font-family: inherit; resize: vertical; min-height: 140px;
          transition: border .2s;
        }
        .answer-textarea:focus { outline: none; border-color: var(--accent); }
        .answer-textarea:disabled { opacity: .6; }
        .answer-textarea::placeholder { color: var(--text-muted); }

        .answer-footer {
          display: flex; align-items: center; gap: 12px;
          margin-top: 10px;
        }
        .char-count { font-size: 12px; color: var(--text-muted); flex: 1; }
        .inline-error { font-size: 12px; color: var(--red); flex: 1; text-align: center; }

        .btn-evaluate {
          padding: 10px 22px;
          background: var(--accent); color: #fff;
          border: none; border-radius: var(--radius-sm);
          font-size: 14px; font-weight: 600; cursor: pointer;
          transition: all .2s; font-family: inherit;
          white-space: nowrap;
        }
        .btn-evaluate:hover:not(:disabled) { background: #5a52d5; }
        .btn-evaluate:disabled { opacity: .45; cursor: not-allowed; }

        .eval-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          padding: 28px;
        }
        .score-row { display: flex; gap: 20px; align-items: flex-start; margin-bottom: 24px; }
        .score-circle {
          flex-shrink: 0;
          width: 72px; height: 72px;
          border-radius: 50%;
          border: 3px solid var(--score-color);
          display: flex; align-items: center; justify-content: center;
          flex-direction: column;
          background: rgba(255,255,255,.03);
        }
        .score-num { font-size: 22px; font-weight: 800; color: var(--score-color); line-height: 1; }
        .score-denom { font-size: 11px; color: var(--text-muted); }
        .grade-label { font-size: 18px; font-weight: 700; margin-bottom: 6px; }
        .score-sub { font-size: 13px; color: var(--text-muted); line-height: 1.5; }

        .feedback-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; }
        .feedback-col {
          border-radius: var(--radius-sm);
          padding: 16px;
          font-size: 13px;
        }
        .strengths { background: var(--green-bg); border: 1px solid rgba(52,211,153,.2); }
        .improvements { background: var(--yellow-bg); border: 1px solid rgba(251,191,36,.2); }
        .feedback-col-title { font-weight: 600; color: var(--text-heading); margin-bottom: 10px; font-size: 12px; text-transform: uppercase; letter-spacing: .05em; }
        .feedback-col ul { list-style: none; display: flex; flex-direction: column; gap: 6px; }
        .feedback-col li { color: var(--text); padding-left: 12px; position: relative; line-height: 1.4; }
        .feedback-col li::before { content: '•'; position: absolute; left: 0; color: var(--text-muted); }

        .ideal-section {
          background: var(--surface-2);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          padding: 16px;
          margin-bottom: 24px;
        }
        .ideal-list { list-style: none; display: flex; flex-direction: column; gap: 8px; margin-top: 10px; }
        .ideal-list li {
          font-size: 13px; color: var(--text);
          padding-left: 18px; position: relative; line-height: 1.4;
        }
        .ideal-list li::before {
          content: '→'; position: absolute; left: 0;
          color: var(--accent-2);
        }

        .btn-next {
          width: 100%; padding: 14px;
          background: linear-gradient(135deg, var(--accent), var(--accent-2));
          color: #fff; border: none; border-radius: var(--radius);
          font-size: 15px; font-weight: 600; cursor: pointer;
          transition: all .2s; font-family: inherit;
        }
        .btn-next:hover { opacity: .9; transform: translateY(-1px); }

        .loading-row { display: flex; align-items: center; gap: 8px; justify-content: center; }
        .spinner {
          width: 14px; height: 14px;
          border: 2px solid rgba(255,255,255,.3); border-top-color: #fff;
          border-radius: 50%; animation: spin .7s linear infinite; display: inline-block;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        @media (max-width: 560px) {
          .feedback-grid { grid-template-columns: 1fr; }
          .score-row { flex-direction: column; align-items: center; text-align: center; }
        }
      `}</style>
    </div>
  )
}
