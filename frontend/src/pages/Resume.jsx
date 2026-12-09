import { useEffect, useState } from 'react';
import api, { errText } from '../api';
import { useAuth } from '../auth.jsx';
import { PageHead } from '../components/ui.jsx';
import { SAMPLE, ScaledPaper, TEMPLATES, buildData, csv } from '../components/resumeTemplates.jsx';

const EMPTY = {
  template: '', full_name: '', headline: '', summary: '', email: '', phone: '', location: '', linkedin: '', website: '',
  photo: '', skills: '', skill_levels: {}, languages: '', interests: '', certifications: '',
  education: [], experience: [], projects: [],
};

// Resize the chosen photo to a small square JPEG so it stays light to store and print
const resizePhoto = (file) => new Promise((resolve, reject) => {
  const img = new Image();
  img.onload = () => {
    const size = 320, c = document.createElement('canvas');
    c.width = c.height = size;
    const s = Math.min(img.width, img.height);
    c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
    resolve(c.toDataURL('image/jpeg', 0.85));
  };
  img.onerror = reject;
  img.src = URL.createObjectURL(file);
});

export default function Resume() {
  const { user } = useAuth();
  const [r, setR] = useState(EMPTY);
  const [step, setStep] = useState('loading');
  const [pane, setPane] = useState('form');
  const [fit, setFit] = useState(true);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/resume/').then((res) => {
      const data = { ...EMPTY, ...res.data };
      setR(data);
      setStep(data.template ? 'edit' : 'choose');
    }).catch((e) => { setMsg(errText(e)); setStep('choose'); });
  }, []);

  const set = (k) => (e) => setR({ ...r, [k]: e.target.value });
  const addItem = (k) => setR({ ...r, [k]: [...r[k], {}] });
  const editItem = (k, i, f, v) => setR({ ...r, [k]: r[k].map((x, n) => (n === i ? { ...x, [f]: v } : x)) });
  const delItem = (k, i) => setR({ ...r, [k]: r[k].filter((_, n) => n !== i) });

  const save = async () => {
    try {
      await api.put('/resume/', r);
      setMsg('Resume saved. Job recommendations now use your skills.');
    } catch (e) { setMsg(errText(e)); }
    setTimeout(() => setMsg(''), 4000);
  };

  const onPhoto = async (e) => {
    const f = e.target.files?.[0];
    if (f) setR({ ...r, photo: await resizePhoto(f) });
  };

  if (step === 'loading') return <p className="muted">Loading…</p>;

  /* ---------- Step 1: choose a template ---------- */
  if (step === 'choose') {
    return (
      <>
        <PageHead title="Choose a resume template" sub="Pick a design. You can change it later and your details stay." />
        {msg && <div className="alert">{msg}</div>}
        <div className="tpl-grid">
          {TEMPLATES.map((t) => (
            <button key={t.id} className={'tpl-card' + (r.template === t.id ? ' on' : '')}
              onClick={() => { setR({ ...r, template: t.id }); setStep('edit'); }}>
              <div className="tpl-thumb"><ScaledPaper><t.Component d={SAMPLE} /></ScaledPaper></div>
              <strong>{t.name}</strong>
              <span className="muted">{t.desc}</span>
              <span className="btn primary tpl-use">Use this template</span>
            </button>
          ))}
        </div>
      </>
    );
  }

  /* ---------- Step 2: details + live preview + print ---------- */
  const Tpl = TEMPLATES.find((t) => t.id === r.template)?.Component || TEMPLATES[0].Component;
  const skillNames = csv(r.skills);
  const tplName = TEMPLATES.find((t) => t.id === r.template)?.name;

  const sub = ({ k, fields, label }) => (
    <>
      <h4>{label}</h4>
      {r[k].map((it, i) => (
        <div className="sub" key={i}>
          {fields.map(([f, ph, area]) => area
            ? <textarea key={f} rows={3} placeholder={ph} value={it[f] || ''} onChange={(e) => editItem(k, i, f, e.target.value)} />
            : <input key={f} placeholder={ph} value={it[f] || ''} onChange={(e) => editItem(k, i, f, e.target.value)} />)}
          <button type="button" className="link-btn" onClick={() => delItem(k, i)}>Remove</button>
        </div>
      ))}
      <button type="button" className="btn" onClick={() => addItem(k)}>Add {label.toLowerCase().replace(/ \/.*/, '')}</button>
    </>
  );

  return (
    <>
      <PageHead title="Resume builder" sub={`Template: ${tplName}. Fill in your details and the preview updates as you type.`}>
        <button className="btn" onClick={() => setStep('choose')}>Change template</button>
        <button className="btn" onClick={() => window.print()}>Print / save as PDF</button>
        <button className="btn primary" onClick={save}>Save resume</button>
      </PageHead>
      {msg && <div className="alert info" onClick={() => setMsg('')}>{msg}</div>}

      <div className="tabs only-mobile">
        <button className={pane === 'form' ? 'on' : ''} onClick={() => setPane('form')}>Details</button>
        <button className={pane === 'prev' ? 'on' : ''} onClick={() => setPane('prev')}>Preview</button>
      </div>

      <div className="resume-edit">
        <div className={'card form pane-form' + (pane === 'form' ? '' : ' pane-hide')}>
          <h4 style={{ marginTop: 0 }}>Personal details</h4>
          <label>Full name<input value={r.full_name} onChange={set('full_name')} placeholder={[user.first_name, user.last_name].filter(Boolean).join(' ') || user.username} /></label>
          <label>Headline<input value={r.headline} onChange={set('headline')} placeholder="BCA graduate · Full stack developer" /></label>
          <div className="two">
            <label>Email<input value={r.email} onChange={set('email')} placeholder={user.email} /></label>
            <label>Phone<input value={r.phone} onChange={set('phone')} placeholder={user.phone || '+91 …'} /></label>
          </div>
          <div className="two">
            <label>Location<input value={r.location} onChange={set('location')} placeholder="City, State" /></label>
            <label>LinkedIn<input value={r.linkedin} onChange={set('linkedin')} placeholder="linkedin.com/in/you" /></label>
          </div>
          <label>Website / GitHub<input value={r.website} onChange={set('website')} /></label>

          <label>Photo <small className="muted">(used by Forest, Blush and Sand)</small>
            <input type="file" accept="image/*" onChange={onPhoto} />
          </label>
          {r.photo && (
            <div className="photo-row"><img src={r.photo} alt="Your photo" /><button type="button" className="link-btn" onClick={() => setR({ ...r, photo: '' })}>Remove photo</button></div>
          )}

          <label>Summary<textarea rows={4} value={r.summary} onChange={set('summary')} placeholder="2–3 sentences about you and what you are looking for" /></label>
          <label>Skills (comma separated)<input value={r.skills} onChange={set('skills')} placeholder="python, django, react, postgresql" /></label>
          {skillNames.length > 0 && (
            <div className="levels">
              <small className="muted">Skill level (shown as bars or stars in Blush and Sand)</small>
              {skillNames.map((n) => (
                <div className="lvl" key={n}>
                  <span>{n}</span>
                  <input type="range" min="1" max="5" value={r.skill_levels[n] || 4}
                    onChange={(e) => setR({ ...r, skill_levels: { ...r.skill_levels, [n]: Number(e.target.value) } })} />
                  <b>{r.skill_levels[n] || 4}/5</b>
                </div>
              ))}
            </div>
          )}
          <div className="two">
            <label>Languages<input value={r.languages} onChange={set('languages')} placeholder="English, Tamil" /></label>
            <label>Interests<input value={r.interests} onChange={set('interests')} placeholder="Open source, Chess" /></label>
          </div>

          {sub({ k: "education", label: "Education", fields: [['school', 'College / school'], ['degree', 'Degree / course'], ['years', 'Years, e.g. 2023 – 2026'], ['details', 'Extra details (one per line)', true]] })}
          {sub({ k: "experience", label: "Experience / internships", fields: [['role', 'Role'], ['company', 'Company'], ['years', 'Years, e.g. 2026 – Present'], ['details', 'What you did (one point per line)', true]] })}
          {sub({ k: "projects", label: "Projects", fields: [['name', 'Project name'], ['details', 'What it does and tech used (one point per line)', true]] })}

          <label style={{ marginTop: 14 }}>Certifications (one per line)
            <textarea rows={3} value={r.certifications} onChange={set('certifications')} placeholder="Python Full Stack Development, 2026" />
          </label>
        </div>

        <div className={'resume-preview-pane' + (pane === 'prev' ? '' : ' pane-hide')}>
          <div className="prev-tools no-print">
            <span className="muted">{tplName} template</span>
            <button type="button" className="link-btn" onClick={() => setFit(!fit)}>{fit ? 'View actual size' : 'Fit to screen'}</button>
          </div>
          <ScaledPaper id="resume-print" fit={fit}><Tpl d={buildData(r, user)} /></ScaledPaper>
        </div>
      </div>
    </>
  );
}
