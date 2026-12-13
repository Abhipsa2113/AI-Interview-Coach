export default function ResultsStep({ results, analysis, onRestart }) {
  const scores = results.map(r => r.evaluation?.score || 0).filter(s => s > 0)
  const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length * 10) / 10 : 0
  const maxScore = scores.length ? Math.max(...scores) : 0
  const minScore = scores.length ? Math.min(...scores) : 0

  const gradeInfo = (avg) => {
    if (avg >= 8) return { label: 'Excellent', color: 'var(--green)', bg: 'var(--green-bg)', emoji: '🏆' }
    if (avg >= 6) return { label: 'Good', color: 'var(--yellow)', bg: 'var(--yellow-bg)', emoji: '👍' }
    if (avg >= 4) return { label: 'Average', color: '#f6ad55', bg: 'rgba(246,173,85,.1)', emoji: '📈' }
    return { label: 'Needs Work', color: 'var(--red)', bg: 'var(--red-bg)', emoji: '💪' }
  }

  const info = gradeInfo(avgScore)

  const categoryScores = {}
  results.forEach(r => {
    const cat = r.question?.category || 'General'
    if (!categoryScores[cat]) categoryScores[cat] = []
    if (r.evaluation?.score) categoryScores[cat].push(r.evaluation.score)
  })

  return (
    <div className="results-step">
      <div className="results-hero">
        <div className="results-emoji">{info.emoji}</div>
        <h2>Interview Complete</h2>
        <p>{analysis?.name ? `Well done, ${analysis.name.split(' ')[0]}!` : 'Well done!'} Here's how you performed.</p>
      </div>

      {/* Score summary */}
      <div className="score-summary">
        <div className="big-score" style={{ '--info-color': info.color }}>
          <div className="big-score-num">{avgScore}</div>
          <div className="big-score-label">Average Score</div>
          <div className="grade-pill" style={{ background: info.bg, color: info.color, border: `1px solid ${info.color}33` }}>
            {info.label}
          </div>
        </div>
        <div className="score-stats">
          <div className="stat-item">
            <div className="stat-num">{results.length}</div>
            <div className="stat-label">Questions answered</div>
          </div>
          <div className="stat-item">
            <div className="stat-num" style={{ color: 'var(--green)' }}>{maxScore}</div>
            <div className="stat-label">Best score</div>
          </div>
          <div className="stat-item">
            <div className="stat-num" style={{ color: 'var(--red)' }}>{minScore}</div>
            <div className="stat-label">Lowest score</div>
          </div>
          <div className="stat-item">
            <div className="stat-num">{results.filter(r => (r.evaluation?.score || 0) >= 7).length}</div>
            <div className="stat-label">Strong answers</div>
          </div>
        </div>
      </div>

      {/* Category breakdown */}
      {Object.keys(categoryScores).length > 1 && (
        <div className="category-breakdown">
          <h3>Performance by category</h3>
          <div className="category-bars">
            {Object.entries(categoryScores).map(([cat, scrs]) => {
              const avg = Math.round(scrs.reduce((a, b) => a + b, 0) / scrs.length * 10) / 10
              const pct = (avg / 10) * 100
              const color = avg >= 8 ? 'var(--green)' : avg >= 5 ? 'var(--yellow)' : 'var(--red)'
              return (
                <div key={cat} className="cat-bar-row">
                  <div className="cat-name">{cat}</div>
                  <div className="cat-track">
                    <div className="cat-fill" style={{ width: `${pct}%`, background: color }} />
                  </div>
                  <div className="cat-score" style={{ color }}>{avg}</div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Question breakdown */}
      <div className="q-breakdown">
        <h3>Question by question</h3>
        {results.map((r, i) => {
          const score = r.evaluation?.score || 0
          const scoreColor = score >= 8 ? 'var(--green)' : score >= 5 ? 'var(--yellow)' : 'var(--red)'
          return (
            <details key={i} className="q-result-item">
              <summary className="q-result-summary">
                <div className="q-result-left">
                  <span className="q-num-badge">Q{i + 1}</span>
                  <span className="q-result-text">{r.question?.question}</span>
                </div>
                <div className="q-result-score" style={{ color: scoreColor }}>{score}/10</div>
              </summary>
              <div className="q-result-body">
                <div className="result-section">
                  <div className="result-section-label">Your answer</div>
                  <div className="result-answer">{r.answer}</div>
                </div>
                {r.evaluation?.detailed_feedback && (
                  <div className="result-section">
                    <div className="result-section-label">Feedback</div>
                    <p className="result-feedback">{r.evaluation.detailed_feedback}</p>
                  </div>
                )}
                {r.evaluation?.ideal_answer_points?.length > 0 && (
                  <div className="result-section">
                    <div className="result-section-label">Key points to include</div>
                    <ul className="ideal-pts">
                      {r.evaluation.ideal_answer_points.map((p, j) => <li key={j}>{p}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            </details>
          )
        })}
      </div>

      <div className="results-actions">
        <button className="btn-restart" onClick={onRestart}>
          Start New Interview
        </button>
      </div>

      <style>{`
        .results-step { max-width: 700px; margin: 0 auto; }

        .results-hero { text-align: center; margin-bottom: 36px; }
        .results-emoji { font-size: 48px; margin-bottom: 12px; }
        .results-hero h2 { font-size: 32px; margin-bottom: 8px; }
        .results-hero p { color: var(--text-muted); }

        .score-summary {
          display: flex; gap: 24px; align-items: center;
          background: var(--surface); border: 1px solid var(--border);
          border-radius: var(--radius-lg); padding: 28px;
          margin-bottom: 24px;
        }
        .big-score { text-align: center; min-width: 100px; }
        .big-score-num {
          font-size: 52px; font-weight: 800;
          color: var(--info-color);
          font-family: 'Syne', sans-serif;
          line-height: 1;
        }
        .big-score-label { font-size: 12px; color: var(--text-muted); margin: 4px 0 10px; text-transform: uppercase; letter-spacing: .06em; }
        .grade-pill {
          display: inline-block; padding: 4px 14px;
          border-radius: 20px; font-size: 12px; font-weight: 700;
        }
        .score-stats {
          flex: 1; display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px;
          border-left: 1px solid var(--border); padding-left: 24px;
        }
        .stat-item { }
        .stat-num { font-size: 24px; font-weight: 700; color: var(--text-heading); font-family: 'Syne', sans-serif; }
        .stat-label { font-size: 12px; color: var(--text-muted); margin-top: 2px; }

        .category-breakdown {
          background: var(--surface); border: 1px solid var(--border);
          border-radius: var(--radius-lg); padding: 24px; margin-bottom: 24px;
        }
        .category-breakdown h3 { font-size: 15px; margin-bottom: 18px; }
        .category-bars { display: flex; flex-direction: column; gap: 14px; }
        .cat-bar-row { display: flex; align-items: center; gap: 12px; }
        .cat-name { font-size: 13px; color: var(--text-muted); min-width: 120px; }
        .cat-track { flex: 1; height: 8px; background: var(--surface-2); border-radius: 4px; overflow: hidden; }
        .cat-fill { height: 100%; border-radius: 4px; transition: width .6s ease; }
        .cat-score { font-size: 13px; font-weight: 700; min-width: 24px; text-align: right; }

        .q-breakdown { margin-bottom: 32px; }
        .q-breakdown h3 { font-size: 15px; margin-bottom: 14px; }
        .q-result-item {
          background: var(--surface); border: 1px solid var(--border);
          border-radius: var(--radius); margin-bottom: 8px; overflow: hidden;
        }
        .q-result-summary {
          display: flex; align-items: center; justify-content: space-between;
          padding: 16px 20px; cursor: pointer; list-style: none; gap: 12px;
          transition: background .15s;
        }
        .q-result-summary:hover { background: var(--surface-2); }
        .q-result-summary::-webkit-details-marker { display: none; }
        .q-result-left { display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0; }
        .q-num-badge {
          font-size: 11px; font-weight: 700; color: var(--accent-2);
          background: var(--accent-glow); border: 1px solid var(--accent-border);
          border-radius: 6px; padding: 2px 8px; flex-shrink: 0;
        }
        .q-result-text { font-size: 13px; color: var(--text-heading); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .q-result-score { font-weight: 700; font-size: 14px; flex-shrink: 0; }

        .q-result-body { padding: 0 20px 20px; border-top: 1px solid var(--border); }
        .result-section { margin-top: 16px; }
        .result-section-label { font-size: 11px; text-transform: uppercase; letter-spacing: .07em; color: var(--text-muted); margin-bottom: 8px; font-weight: 600; }
        .result-answer {
          background: var(--surface-2); border-radius: var(--radius-sm);
          padding: 12px; font-size: 13px; color: var(--text); line-height: 1.5;
        }
        .result-feedback { font-size: 13px; color: var(--text-muted); line-height: 1.6; }
        .ideal-pts { list-style: none; display: flex; flex-direction: column; gap: 6px; }
        .ideal-pts li {
          font-size: 13px; color: var(--text);
          padding-left: 18px; position: relative;
        }
        .ideal-pts li::before { content: '→'; position: absolute; left: 0; color: var(--accent-2); }

        .results-actions { display: flex; justify-content: center; }
        .btn-restart {
          padding: 14px 40px;
          background: transparent;
          color: var(--accent-2);
          border: 1px solid var(--accent-border);
          border-radius: var(--radius);
          font-size: 15px; font-weight: 600; cursor: pointer;
          transition: all .2s; font-family: inherit;
        }
        .btn-restart:hover { background: var(--accent-glow); }

        @media (max-width: 560px) {
          .score-summary { flex-direction: column; }
          .score-stats { border-left: none; border-top: 1px solid var(--border); padding-left: 0; padding-top: 20px; }
        }
      `}</style>
    </div>
  )
}
