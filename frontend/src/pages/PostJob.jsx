import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errText } from '../api';
import { PageHead } from '../components/ui.jsx';

export default function PostJob() {
  const nav = useNavigate();
  const [f, setF] = useState({ title: '', description: '', location: '', job_type: 'job', skills: '', salary: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try { await api.post('/jobs/', f); nav('/jobs'); } catch (x) { setErr(errText(x)); }
  };

  return (
    <>
      <PageHead title="Post a job" sub="Skills you list here are used to recommend this role to matching candidates." />
      <form className="card form" onSubmit={submit}>
        <label>Job title<input value={f.title} onChange={set('title')} required /></label>
        <div className="two">
          <label>Type
            <select value={f.job_type} onChange={set('job_type')}><option value="job">Job</option><option value="internship">Internship</option></select>
          </label>
          <label>Location<input value={f.location} onChange={set('location')} /></label>
        </div>
        <div className="two">
          <label>Salary / stipend<input value={f.salary} onChange={set('salary')} placeholder="e.g. ₹3.5 LPA" /></label>
          <label>Required skills (comma separated)<input value={f.skills} onChange={set('skills')} placeholder="react, django, sql" /></label>
        </div>
        <label>Description<textarea rows={6} value={f.description} onChange={set('description')} required /></label>
        {err && <div className="alert">{err}</div>}
        <button className="btn primary">Publish job</button>
      </form>
    </>
  );
}
