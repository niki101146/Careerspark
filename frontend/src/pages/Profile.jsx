import { useEffect, useRef, useState } from 'react';
import api, { errText } from '../api';
import { useAuth } from '../auth.jsx';
import { PageHead } from '../components/ui.jsx';

const SEEKER_FIELDS = ['first_name', 'last_name', 'email', 'phone', 'location', 'headline', 'about', 'education',
  'experience_level', 'skills', 'job_preference', 'expected_salary', 'languages', 'linkedin', 'github', 'portfolio'];

export default function Profile() {
  const { user, reload } = useAuth();
  const isCompany = user.role === 'company';
  const [f, setF] = useState(() => Object.fromEntries(SEEKER_FIELDS.map((k) => [k, user[k] || (k === 'job_preference' ? 'any' : '')])));
  const [c, setC] = useState({ name: '', industry: '', size: '', website: '', location: '', description: '' });
  const [msg, setMsg] = useState({ ok: true, text: '' });
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => { if (isCompany) api.get('/auth/company/').then((r) => setC(r.data)); }, [isCompany]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const setCo = (k) => (e) => setC({ ...c, [k]: e.target.value });
  const say = (ok, text) => { setMsg({ ok, text }); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.patch('/auth/me/', f);
      if (isCompany) await api.patch('/auth/company/', c);
      await reload();
      say(true, 'Profile saved.');
    } catch (x) { say(false, errText(x)); }
    setBusy(false);
  };

  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('resume', file);
    try { await api.post('/auth/me/resume/', fd); await reload(); say(true, 'Resume uploaded. You can reuse it when you apply.'); }
    catch (x) { say(false, errText(x)); }
    e.target.value = '';
  };

  const removeResume = async () => {
    try { await api.delete('/auth/me/resume/'); await reload(); say(true, 'Resume removed.'); } catch (x) { say(false, errText(x)); }
  };

  const checks = ['first_name', 'phone', 'location', 'headline', 'about', 'education', 'skills', 'linkedin'];
  const done = checks.filter((k) => (f[k] || '').trim()).length + (user.resume_url ? 1 : 0);
  const pct = Math.round((done / (checks.length + 1)) * 100);

  return (
    <>
      <PageHead title="Profile" sub={isCompany ? 'Your company details are shown to candidates.' : 'A complete profile gets better job recommendations and more attention from companies.'} />
      {msg.text && <div className={'alert' + (msg.ok ? ' info' : '')} onClick={() => setMsg({ ok: true, text: '' })}>{msg.text}</div>}

      {!isCompany && (
        <div className="card complete">
          <div className="row-between"><b>Profile strength</b><b>{pct}%</b></div>
          <div className="track"><div className="fill" style={{ width: `${pct}%` }} /></div>
          <small className="muted">{pct < 100 ? 'Fill in the empty sections below and upload your resume to reach 100%.' : 'Your profile is complete.'}</small>
        </div>
      )}

      <form onSubmit={save}>
        <div className="profile-grid">
        {isCompany && (
          <div className="card form">
            <h3>Company details</h3>
            <label>Company name<input value={c.name} onChange={setCo('name')} required /></label>
            <div className="two">
              <label>Industry<input value={c.industry} onChange={setCo('industry')} placeholder="IT services, Retail…" /></label>
              <label>Company size
                <select value={c.size} onChange={setCo('size')}>
                  <option value="">Select</option><option>1–10</option><option>11–50</option><option>51–200</option><option>201–1000</option><option>1000+</option>
                </select>
              </label>
            </div>
            <div className="two">
              <label>Website<input value={c.website} onChange={setCo('website')} placeholder="https://" /></label>
              <label>Location<input value={c.location} onChange={setCo('location')} /></label>
            </div>
            <label>About the company<textarea rows={4} value={c.description} onChange={setCo('description')} /></label>
          </div>
        )}

        <div className="card form">
          <h3>{isCompany ? 'Contact person' : 'Personal details'}</h3>
          <div className="two">
            <label>First name<input value={f.first_name} onChange={set('first_name')} /></label>
            <label>Last name<input value={f.last_name} onChange={set('last_name')} /></label>
          </div>
          <div className="two">
            <label>Email<input type="email" value={f.email} onChange={set('email')} /></label>
            <label>Phone<input value={f.phone} onChange={set('phone')} /></label>
          </div>
          {!isCompany && (
            <>
              <div className="two">
                <label>Location<input value={f.location} onChange={set('location')} placeholder="City, State" /></label>
                <label>Headline<input value={f.headline} onChange={set('headline')} placeholder="BCA student · Full stack developer" /></label>
              </div>
              <label>About you<textarea rows={4} value={f.about} onChange={set('about')} placeholder="A short introduction: your goals, strengths and what you are looking for" /></label>
            </>
          )}
        </div>

        {!isCompany && (
          <>
            <div className="card form">
              <h3>Education & skills</h3>
              <label>Education<input value={f.education} onChange={set('education')} placeholder="BCA, St. John's College, 2023–2026" /></label>
              <div className="two">
                <label>Experience level
                  <select value={f.experience_level} onChange={set('experience_level')}>
                    <option value="">Select</option><option>Fresher</option><option>Less than 1 year</option><option>1–3 years</option><option>3–5 years</option><option>5+ years</option>
                  </select>
                </label>
                <label>Languages you speak<input value={f.languages} onChange={set('languages')} placeholder="English, Tamil" /></label>
              </div>
              <label>Skills (comma separated)<input value={f.skills} onChange={set('skills')} placeholder="python, django, react, postgresql" /></label>
            </div>

            <div className="card form">
              <h3>Job preferences</h3>
              <div className="two">
                <label>Looking for
                  <select value={f.job_preference} onChange={set('job_preference')}>
                    <option value="any">Jobs and internships</option><option value="job">Jobs</option><option value="internship">Internships</option>
                  </select>
                </label>
                <label>Expected salary / stipend<input value={f.expected_salary} onChange={set('expected_salary')} placeholder="e.g. ₹3 LPA or ₹10,000/month" /></label>
              </div>
            </div>

            <div className="card form">
              <h3>Links</h3>
              <label>LinkedIn<input value={f.linkedin} onChange={set('linkedin')} placeholder="linkedin.com/in/your-name" /></label>
              <div className="two">
                <label>GitHub<input value={f.github} onChange={set('github')} placeholder="github.com/your-name" /></label>
                <label>Portfolio website<input value={f.portfolio} onChange={set('portfolio')} /></label>
              </div>
            </div>

            <div className="card form">
              <h3>Your resume</h3>
              <p className="muted">Upload a PDF, DOC or DOCX (max 5 MB). Companies receive it when you apply. Made one in the Resume builder? Use “Print / save as PDF”, then upload that file here.</p>
              {user.resume_url ? (
                <div className="file-row">
                  <a href={user.resume_url} target="_blank" rel="noreferrer">{user.resume_name}</a>
                  <span>
                    <button type="button" className="link-btn" onClick={() => fileRef.current.click()}>Replace</button>{' · '}
                    <button type="button" className="link-btn" onClick={removeResume}>Remove</button>
                  </span>
                </div>
              ) : (
                <button type="button" className="btn" onClick={() => fileRef.current.click()}>Upload resume</button>
              )}
              <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" hidden onChange={upload} />
            </div>
          </>
        )}

        </div>
        <div className="save-bar"><button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button></div>
      </form>
    </>
  );
}
