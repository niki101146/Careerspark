import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import api, { errText } from '../api';
import { Icon } from '../components/icons.jsx';
import { Empty, PageHead, fmtDate } from '../components/ui.jsx';

const LETTERS = ['a', 'b', 'c', 'd'];

// First line is the question; any following lines are a code snippet
const QText = ({ text, cls }) => {
  const [head, ...code] = text.split('\n');
  return (
    <>
      {cls ? <h2 className={cls}>{head}</h2> : <span>{head}</span>}
      {code.length > 0 && <pre className="code">{code.join('\n')}</pre>}
    </>
  );
};

export default function Aptitude() {
  const [tests, setTests] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [cat, setCat] = useState('All');
  const [active, setActive] = useState(null);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [left, setLeft] = useState(0);
  const [err, setErr] = useState('');
  const sending = useRef(false);
  const answersRef = useRef({});
  answersRef.current = answers;

  const load = useCallback(() => {
    api.get('/tests/').then((r) => setTests(r.data)).catch((e) => { setErr(errText(e)); setTests([]); });
    api.get('/tests/attempts/').then((r) => setAttempts(r.data)).catch(() => {});
  }, []);
  useEffect(load, [load]);

  const start = async (id) => {
    const { data } = await api.get(`/tests/${id}/`);
    sending.current = false;
    setActive(data); setIdx(0); setAnswers({}); setResult(null); setLeft(data.duration_minutes * 60);
    window.scrollTo(0, 0);
  };

  const submit = useCallback(async () => {
    if (sending.current || !active) return;
    sending.current = true;
    try {
      const { data } = await api.post(`/tests/${active.id}/submit/`, { answers: answersRef.current });
      setResult(data); load();
      window.scrollTo(0, 0);
    } catch (e) { setErr(errText(e)); sending.current = false; }
  }, [active, load]);

  useEffect(() => {
    if (!active || result) return undefined;
    if (left <= 0) { submit(); return undefined; }
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [active, result, left, submit]);

  const cats = useMemo(() => ['All', ...new Set((tests || []).map((t) => t.category))], [tests]);
  const shown = (tests || []).filter((t) => cat === 'All' || t.category === cat);
  const taken = new Set(attempts.map((a) => a.test_title)).size;
  const avg = attempts.length ? Math.round(attempts.reduce((s, a) => s + (a.score / a.total) * 100, 0) / attempts.length) : null;

  /* ------------------------- result screen ------------------------- */
  if (active && result) {
    const pct = Math.round((result.score / result.total) * 100);
    const color = pct >= 75 ? '#1f9d63' : pct >= 50 ? '#e0a100' : '#d64545';
    const skipped = result.review.filter((r) => !r.chosen).length;
    const wrong = result.total - result.score - skipped;
    const msg = pct >= 75 ? 'Excellent work!' : pct >= 50 ? 'Good effort. A little more practice will help.' : 'Keep practising. Review the answers below.';
    return (
      <>
        <PageHead title={active.title} sub="Test completed" />
        <div className="card result">
          <div className="ring" style={{ background: `conic-gradient(${color} ${pct * 3.6}deg, #ececef 0)` }}><div><b>{pct}%</b></div></div>
          <div>
            <h3 style={{ color }}>{result.score} / {result.total} correct</h3>
            <p className="muted">{msg}</p>
            <div className="chips"><span className="chip ok">{result.score} correct</span><span className="chip bad">{wrong} wrong</span><span className="chip">{skipped} skipped</span></div>
          </div>
        </div>
        <h3 className="sec-title">Review your answers</h3>
        {active.questions.map((q, n) => {
          const rv = result.review.find((x) => x.id === q.id);
          return (
            <div className="card q" key={q.id}>
              <div className="qrev"><b>{n + 1}.</b> <QText text={q.text} /></div>
              {LETTERS.map((o) => (
                <div key={o} className={'opt' + (rv.correct === o ? ' right' : rv.chosen === o ? ' wrong' : '')}>
                  <span className="letter">{o.toUpperCase()}</span>{q[`option_${o}`]}
                  {rv.correct === o && <em>Correct answer</em>}
                  {rv.chosen === o && rv.correct !== o && <em>Your answer</em>}
                </div>
              ))}
              {!rv.chosen && <small className="muted">You skipped this question.</small>}
            </div>
          );
        })}
        <div className="btn-row">
          <button className="btn" onClick={() => setActive(null)}>Back to tests</button>
          <button className="btn primary" onClick={() => start(active.id)}>Retake test</button>
        </div>
      </>
    );
  }

  /* ------------------------- test screen ------------------------- */
  if (active) {
    const q = active.questions[idx];
    const total = active.questions.length;
    const answered = Object.keys(answers).length;
    const mm = String(Math.floor(left / 60)).padStart(2, '0'), ss = String(left % 60).padStart(2, '0');
    const low = left <= 60;
    return (
      <div className="runner">
        <div className="t-bar">
          <button className="icon-btn" aria-label="Exit test" onClick={() => { if (window.confirm('Exit this test? Your answers will not be saved.')) setActive(null); }}><Icon name="back" /></button>
          <div className="t-title"><b>{active.title}</b><small>{answered} of {total} answered</small></div>
          <span className={'timer' + (low ? ' low' : '')}><Icon name="clock" size={16} /> {mm}:{ss}</span>
        </div>
        <div className="track slim"><div className="fill" style={{ width: `${((idx + 1) / total) * 100}%` }} /></div>
        {err && <div className="alert">{err}</div>}

        <div className="card q-card">
          <small className="muted">Question {idx + 1} of {total}</small>
          <QText text={q.text} cls="q-text" />
          {LETTERS.map((o) => (
            <button key={o} type="button" className={'choice' + (answers[q.id] === o ? ' on' : '')}
              onClick={() => setAnswers({ ...answers, [q.id]: o })}>
              <span className="letter">{o.toUpperCase()}</span><span>{q[`option_${o}`]}</span>
            </button>
          ))}
          {answers[q.id] && <button type="button" className="link-btn clear" onClick={() => { const a = { ...answers }; delete a[q.id]; setAnswers(a); }}>Clear answer</button>}
        </div>

        <div className="palette" aria-label="Question navigator">
          {active.questions.map((x, n) => (
            <button key={x.id} type="button" aria-label={`Go to question ${n + 1}`}
              className={(n === idx ? 'cur ' : '') + (answers[x.id] ? 'ans' : '')} onClick={() => setIdx(n)}>{n + 1}</button>
          ))}
        </div>

        <div className="runner-nav">
          <button className="btn" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>Previous</button>
          {idx < total - 1
            ? <button className="btn primary" onClick={() => setIdx(idx + 1)}>Next</button>
            : <button className="btn primary" onClick={() => { if (answered === total || window.confirm(`${total - answered} question(s) unanswered. Submit anyway?`)) submit(); }}>Submit test</button>}
        </div>
      </div>
    );
  }

  /* ------------------------- list screen ------------------------- */
  return (
    <>
      <PageHead title="Aptitude tests" sub="Timed practice for the quantitative, reasoning, verbal and technical rounds many companies use." />
      {err && <div className="alert">{err}</div>}

      <div className="stat-tiles">
        <div className="tile"><strong>{tests ? tests.length : '–'}</strong><span>Tests available</span></div>
        <div className="tile"><strong>{taken}</strong><span>Tests taken</span></div>
        <div className="tile"><strong>{avg === null ? '–' : `${avg}%`}</strong><span>Average score</span></div>
      </div>

      <div className="chip-scroll" role="tablist" aria-label="Test category">
        {cats.map((c) => <button key={c} role="tab" aria-selected={cat === c} className={'chip-btn' + (cat === c ? ' on' : '')} onClick={() => setCat(c)}>{c}</button>)}
      </div>

      {tests === null && <p className="muted">Loading tests…</p>}
      {tests && shown.length === 0 && <Empty title="No tests yet">Check back soon.</Empty>}
      <div className="test-grid">
        {shown.map((t) => (
          <div className="card test-card" key={t.id}>
            <div className="row-between">
              <span className="cat-tag">{t.category}</span>
              <span className={'diff d-' + t.difficulty.toLowerCase()}>{t.difficulty}</span>
            </div>
            <h3>{t.title}</h3>
            <p className="muted">{t.question_count} questions · {t.duration_minutes} min{t.best_score ? ` · best ${t.best_score}` : ''}</p>
            <button className="btn primary" onClick={() => start(t.id)}>{t.best_score ? 'Practise again' : 'Start test'}</button>
          </div>
        ))}
      </div>

      {attempts.length > 0 && (
        <div className="card">
          <h3>Recent attempts</h3>
          <table className="rt">
            <thead><tr><th>Test</th><th>Score</th><th>Date</th></tr></thead>
            <tbody>{attempts.map((a) => (
              <tr key={a.id}>
                <td data-label="Test"><b>{a.test_title}</b></td>
                <td data-label="Score">{a.score}/{a.total} ({Math.round((a.score / a.total) * 100)}%)</td>
                <td data-label="Date">{fmtDate(a.created_at)}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </>
  );
}
