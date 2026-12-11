import { useLayoutEffect, useRef, useState } from 'react';
import '../resume.css';

/* ---------- helpers ---------- */
export const csv = (s) => (s || '').split(',').map((x) => x.trim()).filter(Boolean);
export const lines = (s) => (s || '').split('\n').map((x) => x.trim()).filter(Boolean);

export const buildData = (r, user) => ({
  name: r.full_name || [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username,
  headline: r.headline, summary: r.summary,
  email: r.email || user.email, phone: r.phone || user.phone,
  location: r.location, linkedin: r.linkedin, website: r.website, photo: r.photo,
  skills: csv(r.skills).map((n) => ({ name: n, level: Number((r.skill_levels || {})[n]) || 4 })),
  languages: csv(r.languages), interests: csv(r.interests), certs: lines(r.certifications),
  education: r.education || [], experience: r.experience || [], projects: r.projects || [],
});

export const SAMPLE = {
  name: 'Shoba Niki', headline: 'Full Stack Developer',
  summary: 'Recent BCA graduate who builds responsive web apps with React and Django. Looking for an internship or junior role.',
  email: 'shoba.niki@example.com', phone: '+91 98765 43210', location: 'Chennai, Tamil Nadu',
  linkedin: 'linkedin.com/in/shoba-niki', website: '', photo: '',
  skills: [{ name: 'React', level: 4 }, { name: 'Django', level: 4 }, { name: 'Python', level: 5 }, { name: 'PostgreSQL', level: 3 }],
  languages: ['English', 'Tamil'], interests: ['Open source', 'Chess'],
  certs: ['Python Full Stack Development, 2026'],
  education: [{ school: "St. John's College", degree: 'Bachelor of Computer Application', years: '2023 – 2026', details: '' }],
  experience: [{ role: 'Full Stack Intern', company: 'Example Tech', years: '2026 – Present', details: 'Built REST APIs with Django\nCreated React dashboards used by the team' }],
  projects: [{ name: 'Hotel Booking System', details: 'Django app with room search and online booking.' }],
};

const Ic = {
  phone: 'M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z',
  mail: 'M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5z',
  pin: 'M12 2a7 7 0 0 0-7 7c0 5.3 7 13 7 13s7-7.7 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z',
  link: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2c.9 1.2 1.6 3.2 1.9 6h-3.8c.3-2.8 1-4.8 1.9-6zM4.3 10a8 8 0 0 1 4.2-5.6c-.6 1.400-1 3.200-1.100 5.600zm0 2h3.100c.1 2.400.5 4.200 1.100 5.600A8 8 0 0 1 4.300 12zM12 20c-.9-1.200-1.600-3.200-1.900-6h3.800c-.3 2.800-1 4.800-1.900 6zm3.500-2.400c.6-1.400 1-3.200 1.100-5.600h3.100a8 8 0 0 1-4.200 5.600zm1.100-7.600c-.1-2.400-.5-4.200-1.100-5.600A8 8 0 0 1 19.700 10z',
};
const I = ({ n }) => <svg viewBox="0 0 24 24"><path d={Ic[n]} /></svg>;

const contacts = (d) => [
  ['phone', d.phone], ['mail', d.email], ['pin', d.location], ['link', d.linkedin], ['link', d.website],
].filter(([, v]) => v);

const Photo = ({ d }) => (
  <div className="photo">
    {d.photo ? <img src={d.photo} alt="" /> : <span>{d.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}</span>}
  </div>
);

const Bullets = ({ text }) => {
  const l = lines(text);
  return l.length ? <ul>{l.map((x, i) => <li key={i}>{x}</li>)}</ul> : null;
};
const Stars = ({ n }) => <span className="stars">{[1, 2, 3, 4, 5].map((i) => <span key={i} className={i <= n ? '' : 'off'}>★</span>)}</span>;

/* ---------- 1. Classic (single column, ATS friendly) ---------- */
function Classic({ d }) {
  const S = ({ t, children }) => <section><h2>{t}</h2>{children}</section>;
  return (
    <div className="rp t-classic">
      <h1>{d.name}</h1>
      <p className="c-contact">{[d.phone, d.email, d.location, d.linkedin, d.website].filter(Boolean).join(' • ')}</p>
      {d.summary && <S t="Professional summary"><p className="it">{d.summary}</p></S>}
      {d.experience.length > 0 && <S t="Work experience">{d.experience.map((e, i) => (
        <div className="entry" key={i}><div className="row"><b>{e.company}</b><span>{e.years}</span></div><i>{e.role}</i><Bullets text={e.details} /></div>
      ))}</S>}
      {d.projects.length > 0 && <S t="Projects">{d.projects.map((p, i) => (
        <div className="entry" key={i}><b>{p.name}</b><Bullets text={p.details} /></div>
      ))}</S>}
      {d.education.length > 0 && <S t="Education">{d.education.map((e, i) => (
        <div className="entry" key={i}><div className="row"><b>{e.school}</b><span>{e.years}</span></div><div>{e.degree}</div><Bullets text={e.details} /></div>
      ))}</S>}
      {d.skills.length > 0 && <S t="Core skills"><ul className="cols3">{d.skills.map((s) => <li key={s.name}>{s.name}</li>)}</ul></S>}
      {d.certs.length > 0 && <S t="Certifications">{d.certs.map((c, i) => <p key={i}>{c}</p>)}</S>}
      {(d.languages.length > 0 || d.interests.length > 0) && (
        <S t="Additional">{d.languages.length > 0 && <p><b>Languages:</b> {d.languages.join(', ')}</p>}{d.interests.length > 0 && <p><b>Interests:</b> {d.interests.join(', ')}</p>}</S>
      )}
    </div>
  );
}

/* ---------- 2. Forest (dark green sidebar) ---------- */
function Forest({ d }) {
  const Bar = ({ t, children }) => <section><h2>{t}</h2>{children}</section>;
  return (
    <div className="rp t-forest">
      <aside>
        <div className="fphoto"><Photo d={d} /></div>
        <div className="fside">
          <h3>CONTACT INFORMATION</h3>
          {contacts(d).map(([ic, v], i) => <div className="ct" key={i}><I n={ic} /><span>{v}</span></div>)}
          {d.skills.length > 0 && <><h3>KEY SKILLS</h3><ul>{d.skills.map((s) => <li key={s.name}>{s.name}</li>)}</ul></>}
          {d.languages.length > 0 && <><h3>LANGUAGES</h3><ul>{d.languages.map((s) => <li key={s}>{s}</li>)}</ul></>}
          {d.interests.length > 0 && <><h3>INTERESTS</h3><ul>{d.interests.map((s) => <li key={s}>{s}</li>)}</ul></>}
        </div>
      </aside>
      <div className="fmain">
        <h1>{d.name}</h1>
        {d.headline && <p className="fhead">{d.headline}</p>}
        {d.summary && <p className="fsum">{d.summary}</p>}
        {d.experience.length > 0 && <Bar t="Professional experience">{d.experience.map((e, i) => (
          <div className="entry" key={i}><div className="row"><span>{e.years}</span></div><b>{e.role}</b> | {e.company}<Bullets text={e.details} /></div>
        ))}</Bar>}
        {d.projects.length > 0 && <Bar t="Projects">{d.projects.map((p, i) => (
          <div className="entry" key={i}><b>{p.name}</b><Bullets text={p.details} /></div>
        ))}</Bar>}
        {d.education.length > 0 && <Bar t="Education">{d.education.map((e, i) => (
          <div className="entry" key={i}><b>{e.degree}</b><div>{e.school} · {e.years}</div><Bullets text={e.details} /></div>
        ))}</Bar>}
        {d.certs.length > 0 && <Bar t="Certifications">{d.certs.map((c, i) => <p key={i}>{c}</p>)}</Bar>}
      </div>
    </div>
  );
}

/* ---------- 3. Blush (timeline, arch photo) ---------- */
function Blush({ d }) {
  const [first, ...rest] = d.name.split(' ');
  return (
    <div className="rp t-blush">
      <div className="bl-left">
        <h1>{first}<br />{rest.join(' ')}</h1>
        {d.headline && <p className="bl-role">{d.headline}</p>}
        {contacts(d).map(([ic, v], i) => <div className="ct" key={i}><i><I n={ic} /></i><span>{v}</span></div>)}
        {d.education.length > 0 && <><span className="pill">Education</span>{d.education.map((e, i) => (
          <div className="entry" key={i}><b>{e.years}</b><div className="b">{e.school}</div><div>{e.degree}</div></div>
        ))}</>}
        {d.skills.length > 0 && <><span className="pill">Skills</span>{d.skills.map((s) => (
          <div className="bar-row" key={s.name}><span>{s.name}</span><div className="bar"><i style={{ width: `${s.level * 20}%` }} /></div></div>
        ))}</>}
        {d.languages.length > 0 && <><span className="pill">Languages</span>{d.languages.map((l) => <p key={l}>{l}</p>)}</>}
        {d.interests.length > 0 && <><span className="pill">Interests</span>{d.interests.map((l) => <p key={l}>{l}</p>)}</>}
      </div>
      <div className="bl-right">
        <div className="arch"><Photo d={d} /></div>
        <div className="bl-body">
          {d.summary && <p className="bl-sum">{d.summary}</p>}
          {d.experience.length > 0 && <><span className="pill">Work experience</span>{d.experience.map((e, i) => (
            <div className="tl" key={i}><b>{e.years}</b><div className="b">{e.company}</div><div className="it">{e.role}</div><Bullets text={e.details} /></div>
          ))}</>}
          {d.projects.length > 0 && <><span className="pill">Projects</span>{d.projects.map((p, i) => (
            <div className="tl" key={i}><div className="b">{p.name}</div><Bullets text={p.details} /></div>
          ))}</>}
          {d.certs.length > 0 && <><span className="pill">Certifications</span>{d.certs.map((c, i) => <div className="tl" key={i}>{c}</div>)}</>}
        </div>
      </div>
    </div>
  );
}

/* ---------- 4. Sand (beige two column, star skills) ---------- */
function Sand({ d }) {
  const [first, ...rest] = d.name.split(' ');
  const H = ({ t }) => <h3>{t}</h3>;
  return (
    <div className="rp t-sand">
      <div className="sa-head">
        <div><Photo d={d} /></div>
        <div className="sa-title">
          <h2>{first}</h2><h1>{rest.join(' ')}</h1>
          {d.headline && <p className="sa-role">{d.headline}</p>}
          {d.summary && <p className="sa-sum">{d.summary}</p>}
        </div>
      </div>
      <div className="sa-body">
        <div className="sa-left">
          <H t="Contact" />
          {contacts(d).map(([ic, v], i) => <div className="ct" key={i}><i><I n={ic} /></i><span>{v}</span></div>)}
          {d.skills.length > 0 && <><H t="Skills" />{d.skills.map((s) => <div className="sk" key={s.name}><span>{s.name}</span><Stars n={s.level} /></div>)}</>}
          {d.languages.length > 0 && <><H t="Languages" />{d.languages.map((l) => <p key={l}>{l}</p>)}</>}
          {d.interests.length > 0 && <><H t="Interest" />{d.interests.map((l) => <p key={l}>{l}</p>)}</>}
        </div>
        <div className="sa-right">
          {d.education.length > 0 && <><H t="Education" />{d.education.map((e, i) => (
            <div className="entry" key={i}><b>{e.years}</b><div className="b">{e.degree}</div><div>{e.school}</div><Bullets text={e.details} /></div>
          ))}</>}
          {d.experience.length > 0 && <><H t="Experience" />{d.experience.map((e, i) => (
            <div className="entry" key={i}><b>{e.years}</b><div className="b">{e.role}</div><div>{e.company}</div><Bullets text={e.details} /></div>
          ))}</>}
          {d.projects.length > 0 && <><H t="Projects" />{d.projects.map((p, i) => (
            <div className="entry" key={i}><div className="b">{p.name}</div><Bullets text={p.details} /></div>
          ))}</>}
          {d.certs.length > 0 && <><H t="Certifications" />{d.certs.map((c, i) => <p key={i}>{c}</p>)}</>}
        </div>
      </div>
    </div>
  );
}


/* ---------- 5. Lime (green header band, round photo) ---------- */
function Lime({ d }) {
  const H = ({ t }) => <h3>{t}</h3>;
  return (
    <div className="rp t-lime">
      <div className="lm-top">
        <Photo d={d} />
        <div className="lm-contact">
          <h3>Contact info</h3>
          {contacts(d).map(([ic, v], i) => <div className="ct" key={i}><I n={ic} /><span>{v}</span></div>)}
        </div>
      </div>
      <div className="lm-name"><h1>{d.name}</h1>{d.headline && <p>{d.headline}</p>}</div>
      <div className="lm-body">
        <div className="lm-left">
          {d.education.length > 0 && <><H t="Education" />{d.education.map((e, i) => (
            <div className="entry" key={i}><div className="b">{e.school}</div><div className="sm">{e.years}</div><div>{e.degree}</div></div>
          ))}</>}
          {d.skills.length > 0 && <><H t="Skills" />{d.skills.map((s) => (
            <div className="sk" key={s.name}><span>{s.name}</span><div className="bar"><i style={{ width: `${s.level * 20}%` }} /></div></div>
          ))}</>}
          {d.languages.length > 0 && <><H t="Languages" />{d.languages.map((l) => <p key={l}>{l}</p>)}</>}
          {d.interests.length > 0 && <><H t="Interests" />{d.interests.map((l) => <p key={l}>{l}</p>)}</>}
          {d.certs.length > 0 && <><H t="Courses" />{d.certs.map((c, i) => <p key={i} className="b">{c}</p>)}</>}
        </div>
        <div className="lm-right">
          {d.summary && <><H t="Professional summary" /><p>{d.summary}</p></>}
          {d.experience.length > 0 && <><H t="Experience" />{d.experience.map((e, i) => (
            <div className="entry" key={i}><div className="row"><b>{e.role}</b><span className="sm">{e.years}</span></div><div className="b lmc">{e.company}</div><Bullets text={e.details} /></div>
          ))}</>}
          {d.projects.length > 0 && <><H t="Projects" />{d.projects.map((p, i) => (
            <div className="entry" key={i}><b>{p.name}</b><Bullets text={p.details} /></div>
          ))}</>}
        </div>
      </div>
    </div>
  );
}

/* ---------- 6. Monoline (thin black rules, small photo) ---------- */
function Monoline({ d }) {
  const links = [d.linkedin, d.website].filter(Boolean);
  const H = ({ t }) => <h3>{t}</h3>;
  return (
    <div className="rp t-mono">
      <div className="mo-head">
        <div><h1>{d.name}</h1>{d.headline && <p>{d.headline}</p>}</div>
        <Photo d={d} />
      </div>
      <div className="mo-body">
        <aside>
          <H t="Contacts" />
          {[d.phone, d.email, d.location].filter(Boolean).map((v, i) => <p key={i}>{v}</p>)}
          {links.length > 0 && <><H t="Links" />{links.map((v, i) => <p key={i}>{v}</p>)}</>}
          {d.interests.length > 0 && <><H t="Hobbies" />{d.interests.map((v) => <p key={v}>▪ {v}</p>)}</>}
        </aside>
        <main>
          {d.summary && <><H t="About me" /><p>{d.summary}</p></>}
          {d.experience.length > 0 && <><H t="Work experience" />{d.experience.map((e, i) => (
            <div className="entry" key={i}><div className="b">{e.role}, {e.company}</div><div className="sm">{e.years}</div><Bullets text={e.details} /></div>
          ))}</>}
          {d.projects.length > 0 && <><H t="Projects" />{d.projects.map((p, i) => (
            <div className="entry" key={i}><div className="b">{p.name}</div><Bullets text={p.details} /></div>
          ))}</>}
          {d.education.length > 0 && <><H t="Education" />{d.education.map((e, i) => (
            <div className="entry" key={i}><div className="b">{e.degree}, {e.school}</div><div className="sm">{e.years}</div><Bullets text={e.details} /></div>
          ))}</>}
          {d.skills.length > 0 && <><H t="Skills" /><div className="mo-grid">{d.skills.map((s) => (
            <div key={s.name}><span>{s.name}</span><div className="line"><i style={{ width: `${s.level * 20}%` }} /></div></div>
          ))}</div></>}
          {d.languages.length > 0 && <><H t="Languages" /><div className="mo-grid">{d.languages.map((l) => (
            <div key={l}><span>{l}</span><div className="line"><i style={{ width: '80%' }} /></div></div>
          ))}</div></>}
          {d.certs.length > 0 && <><H t="Certifications" />{d.certs.map((c, i) => <p key={i}>{c}</p>)}</>}
        </main>
      </div>
    </div>
  );
}

/* ---------- 7. Serif (orange accent, text only, ATS friendly) ---------- */
function Serif({ d }) {
  const S = ({ t, children }) => <section><h2>{t}</h2>{children}</section>;
  return (
    <div className="rp t-serif">
      <h1>{d.name}</h1>
      {d.headline && <p className="sr-role">{d.headline}</p>}
      <div className="sr-meta"><span>{d.location}</span><span>{[d.email, d.phone, d.linkedin, d.website].filter(Boolean).join('  ·  ')}</span></div>
      {d.summary && <S t="Professional summary"><p>{d.summary}</p></S>}
      {d.experience.length > 0 && <S t="Work experience">{d.experience.map((e, i) => (
        <div className="entry" key={i}><div className="row"><b>{e.company}</b><span>{e.years}</span></div><i>{e.role}</i><Bullets text={e.details} /></div>
      ))}</S>}
      {d.education.length > 0 && <S t="Education">{d.education.map((e, i) => (
        <div className="entry" key={i}><div className="row"><b>{e.degree}</b><span>{e.years}</span></div><div>{e.school}</div><Bullets text={e.details} /></div>
      ))}</S>}
      {d.projects.length > 0 && <S t="Projects">{d.projects.map((p, i) => (
        <div className="entry" key={i}><b>{p.name}</b><Bullets text={p.details} /></div>
      ))}</S>}
      {d.skills.length > 0 && <S t="Skills"><p>{d.skills.map((s) => s.name).join(', ')}</p></S>}
      {d.certs.length > 0 && <S t="Awards and achievements">{d.certs.map((c, i) => <p key={i} className="b">{c}</p>)}</S>}
      {(d.languages.length > 0 || d.interests.length > 0) && (
        <S t="Additional">{d.languages.length > 0 && <p><b>Languages:</b> {d.languages.join(', ')}</p>}{d.interests.length > 0 && <p><b>Interests:</b> {d.interests.join(', ')}</p>}</S>
      )}
    </div>
  );
}

/* ---------- 8. Noir (black name block + photo, timeline) ---------- */
function Noir({ d }) {
  const [first, ...rest] = d.name.split(' ');
  const H = ({ t }) => <h3>{t}</h3>;
  return (
    <div className="rp t-noir">
      <div className="nr-contact">{[d.phone, d.email, d.location].filter(Boolean).map((v, i) => <span key={i}>{v}</span>)}</div>
      <div className="nr-hero">
        <div className="nr-name"><h1>{first}<br />{rest.join(' ')}</h1>{d.headline && <p>{d.headline}</p>}</div>
        <div className="nr-photo"><Photo d={d} /></div>
      </div>
      <div className="nr-body">
        <aside>
          {d.skills.length > 0 && <><H t="Skills" /><ul className="nr-sq two">{d.skills.map((s) => <li key={s.name}>{s.name}</li>)}</ul></>}
          {(d.linkedin || d.website) && <><H t="Links" />{[d.linkedin, d.website].filter(Boolean).map((v, i) => <p key={i} className="lnk">{v}</p>)}</>}
          {d.languages.length > 0 && <><H t="Languages" /><ul className="nr-sq">{d.languages.map((v) => <li key={v}>{v}</li>)}</ul></>}
          {d.interests.length > 0 && <><H t="Hobbies" /><ul className="nr-sq">{d.interests.map((v) => <li key={v}>{v}</li>)}</ul></>}
        </aside>
        <main>
          {d.summary && <><H t="Professional summary" /><p>{d.summary}</p></>}
          {d.experience.length > 0 && <><H t="Experience" /><div className="nr-tl">{d.experience.map((e, i) => (
            <div className="entry" key={i}><div className="sm">{e.years}</div><div className="b">{e.role}</div><div className="sm">{e.company}</div><Bullets text={e.details} /></div>
          ))}</div></>}
          {d.projects.length > 0 && <><H t="Projects" /><div className="nr-tl">{d.projects.map((p, i) => (
            <div className="entry" key={i}><div className="b">{p.name}</div><Bullets text={p.details} /></div>
          ))}</div></>}
          {d.education.length > 0 && <><H t="Education" /><div className="nr-tl">{d.education.map((e, i) => (
            <div className="entry" key={i}><div className="sm">{e.years}</div><div className="b">{e.degree}</div><div className="sm">{e.school}</div></div>
          ))}</div></>}
          {d.certs.length > 0 && <><H t="Certifications" />{d.certs.map((c, i) => <p key={i}>{c}</p>)}</>}
        </main>
      </div>
    </div>
  );
}

export const TEMPLATES = [
  { id: 'classic', name: 'Classic', desc: 'One column, clean headings. Best for company application systems.', Component: Classic },
  { id: 'forest', name: 'Forest', desc: 'Green sidebar with photo, contact and skills.', Component: Forest },
  { id: 'blush', name: 'Blush', desc: 'Soft colours, photo arch and an experience timeline.', Component: Blush },
  { id: 'sand', name: 'Sand', desc: 'Beige two-column layout with star-rated skills.', Component: Sand },
  { id: 'lime', name: 'Lime', desc: 'Fresh green header band with a round photo and skill bars.', Component: Lime },
  { id: 'mono', name: 'Monoline', desc: 'Thin black rules and wide lettering. Modern and minimal.', Component: Monoline },
  { id: 'serif', name: 'Serif', desc: 'Text only with orange accents. Safe for application systems.', Component: Serif },
  { id: 'noir', name: 'Noir', desc: 'Bold black name block, photo and a clean timeline.', Component: Noir },
];

/* ---------- A4 paper that scales down to fit any screen ---------- */
export function ScaledPaper({ children, id, width = 794, fit = true }) {
  const wrap = useRef(null), inner = useRef(null);
  const [scale, setScale] = useState(1);
  const [h, setH] = useState(1123);
  useLayoutEffect(() => {
    const update = () => {
      if (!wrap.current || !inner.current) return;
      const s = fit ? Math.min(1, wrap.current.clientWidth / width) : 1;
      setScale(s); setH(inner.current.offsetHeight * s);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(wrap.current); ro.observe(inner.current);
    return () => ro.disconnect();
  }, [width, fit]);
  return (
    <div id={id} ref={wrap} className={'scaled' + (fit ? '' : ' actual')} style={{ height: h }}>
      <div ref={inner} className="scaled-inner" style={{ width, transform: `scale(${scale})`, transformOrigin: 'top left' }}>{children}</div>
    </div>
  );
}
