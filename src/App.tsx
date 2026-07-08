import { useState, useEffect } from 'react';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import AuthModal from './components/AuthModal';
import { supabase } from './lib/supabaseClient';
import './App.css';

export type UserRole = 'guest' | 'doctor' | 'free' | 'paid';

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [role, setRole] = useState<UserRole>('guest');
  const [activePage, setActivePage] = useState('overview');
  const [authOpen, setAuthOpen] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    const onChange = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onChange);
    return () => window.removeEventListener('popstate', onChange);
  }, []);

  // Restore an existing Supabase session on page load/refresh,
  // and keep role in sync if the user logs in/out in another tab.
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        const restoredRole = (session.user.user_metadata?.role as UserRole) || 'free';
        setRole(restoredRole);
        if (window.location.pathname === '/') {
          navigate('/dashboard');
        }
      }
      setCheckingSession(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const newRole = (session.user.user_metadata?.role as UserRole) || 'free';
        setRole(newRole);
        navigate('/dashboard');
      } else {
        setRole('guest');
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const navigate = (p: string) => {
    window.history.pushState({}, '', p);
    setPath(p);
  };

  const handleLogin = (r: 'doctor' | 'free' | 'paid') => {
    setRole(r);
    setAuthOpen(false);
    navigate('/dashboard');
    setActivePage('overview');
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setRole('guest');
    navigate('/');
  };

  // Avoid a flash of the landing page while we check for an existing session.
  if (checkingSession) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '100vh', fontFamily: 'sans-serif', color: '#5C6B5D'
      }}>
        Loading…
      </div>
    );
  }

  if (path.startsWith('/dashboard')) {
    return (
      <Dashboard
        role={role}
        activePage={activePage}
        onPageChange={setActivePage}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <>
      <LandingPage onOpenAuth={() => setAuthOpen(true)} />
      {authOpen && (
        <AuthModal
          onClose={() => setAuthOpen(false)}
          onLogin={handleLogin}
        />
      )}
    </>
  );
}

export default App;
