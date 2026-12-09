import { useEffect, useMemo, useState } from 'react';
import api, { errText } from '../api';
import { useAuth } from '../auth.jsx';
import { Icon } from '../components/icons.jsx';
import { Badge, Empty, PageHead, fmt, fmtDate, timeAgo } from '../components/ui.jsx';

const STATUSES = ['applied', 'reviewing', 'shortlisted', 'rejected', 'hired'];
const STAGES = ['applied', 'reviewing', 'shortlisted', 'hired'];

const Stepper = ({ status }) => {
  if (status === 'rejected') return <div className="stepper"><span className="rej">Not selected this time. Keep going!</span></div>;
  const at = STAGES.indexOf(status);
  return (
    <ol className="stepper" aria-label={`Status: ${status}`}>
      {STAGES.map((s, i) => <li key={s} className={i < at ? 'done' : i === at ? 'now' : ''}><i /><span>{s}</span></li>)}
    </ol>
  );
};

export default function Applications() {
  const { user } = useAuth();
  const isCompany = user.role === 'company';
  const [apps, setApps] = useState(null);
  const [filter, setFilter] = useState('all');
  const [sched, setSched] = useState(null);
  const [form, setForm] = useState({ scheduled_at: '', mode: 'online', link: '', notes: '' });
  const [err, setErr] = useState('');

  const load = () => api.get('/applications/').then((r) => setApps(r.data)).catch((e) => { setErr(errText(e)); setApps([]); });
  useEffect(() => { load(); }, []);

  const counts = useMemo(() => {
    const c = { all: (apps || []).length };
    STATUSES.forEach((s) => { c[s] = (apps || []).filter((a) => a.status === s).length; });
    return c;
  }, [apps]);
  const shown = (apps || []).filter((a) => filter === 'all' || a.status === filter);

  const setStatus = async (id, status) => { await api.patch(`/applications/${id}/`, { status }); load(); };

  const schedule = async (e) => {
    e.preventDefault();
    try {
      await api.post('/interviews/', { ...form, application: sched.id, scheduled_at: new Date(form.scheduled_at).toISOString() });
      setSched(null); setForm({ scheduled_at: '', mode: 'online', link: '', notes: '' }); setErr(''); load();
    } catch (x) { setErr(errText(x)); }
  };

  const resumeLink = (a) => a.resume_url
    ? <a className="link-btn" href={a.resume_url} target="_blank" rel="noreferrer"><Icon name="download" size={14} /> Resume</a>
    : <span className="muted">No resume</span>;

  return (
    <>
      <PageHead title={isCompany ? 'Applicants' : 'My applications'}
        sub={isCompany ? 'Review candidates, update their status and schedule interviews.' : 'Track every application from applied to hired.'} />
      {err && !sched && <div className="alert">{err}</div>}

      <div className="chip-scroll" role="tablist" aria-label="Filter by status">
        {['all', ...STATUSES].map((s) => (
          <button key={s} role="tab" aria-selected={filter === s} className={'chip-btn cap' + (filter === s ? ' on' : '')} onClick={() => setFilter(s)}>
            {s} <em>{counts[s]}</em>
          </button>
        ))}
      </div>

      {apps === null && <p className="muted">Loading…</p>}
      {apps && shown.length === 0 && <Empty title="Nothing here yet">{filter === 'all' ? (isCompany ? 'Applicants appear here when candidates apply to your jobs.' : 'Apply to a job and it will show up here.') : `No ${filter} applications.`}</Empty>}

      {!isCompany && (
        <div className="app-list">
          {shown.map((a) => (
            <article className="card app-card" key={a.id}>
              <div className="job-head">
                <div className="logo">{a.company_name[0]}</div>
                <div className="job-id"><h3>{a.job_title}</h3><p className="muted">{a.company_name} · applied {timeAgo(a.created_at)}</p></div>
                <Badge status={a.status} />
              </div>
              <Stepper status={a.status} />
              <div className="app-foot">
                {resumeLink(a)}
                {a.interviews.length > 0 && <span className="iv-tag"><Icon name="calendar" size={14} /> Interview {fmt(a.interviews[0].scheduled_at)}</span>}
              </div>
            </article>
          ))}
        </div>
      )}

      {isCompany && shown.length > 0 && (
        <div className="card">
          <table className="rt">
            <thead><tr><th>Candidate</th><th>Position</th><th>Skills</th><th>Applied</th><th>Resume</th><th>Status</th><th>Interview</th></tr></thead>
            <tbody>
              {shown.map((a) => (
                <tr key={a.id}>
                  <td data-label="Candidate">
                    <b>{a.applicant_name}</b><br /><small className="muted">{a.applicant_email}</small>
                    {a.applicant_headline && <><br /><small>{a.applicant_headline}</small></>}
                    {a.applicant_location && <><br /><small className="muted">{a.applicant_location}</small></>}
                  </td>
                  <td data-label="Position">{a.job_title}</td>
                  <td data-label="Skills" className="muted">{a.applicant_skills || '—'}</td>
                  <td data-label="Applied">{fmtDate(a.created_at)}</td>
                  <td data-label="Resume">{resumeLink(a)}</td>
                  <td data-label="Status">
                    <select value={a.status} onChange={(e) => setStatus(a.id, e.target.value)}>
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td data-label="Interview">
                    {a.interviews.map((i) => <div key={i.id} className="small">{fmt(i.scheduled_at)}</div>)}
                    <button className="link-btn" onClick={() => { setErr(''); setSched(a); }}>Schedule</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {sched && (
        <div className="modal-bg" onClick={() => setSched(null)}>
          <form className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()} onSubmit={schedule}>
            <h3>Interview with {sched.applicant_name}</h3>
            <p className="muted">For {sched.job_title}. The candidate will see this in their schedule.</p>
            <label>Date & time<input type="datetime-local" required value={form.scheduled_at} onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })} /></label>
            <label>Mode
              <select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })}>
                <option value="online">Online</option><option value="onsite">On-site</option>
              </select>
            </label>
            <label>Meeting link or address<input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} /></label>
            <label>Notes<input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
            {err && <div className="alert">{err}</div>}
            <div className="row-end">
              <button type="button" className="btn" onClick={() => setSched(null)}>Cancel</button>
              <button className="btn primary">Schedule interview</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
