import { useState, useEffect } from 'react';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import AuthModal from './components/AuthModal';
import PrakritiQuiz from './pages/PrakritiQuiz';
import { supabase } from './lib/supabaseClient';
import FloatingChat from './components/FloatingChat';
import './App.css';

export type UserRole = 'guest' | 'doctor' | 'free' | 'paid';

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [role, setRole] = useState<UserRole>('guest');
  const [activePage, setActivePage] = useState(() => new URLSearchParams(window.location.search).get('page') || 'overview');
  const [authOpen, setAuthOpen] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [needsQuiz, setNeedsQuiz] = useState(false);

  useEffect(() => {
    const onChange = () => {
      setPath(window.location.pathname);
      const page = new URLSearchParams(window.location.search).get('page');
      if (page) setActivePage(page);
    };
    window.addEventListener('popstate', onChange);
    return () => window.removeEventListener('popstate', onChange);
  }, []);

  // Restore an existing Supabase session on page load/refresh,
  // and keep role in sync if the user logs in/out in another tab.
  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        // Read role from profiles table (source of truth), fallback to user_metadata
        const { data: profile } = await supabase.from('profiles').select('role, prakriti_type').eq('id', session.user.id).single();
        const restoredRole: UserRole = (profile?.role as UserRole) || (session.user.user_metadata?.role as UserRole) || 'free';
        setRole(restoredRole);
        if (restoredRole !== 'doctor' && restoredRole !== 'guest') {
          if (!profile?.prakriti_type) setNeedsQuiz(true);
        }
        if (window.location.pathname === '/') {
          navigate(`/dashboard?page=${activePage}`);
        }
      }
      setCheckingSession(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        // Read role from DB profiles table on every auth state change
        const { data: profile } = await supabase.from('profiles').select('role, prakriti_type').eq('id', session.user.id).single();
        const newRole: UserRole = (profile?.role as UserRole) || (session.user.user_metadata?.role as UserRole) || 'free';
        setRole(newRole);
        if (newRole !== 'doctor' && newRole !== 'guest') {
          if (!profile?.prakriti_type) setNeedsQuiz(true); else setNeedsQuiz(false);
        }
        navigate(`/dashboard?page=overview`);
      } else {
        setRole('guest');
        setNeedsQuiz(false);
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
    if (r !== 'doctor') {
      // For demo buttons, we'll just show the dashboard immediately, 
      // but real auth will trigger onAuthStateChange which checks quiz status.
      if (r === 'free' || r === 'paid') setNeedsQuiz(true); // Demo mode forces quiz if not logged in
    }
    navigate('/dashboard?page=overview');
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
    if (needsQuiz) {
      return (
        <>
          <div className="ambient-orbs">
            <div className="orb orb-1"></div>
            <div className="orb orb-2"></div>
            <div className="orb orb-3"></div>
          </div>
          <PrakritiQuiz 
            role={role} 
            onComplete={() => {
              setNeedsQuiz(false);
              navigate('/dashboard');
            }} 
          />
          <FloatingChat />
        </>
      );
    }

    return (
      <>
        <div className="ambient-orbs">
          <div className="orb orb-1"></div>
          <div className="orb orb-2"></div>
          <div className="orb orb-3"></div>
        </div>
        <Dashboard
          role={role}
          activePage={activePage}
          onPageChange={(p) => {
            setActivePage(p);
            window.history.pushState({}, '', `/dashboard?page=${p}`);
          }}
          onLogout={handleLogout}
        />
        <FloatingChat />
      </>
    );
  }

  return (
    <>
      <div className="ambient-orbs">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>
      <LandingPage onOpenAuth={() => setAuthOpen(true)} />
      {authOpen && (
        <AuthModal
          onClose={() => setAuthOpen(false)}
          onLogin={handleLogin}
        />
      )}
      <FloatingChat />
    </>
  );
}

export default App;
