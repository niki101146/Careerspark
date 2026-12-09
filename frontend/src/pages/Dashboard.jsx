import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../auth.jsx';
import { Icon } from '../components/icons.jsx';
import { Badge, DateBlock, Empty, fmtDate, fmtTime, greeting, profileStrength } from '../components/ui.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const isCompany = user.role === 'company';
  const [d, setD] = useState(null);
  const [tests, setTests] = useState(0);

  useEffect(() => {
    api.get('/dashboard/').then((r) => setD(r.data));
    if (!isCompany) api.get('/tests/attempts/').then((r) => setTests(r.data.length)).catch(() => {});
  }, [isCompany]);

  if (!d) return <p className="muted">Loading dashboard…</p>;

  const name = user.company_name || user.first_name || user.username;
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => {
    const label = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1).toLocaleString('en-US', { month: 'short' });
    const f = d.trend.find((t) => t.month === label);
    return { month: label, count: f ? f.count : 0 };
  });
  const max = Math.max(1, ...months.map((t) => t.count));
  const fTotal = Math.max(1, Object.values(d.funnel).reduce((a, b) => a + b, 0));
  const strength = profileStrength(user);
  const next = d.interviews[0];

  const actions = isCompany
    ? [['/post-job', 'plus', 'Post a job'], ['/applications', 'users', 'Applicants'], ['/interviews', 'calendar', 'Interviews'], ['/profile', 'user', 'Company profile']]
    : [['/resume', 'resume', 'Build resume'], ['/aptitude', 'test', 'Take a test'], ['/jobs', 'briefcase', 'Find jobs'], ['/saved', 'star', 'Saved jobs']];

  const steps = isCompany ? [] : [
    ['Complete your profile', strength >= 80, '/profile'],
    ['Upload your resume', !!user.resume_url, '/profile'],
    ['Take an aptitude test', tests > 0, '/aptitude'],
    ['Apply to your first job', (d.cards[1]?.value || 0) > 0, '/jobs'],
  ];
  const doneSteps = steps.filter((s) => s[1]).length;

  return (
    <>
      <section className="hero">
        <div>
          <small>{greeting()}</small>
          <h1>{name}</h1>
          <p>
            {isCompany
              ? (d.funnel.applied > 0 ? `${d.funnel.applied} applicant${d.funnel.applied > 1 ? 's' : ''} waiting for your review.` : 'No new applicants right now.')
              : next ? `Next interview: ${next.company_name}, ${fmtDate(next.scheduled_at)} at ${fmtTime(next.scheduled_at)}.` : 'New roles are added every week. Keep applying.'}
          </p>
        </div>
        <Link className="btn light" to={isCompany ? '/post-job' : '/jobs'}>{isCompany ? 'Post a job' : 'Find jobs'} <Icon name="arrow" size={18} /></Link>
      </section>

      <div className="stat-tiles">
        {d.cards.map((c) => (
          <div className="tile" key={c.label}>
            <strong>{c.value}</strong>
            <span>{c.label}</span>
          </div>
        ))}
      </div>

      <div className={'dash-top' + (isCompany ? ' single' : '')}>
        <div className="card">
          <h3>Quick actions</h3>
          <div className="actions">
            {actions.map(([to, ic, label]) => (
              <Link key={label} to={to} className="action"><span><Icon name={ic} /></span>{label}</Link>
            ))}
          </div>
        </div>
      {!isCompany && (
        <div className="card next-steps">
          <div className="row-between">
            <h3>Your next steps</h3>
            <span className="muted">{doneSteps} of {steps.length} done</span>
          </div>
          <div className="track"><div className="fill" style={{ width: `${(doneSteps / steps.length) * 100}%` }} /></div>
          <ul className="checks">
            {steps.map(([label, done, to]) => (
              <li key={label} className={done ? 'done' : ''}>
                <span className="tick">{done && <Icon name="check" size={14} />}</span>
                <span>{label}</span>
                {!done && <Link to={to}>Start</Link>}
              </li>
            ))}
          </ul>
          <small className="muted">Profile strength: {strength}%</small>
        </div>
      )}
      </div>

      <div className="dash-grid">
        <div className="card">
          <h3>Applications per month</h3>
          {d.trend.length === 0 ? <Empty>No applications in the last 6 months.</Empty> : (
            <div className="bars">
              {months.map((t) => (
                <div className="bar-col" key={t.month}>
                  <span className="bar-val">{t.count}</span>
                  <div className="bar" style={{ height: `${(t.count / max) * 100}%` }} />
                  <span className="bar-lbl">{t.month}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3>{isCompany ? 'Hiring funnel' : 'Application status'}</h3>
          {Object.entries(d.funnel).map(([k, v]) => (
            <div className="funnel-row" key={k}>
              <span>{k}</span>
              <div className="track"><div className={`fill f-${k}`} style={{ width: `${(v / fTotal) * 100}%` }} /></div>
              <b>{v}</b>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="row-between"><h3>Upcoming interviews</h3><Link className="link-btn" to="/interviews">View all</Link></div>
          {d.interviews.length === 0 ? <Empty>Nothing scheduled yet.</Empty> : d.interviews.map((i) => (
            <div className="iv-row" key={i.id}>
              <DateBlock iso={i.scheduled_at} />
              <div>
                <strong>{isCompany ? i.candidate || 'Candidate' : i.company_name}</strong>
                <span>{i.job_title}</span>
                <small>{fmtTime(i.scheduled_at)} · {i.mode}</small>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="row-between"><h3>{isCompany ? 'Recent applicants' : 'Recent applications'}</h3><Link className="link-btn" to="/applications">View all</Link></div>
        {d.recent.length === 0 ? <Empty>No applications yet.</Empty> : (
          <table className="rt">
            <thead><tr><th>{isCompany ? 'Candidate' : 'Company'}</th><th>Position</th><th>Applied</th><th>Status</th></tr></thead>
            <tbody>
              {d.recent.map((a) => (
                <tr key={a.id}>
                  <td data-label={isCompany ? 'Candidate' : 'Company'}><b>{isCompany ? a.applicant_name : a.company_name}</b></td>
                  <td data-label="Position">{a.job_title}</td>
                  <td data-label="Applied">{fmtDate(a.created_at)}</td>
                  <td data-label="Status"><Badge status={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
