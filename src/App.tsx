import { useState, useEffect } from 'react';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import AuthModal from './components/AuthModal';
import './App.css';

export type UserRole = 'guest' | 'doctor' | 'free' | 'paid';

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [role, setRole] = useState<UserRole>('guest');
  const [activePage, setActivePage] = useState('overview');
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    const onChange = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onChange);
    return () => window.removeEventListener('popstate', onChange);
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

  const handleLogout = () => {
    setRole('guest');
    navigate('/');
  };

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
   

