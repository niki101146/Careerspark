export const Badge = ({ status }) => <span className={`badge b-${status}`}>{status}</span>;

export const PageHead = ({ title, sub, children }) => (
  <div className="page-head">
    <div><h1>{title}</h1>{sub && <p className="muted">{sub}</p>}</div>
    {children && <div className="head-actions">{children}</div>}
  </div>
);

export const Empty = ({ icon, title, children }) => (
  <div className="empty">
    {title && <strong>{title}</strong>}
    <div>{children}</div>
  </div>
);

export const fmt = (iso) =>
  new Date(iso).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
export const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
export const fmtTime = (iso) => new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

export const DateBlock = ({ iso }) => {
  const d = new Date(iso);
  return (
    <div className="dateblock">
      <b>{d.getDate()}</b>
      <span>{d.toLocaleString('en-IN', { month: 'short' })}</span>
    </div>
  );
};

export const timeAgo = (iso) => {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days} days ago`;
  return `${Math.floor(days / 30)} mo ago`;
};

export const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

// How complete a job seeker's profile is (0-100)
export const profileStrength = (u) => {
  const checks = [u.first_name, u.phone, u.location, u.headline, u.about, u.education, u.skills, u.linkedin, u.resume_url];
  return Math.round((checks.filter((x) => (x || '').toString().trim()).length / checks.length) * 100);
};
