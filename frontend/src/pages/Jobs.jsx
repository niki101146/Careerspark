import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errText } from '../api';
import { useAuth } from '../auth.jsx';
import { Icon } from '../components/icons.jsx';
import { Empty, PageHead, timeAgo } from '../components/ui.jsx';

export default function Jobs({ initialTab }) {
  const { user } = useAuth();
  const isSeeker = user.role === 'seeker';
  const savedKey = `cs_saved_${user.id}`;
  const [tab, setTab] = useState(initialTab || (isSeeker ? 'recommended' : 'mine'));
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState({ search: '', type: '' });
  const [saved, setSaved] = useState(() => { try { return JSON.parse(localStorage.getItem(savedKey) || '[]'); } catch { return []; } });
  const [open, setOpen] = useState({});
  const [applying, setApplying] = useState(null);
  const [cover, setCover] = useState('');
  const [file, setFile] = useState(null);
  const [useSaved, setUseSaved] = useState(true);
  const [applyErr, setApplyErr] = useState('');
  const [msg, setMsg] = useState('');

  const mine = new Set((user.skills || '').toLowerCase().split(',').map((s) => s.trim()).filter(Boolean));

  const load = useCallback(() => {
    setLoading(true);
    const url = tab === 'recommended' ? '/jobs/recommended/' : tab === 'mine' ? '/jobs/mine/' : '/jobs/';
    api.get(url, { params: tab === 'all' ? q : {} })
      .then((r) => setJobs(tab === 'saved' ? r.data.filter((j) => saved.includes(j.id)) : r.data))
      .catch((e) => setMsg(errText(e)))
      .finally(() => setLoading(false));
  }, [tab, q, saved]);
  useEffect(() => { load(); }, [load]);

  const toggleSave = (id) => {
    const next = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id];
    setSaved(next);
    localStorage.setItem(savedKey, JSON.stringify(next));
    window.dispatchEvent(new Event('cs-saved'));
  };

  const openApply = (j) => { setApplying(j); setCover(''); setFile(null); setApplyErr(''); setUseSaved(!!user.resume_url); };

  const apply = async () => {
    const withSaved = useSaved && user.resume_url;
    if (!withSaved && !file) { setApplyErr('Please upload your resume to apply.'); return; }
    const fd = new FormData();
    fd.append('job', applying.id);
    fd.append('cover_letter', cover);
    if (withSaved) fd.append('use_profile_resume', 'true'); else fd.append('resume_file', file);
    try {
      await api.post('/applications/', fd);
      setMsg(`Application sent to ${applying.company_name}.`);
      setApplying(null); load();
    } catch (e) { setApplyErr(errText(e)); }
  };

  const toggleListing = async (j) => { await api.patch(`/jobs/${j.id}/`, { is_active: !j.is_active }); load(); };

  const tabs = isSeeker
    ? [['recommended', 'For you'], ['all', 'All openings'], ['saved', `Saved${saved.length ? ` (${saved.length})` : ''}`]]
    : [];

  return (
    <>
      <PageHead title={isSeeker ? (tab === 'saved' ? 'Saved jobs' : 'Find jobs & internships') : 'Your listings'}
        sub={isSeeker ? (tab === 'saved' ? 'Jobs you starred. Apply when you are ready.' : 'Roles are ranked by how well they match your skills and resume.') : 'Open and closed positions.'} />

      {isSeeker && (
        <div className="chip-scroll" role="tablist">
          {tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={'chip-btn' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}>{l}</button>)}
        </div>
      )}

      {tab === 'all' && (
        <div className="filters">
          <input type="search" placeholder="Search title, skill or company" value={q.search} onChange={(e) => setQ({ ...q, search: e.target.value })} />
          <select value={q.type} onChange={(e) => setQ({ ...q, type: e.target.value })}>
            <option value="">Jobs & internships</option><option value="job">Jobs</option><option value="internship">Internships</option>
          </select>
        </div>
      )}

      {msg && <div className="alert info" onClick={() => setMsg('')}>{msg}</div>}
      {isSeeker && tab === 'recommended' && jobs.length > 0 && jobs.every((j) => !j.match) && (
        <div className="hint">Add your skills in your <Link to="/profile">profile</Link> or <Link to="/resume">resume</Link> to see how well each job matches you.</div>
      )}
      {loading && <p className="muted">Loading…</p>}
      {!loading && jobs.length === 0 && (
        <Empty title={tab === 'saved' ? 'No saved jobs yet' : 'No positions found'}>
          {tab === 'saved' ? 'Tap the star on a job to save it for later.' : 'Try another search or check back soon.'}
        </Empty>
      )}

      <div className="job-grid">
        {jobs.map((j) => {
          const skills = j.skills.split(',').map((s) => s.trim()).filter(Boolean);
          const long = j.description.length > 100;
          return (
            <article className="card job" key={j.id}>
              <div className="job-head">
                <div className="logo">{j.company_name[0]}</div>
                <div className="job-id">
                  <h3>{j.title}</h3>
                  <p className="muted">{j.company_name} · {timeAgo(j.created_at)}</p>
                </div>
                {isSeeker && (
                  <button className={'star' + (saved.includes(j.id) ? ' on' : '')} aria-pressed={saved.includes(j.id)}
                    aria-label={saved.includes(j.id) ? 'Remove from saved' : 'Save job'} onClick={() => toggleSave(j.id)}>
                    <Icon name="star" size={20} />
                  </button>
                )}
              </div>

              <div className="meta">
                <span className={`pill ${j.job_type}`}>{j.job_type}</span>
                <span><Icon name="pin" size={14} /> {j.location || 'Flexible'}</span>
                <span>{j.salary || 'Not disclosed'}</span>
              </div>

              <p className={'desc' + (open[j.id] ? ' open' : '')}>{j.description}</p>
              {long && <button className="link-btn read" onClick={() => setOpen({ ...open, [j.id]: !open[j.id] })}>{open[j.id] ? 'Show less' : 'Read more'}</button>}

              <div className="tags">
                {skills.map((s) => <span key={s} className={mine.has(s.toLowerCase()) ? 'have' : ''}>{mine.has(s.toLowerCase()) && <Icon name="check" size={12} />}{s}</span>)}
              </div>

              <div className="job-foot">
                {j.match > 0 && <span className={'match' + (j.match >= 60 ? ' hi' : '')}>{j.match}% match</span>}
                {isSeeker ? (
                  j.has_applied
                    ? <span className="applied-tag"><Icon name="check" size={14} /> Applied</span>
                    : <button className="btn primary" onClick={() => openApply(j)}>Apply now</button>
                ) : (
                  <button className="btn" onClick={() => toggleListing(j)}>{j.is_active ? 'Close listing' : 'Reopen listing'}</button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {applying && (
        <div className="modal-bg" onClick={() => setApplying(null)}>
          <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <h3>Apply to {applying.title}</h3>
            <p className="muted">{applying.company_name} will receive your resume and profile details.</p>

            <div className="resume-pick">
              <b>Your resume <span className="req">*</span></b>
              {user.resume_url && (
                <label className="opt-row">
                  <input type="radio" checked={useSaved} onChange={() => setUseSaved(true)} />
                  <span>Use my saved resume: <a href={user.resume_url} target="_blank" rel="noreferrer">{user.resume_name}</a></span>
                </label>
              )}
              {user.resume_url && (
                <label className="opt-row">
                  <input type="radio" checked={!useSaved} onChange={() => setUseSaved(false)} />
                  <span>Upload a different resume</span>
                </label>
              )}
              {(!user.resume_url || !useSaved) && <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setFile(e.target.files?.[0] || null)} />}
              <small className="muted">PDF, DOC or DOCX, up to 5 MB.</small>
            </div>

            <textarea rows={4} placeholder="Why are you a good fit? (optional)" value={cover} onChange={(e) => setCover(e.target.value)} />
            {applyErr && <div className="alert">{applyErr}</div>}
            <div className="row-end">
              <button className="btn" onClick={() => setApplying(null)}>Cancel</button>
              <button className="btn primary" onClick={apply}>Send application</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
