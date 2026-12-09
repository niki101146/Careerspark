import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Layout from './components/Layout.jsx';
import Auth from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Jobs from './pages/Jobs.jsx';
import Applications from './pages/Applications.jsx';
import Interviews from './pages/Interviews.jsx';
import Resume from './pages/Resume.jsx';
import Aptitude from './pages/Aptitude.jsx';
import PostJob from './pages/PostJob.jsx';
import Profile from './pages/Profile.jsx';

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <div className="center-screen">Loading…</div>;
  if (!user) {
    return (
      <Routes>
        <Route path="*" element={<Auth />} />
      </Routes>
    );
  }
  const isCompany = user.role === 'company';
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/jobs" element={<Jobs key="jobs" />} />
        {!isCompany && <Route path="/saved" element={<Jobs key="saved" initialTab="saved" />} />}
        <Route path="/applications" element={<Applications />} />
        <Route path="/interviews" element={<Interviews />} />
        <Route path="/profile" element={<Profile />} />
        {isCompany ? (
          <Route path="/post-job" element={<PostJob />} />
        ) : (
          <>
            <Route path="/resume" element={<Resume />} />
            <Route path="/aptitude" element={<Aptitude />} />
          </>
        )}
        <Route path="*" element={<Navigate to="/" />} />
      </Route>
    </Routes>
  );
}
