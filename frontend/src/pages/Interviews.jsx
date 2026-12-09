import { useEffect, useState } from 'react';
import api, { errText } from '../api';
import { useAuth } from '../auth.jsx';
import { Icon } from '../components/icons.jsx';
import { DateBlock, Empty, PageHead, fmtTime } from '../components/ui.jsx';

const pad = (n) => String(n).padStart(2, '0');
const stamp = (d) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;

// Builds a calendar file (.ics) so the interview can be added to Google / Apple / Outlook calendar
const downloadIcs = (i, who) => {
  const start = new Date(i.scheduled_at), end = new Date(start.getTime() + 60 * 60000);
  const esc = (s) => String(s || '').replace(/[,;]/g, ' ').replace(/\n/g, ' ');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//CareerSpark//EN', 'BEGIN:VEVENT',
    `UID:cs-interview-${i.id}@careerspark`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(`Interview: ${i.job_title} (${who})`)}`, `LOCATION:${esc(i.link)}`, `DESCRIPTION:${esc(i.notes)}`,
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = `interview-${i.id}.ics`;
  a.click();
  URL.revokeObjectURL(a.href);
};

export default function Interviews() {
  const { user } = useAuth();
  const isCompany = user.role === 'company';
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');
  const load = () => api.get('/interviews/').then((r) => setList(r.data)).catch((e) => { setErr(errText(e)); setList([]); });
  useEffect(() => { load(); }, []);
  const cancel = async (id) => { if (window.confirm('Cancel this interview?')) { await api.delete(`/interviews/${id}/`); load(); } };

  const now = new Date();
  const upcoming = (list || []).filter((i) => new Date(i.scheduled_at) >= now);
  const past = (list || []).filter((i) => new Date(i.scheduled_at) < now).reverse();

  const card = (i, isPast) => {
    const who = isCompany ? i.candidate || 'Candidate' : i.company_name;
    const isUrl = /^https?:\/\//i.test(i.link || '');
    return (
      <article className={'card iv-card2' + (isPast ? ' past' : '')} key={i.id}>
        <DateBlock iso={i.scheduled_at} />
        <div className="iv-main">
          <h3>{who}</h3>
          <p>{i.job_title}</p>
          <div className="meta">
            <span><Icon name="clock" size={14} /> {fmtTime(i.scheduled_at)}</span>
            <span className={'pill ' + (i.mode === 'online' ? 'job' : 'internship')}>{i.mode === 'online' ? 'Online' : 'On-site'}</span>
          </div>
          {i.link && <p className="small">{isUrl ? <a href={i.link} target="_blank" rel="noreferrer">{i.link}</a> : i.link}</p>}
          {i.notes && <p className="small muted">{i.notes}</p>}
        </div>
        {!isPast && (
          <div className="iv-actions">
            {isUrl && <a className="btn primary" href={i.link} target="_blank" rel="noreferrer">Join</a>}
            <button className="btn" onClick={() => downloadIcs(i, who)}>Add to calendar</button>
            {isCompany && <button className="link-btn" onClick={() => cancel(i.id)}>Cancel</button>}
          </div>
        )}
      </article>
    );
  };

  return (
    <>
      <PageHead title="Interview schedule" sub={isCompany ? 'Interviews you have scheduled.' : 'Interviews companies have scheduled with you.'} />
      {err && <div className="alert">{err}</div>}
      {list === null && <p className="muted">Loading…</p>}
      {list && list.length === 0 && <Empty title="No interviews yet">{isCompany ? 'Schedule one from the Applicants page.' : 'When a company schedules an interview, it will appear here and you will see a red dot on the menu.'}</Empty>}
      {upcoming.length > 0 && <><h3 className="sec-title">Upcoming ({upcoming.length})</h3><div className="iv-list">{upcoming.map((i) => card(i, false))}</div></>}
      {past.length > 0 && <><h3 className="sec-title">Past</h3><div className="iv-list">{past.map((i) => card(i, true))}</div></>}
    </>
  );
}
