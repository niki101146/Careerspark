import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../auth.jsx';
import { Icon } from './icons.jsx';

// [path, label, icon, badge key]
const seekerNav = [
  ['/', 'Dashboard', 'home'], ['/jobs', 'Find jobs', 'briefcase'], ['/saved', 'Saved jobs', 'star', 'saved'], ['/applications', 'My applications', 'file'],
  ['/interviews', 'Interviews', 'calendar', 'interviews'], ['/resume', 'Resume builder', 'resume'], ['/aptitude', 'Aptitude tests', 'test'],
];
const seekerBar = [
  ['/', 'Home', 'home'], ['/jobs', 'Jobs', 'briefcase'], ['/applications', 'Applied', 'file'],
  ['/interviews', 'Interviews', 'calendar', 'interviews'], ['/resume', 'Resume', 'resume'],
];
const companyNav = [
  ['/', 'Dashboard', 'home'], ['/jobs', 'Open listings', 'briefcase'], ['/post-job', 'Post a job', 'plus'],
  ['/applications', 'Applicants', 'users', 'applicants'], ['/interviews', 'Interview schedule', 'calendar'],
];
const companyBar = [
  ['/', 'Home', 'home'], ['/jobs', 'Listings', 'briefcase'], ['/post-job', 'Post', 'plus'],
  ['/applications', 'Applicants', 'users', 'applicants'], ['/interviews', 'Interviews', 'calendar'],
];

// Counts things the user has not looked at yet (new interviews for candidates, new applicants for companies).
function useBadges(user, pathname) {
  const [badge, setBadge] = useState({ interviews: 0, applicants: 0 });
  useEffect(() => {
    let stop = false;
    const key = `cs_seen_${user.id}`;
    const run = async () => {
      try {
        const store = JSON.parse(localStorage.getItem(key) || '{}');
        const seenI = store.i || [], seenA = store.a || [];
        let interviews = 0, applicants = 0;
        if (user.role === 'seeker') {
          const { data } = await api.get('/interviews/');
          const up = data.filter((x) => new Date(x.scheduled_at) >= new Date());
          if (pathname === '/interviews') {
            store.i = [...new Set([...seenI, ...up.map((x) => x.id)])];
            localStorage.setItem(key, JSON.stringify(store));
          } else interviews = up.filter((x) => !seenI.includes(x.id)).length;
        } else {
          const { data } = await api.get('/applications/');
          const fresh = data.filter((x) => x.status === 'applied');
          if (pathname === '/applications') {
            store.a = [...new Set([...seenA, ...fresh.map((x) => x.id)])];
            localStorage.setItem(key, JSON.stringify(store));
          } else applicants = fresh.filter((x) => !seenA.includes(x.id)).length;
        }
        if (!stop) setBadge({ interviews, applicants });
      } catch { /* badges are optional */ }
    };
    run();
    const t = setInterval(run, 60000);
    return () => { stop = true; clearInterval(t); };
  }, [pathname, user.id, user.role]);
  return badge;
}

export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const badge = useBadges(user, pathname);
  const [saved, setSaved] = useState(0);
  useEffect(() => {
    const read = () => { try { setSaved(JSON.parse(localStorage.getItem(`cs_saved_${user.id}`) || '[]').length); } catch { setSaved(0); } };
    read();
    window.addEventListener('cs-saved', read);
    return () => window.removeEventListener('cs-saved', read);
  }, [user.id, pathname]);
  const isCompany = user.role === 'company';
  const nav = isCompany ? companyNav : seekerNav;
  const bar = isCompany ? companyBar : seekerBar;
  const name = user.company_name || user.first_name || user.username;
  const anyBadge = badge.interviews + badge.applicants > 0;
  const bellCount = badge.interviews + badge.applicants;
  const titles = {
    '/': 'Dashboard', '/jobs': isCompany ? 'Open listings' : 'Find jobs', '/saved': 'Saved jobs',
    '/applications': isCompany ? 'Applicants' : 'My applications', '/interviews': 'Interviews', '/resume': 'Resume builder',
    '/aptitude': 'Aptitude tests', '/post-job': 'Post a job', '/profile': 'Profile',
  };

  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const side = ([to, label, icon, b]) => (
    <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
      <Icon name={icon} /> <span>{label}</span>
      {b && (b === 'saved' ? saved : badge[b]) > 0 && (
        <em className={'count' + (b === 'saved' ? ' soft' : '')}>{b === 'saved' ? saved : badge[b]}</em>
      )}
    </NavLink>
  );

  return (
    <div className="shell">
      <header className="topbar">
        <button className="hamburger" aria-label={anyBadge ? 'Open menu, you have new updates' : 'Open menu'} aria-expanded={open}
          aria-controls="sidebar" onClick={() => setOpen(true)}>
          <span /><span /><span />
          {anyBadge && <i className="dot" />}
        </button>
        <div className="brand"><span className="brand-mark">CS</span> CareerSpark</div>
        <NavLink to="/profile" className="avatar sm" aria-label="Profile">{name[0]?.toUpperCase()}</NavLink>
      </header>

      {open && <div className="scrim" onClick={() => setOpen(false)} />}

      <aside id="sidebar" className={'sidebar' + (open ? ' open' : '')}>
        <div className="side-top">
          <div className="brand"><span className="brand-mark">CS</span> CareerSpark</div>
          <button className="close-btn" aria-label="Close menu" onClick={() => setOpen(false)}><Icon name="close" /></button>
        </div>
        <nav>
          {nav.map(side)}
          <div className="nav-sep" />
          {side(['/profile', 'Profile', 'user'])}
        </nav>
        <div className="who">
          <div className="avatar">{name[0]?.toUpperCase()}</div>
          <div><strong>{name}</strong><small>{isCompany ? 'Employer' : 'Candidate'}</small></div>
          <button className="link-btn" onClick={logout}>Log out</button>
        </div>
      </aside>

      <main className="main">
        <div className="deskbar">
          <span className="crumb">{titles[pathname] || 'CareerSpark'}</span>
          <div className="desk-right">
            <Link className="bell" to={isCompany ? '/applications' : '/interviews'} title={bellCount ? `${bellCount} new` : 'No new updates'} aria-label={bellCount ? `${bellCount} new updates` : 'No new updates'}>
              <Icon name="bell" size={20} />
              {bellCount > 0 && <em>{bellCount}</em>}
            </Link>
            <Link className="user-chip" to="/profile"><span className="avatar sm">{name[0]?.toUpperCase()}</span><span>{name}</span></Link>
          </div>
        </div>
        <Outlet />
      </main>

      <nav className="floatbar" aria-label="Quick navigation">
        {bar.map(([to, label, icon, b]) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => 'fb-item' + (isActive ? ' active' : '')}>
            <span className="ico"><Icon name={icon} />{b && badge[b] > 0 && <i className="dot" />}</span>
            <span className="lbl">{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
