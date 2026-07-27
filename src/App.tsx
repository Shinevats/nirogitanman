import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import PrakritiQuiz from './pages/PrakritiQuiz';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import FloatingChat from './components/FloatingChat';
import { useAuth } from './hooks/useAuth';
import './App.css';
import { supabase } from './lib/supabaseClient';

export type UserRole = 'guest' | 'doctor' | 'free' | 'paid';

function App() {
  const { session, role, loading, signOut } = useAuth();
  const [needsQuiz, setNeedsQuiz] = useState(false);
  const [activePage, setActivePage] = useState(() => new URLSearchParams(window.location.search).get('page') || 'overview');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const page = new URLSearchParams(location.search).get('page');
    if (page) setActivePage(page);
  }, [location.search]);

  useEffect(() => {
    if (session?.user && role !== 'guest' && role !== 'doctor') {
      supabase.from('profiles').select('prakriti_type').eq('id', session.user.id).single()
        .then(({ data }) => {
          setNeedsQuiz(!data?.prakriti_type);
        });
    } else {
      setNeedsQuiz(false);
    }
  }, [session, role]);

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '100vh', fontFamily: 'sans-serif', color: '#5C6B5D'
      }}>
        Loading…
      </div>
    );
  }

  const DashboardWrapper = () => {
    if (!session) return <Navigate to="/login" replace />;
    
    if (needsQuiz) {
      return (
        <PrakritiQuiz 
          role={role} 
          onComplete={() => {
            setNeedsQuiz(false);
            navigate('/dashboard');
          }} 
        />
      );
    }
    
    return (
      <Dashboard
        role={role}
        activePage={activePage}
        onPageChange={(p) => {
          setActivePage(p);
          navigate(`/dashboard?page=${p}`, { replace: true });
        }}
        onLogout={handleLogout}
      />
    );
  };

  return (
    <>
      <div className="ambient-orbs">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/dashboard" element={<DashboardWrapper />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <FloatingChat />
    </>
  );
}

export default App;
