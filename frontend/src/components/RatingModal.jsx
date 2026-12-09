import { useCallback, useEffect, useState } from 'react';
import api, { errText } from '../api';

export default function RatingModal({ resume, onClose }) {
  const [res, setRes] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [jobId, setJobId] = useState('');
  const [useAi, setUseAi] = useState(false);
  const [busy, setBusy] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => { api.get('/jobs/').then((r) => setJobs(r.data)).catch(() => {}); }, []);

  const run = useCallback(async () => {
    setBusy(true); setErr('');
    try {
      const { data } = await api.post('/resume/rate/', {
        resume: { ...resume, photo: '' }, job_id: jobId || null, use_ai: useAi,
      });
      setRes(data);
    } catch (e) { setErr(errText(e)); }
    setBusy(false);
  }, [resume, jobId, useAi]);

  useEffect(() => { run(); }, [run]);

  const color = res ? (res.score >= 85 ? '#1f9d63' : res.score >= 70 ? '#2f6fed' : res.score >= 50 ? '#e0a100' : '#d64545') : '#ccc';

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal rate-modal" onClick={(e) => e.stopPropagation()}>
        <div className="row-between">
          <h3>Resume rating</h3>
          <button className="link-btn" onClick={onClose}>Close</button>
        </div>
        {err && <div className="alert">{err}</div>}
        {busy && !res && <p className="muted">Analysing your resume…</p>}
        {res && (
          <>
            <div className="rate-top">
              <div className="ring" style={{ background: `conic-gradient(${color} ${res.score * 3.6}deg, #ececef 0)` }}>
                <div><b>{res.score}</b><small>/100</small></div>
              </div>
              <div>
                <h4 style={{ margin: 0, color }}>{res.grade}</h4>
                <p className="muted">Based on the details currently in the form (saved or not).</p>
              </div>
            </div>

            <div className="rate-rows">
              {res.breakdown.map((b) => (
                <div key={b.label}>
                  <div className="row-between"><span>{b.label}</span><b>{b.score}/{b.max}</b></div>
                  <div className="track"><div className="fill" style={{ width: `${(b.score / b.max) * 100}%`, background: color }} /></div>
                </div>
              ))}
            </div>

            {res.improvements.length > 0 && (
              <>
                <h4>Improve next</h4>
                <ul className="tips">{res.improvements.map((t) => <li key={t}>{t}</li>)}</ul>
              </>
            )}

            <h4>Check against a job</h4>
            <select value={jobId} onChange={(e) => setJobId(e.target.value)}>
              <option value="">Choose a job (optional)</option>
              {jobs.map((j) => <option key={j.id} value={j.id}>{j.title} · {j.company_name}</option>)}
            </select>
            {res.job_match && (
              <p className="match-line">
                <b>{res.job_match.percent}% skill match</b> for {res.job_match.title}.
                {res.job_match.missing.length > 0 && <> Missing: {res.job_match.missing.join(', ')}.</>}
              </p>
            )}

            <label className="check">
              <input type="checkbox" checked={useAi} onChange={(e) => setUseAi(e.target.checked)} disabled={!res.ai_enabled} />
              Add written AI feedback {!res.ai_enabled && <small className="muted">(add ANTHROPIC_API_KEY to backend .env to enable)</small>}
            </label>
            {useAi && res.ai_enabled && !busy && !res.ai_feedback && <p className="muted">AI feedback was not available right now.</p>}
            {res.ai_feedback && <pre className="ai-box">{res.ai_feedback}</pre>}
            {busy && <p className="muted">Updating…</p>}
          </>
        )}
      </div>
    </div>
  );
}
