import React, { useState } from 'react';
import { X, Mail, Stethoscope, User, Crown, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import './AuthModal.css';

type Role = 'doctor' | 'free' | 'paid';

interface Props {
  onClose: () => void;
  onLogin: (role: Role) => void;
}

const AuthModal: React.FC<Props> = ({ onClose, onLogin }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('free');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogle = async () => {
    setError(null);
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
    if (oauthError) setError(oauthError.message);
    // Supabase redirects the browser on success, so no onLogin() call here.
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (mode === 'signup') {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { role } },
      });
      setLoading(false);
      if (signUpError) return setError(signUpError.message);
      if (data.user) onLogin(role);
    } else {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      setLoading(false);
      if (signInError) return setError(signInError.message);
      const loggedInRole = (data.user?.user_metadata?.role as Role) || 'free';
      onLogin(loggedInRole);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <button className="modal-close" onClick={onClose}><X size={22} /></button>

        <div className="modal-logo">🌿</div>
        <h2 className="modal-title">Welcome to NirogiTanman</h2>
        <p className="modal-sub">
          {mode === 'login' ? 'Log in to continue your holistic health journey.' : 'Create an account to get started.'}
        </p>

        <div className="auth-socials">
          <button className="social-btn" onClick={handleGoogle} type="button">
            <Mail size={18}/> Continue with Google
          </button>
        </div>

        <div className="modal-divider"><span>— or use email —</span></div>

        <form onSubmit={handleEmailAuth} className="auth-email-form">
          <input
            type="email"
            required
            placeholder="you@example.com"
            className="form-input"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Password (min. 6 characters)"
            className="form-input"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />

          {mode === 'signup' && (
            <div className="role-select-row">
              <label><input type="radio" name="role" checked={role === 'free'} onChange={() => setRole('free')} /> Free User</label>
              <label><input type="radio" name="role" checked={role === 'paid'} onChange={() => setRole('paid')} /> Paid User</label>
              <label><input type="radio" name="role" checked={role === 'doctor'} onChange={() => setRole('doctor')} /> Doctor</label>
            </div>
          )}

          {error && <p className="auth-error">{error}</p>}

          <button className="btn btn-primary btn-full" type="submit" disabled={loading}>
            {loading ? <Loader2 size={18} className="spin" /> : mode === 'login' ? 'Log In' : 'Sign Up'}
          </button>
        </form>

        <p className="modal-switch">
          {mode === 'login' ? (
            <>Don't have an account? <button type="button" onClick={() => setMode('signup')}>Sign up</button></>
          ) : (
            <>Already have an account? <button type="button" onClick={() => setMode('login')}>Log in</button></>
          )}
        </p>

        {import.meta.env.DEV && (
          <>
            <div className="modal-divider"><span>— 🧪 Dev only: demo roles (no account) —</span></div>

            <div className="role-btns">
              <button className="role-btn doctor-btn" onClick={() => onLogin('doctor')} type="button">
                <Stethoscope size={18}/> Demo as Doctor
              </button>
              <button className="role-btn free-btn" onClick={() => onLogin('free')} type="button">
                <User size={18}/> Demo as Free User
              </button>
              <button className="role-btn paid-btn" onClick={() => onLogin('paid')} type="button">
                <Crown size={18}/> Demo as Paid User
              </button>
            </div>
          </>
        )}

        <p className="modal-footnote">By continuing, you agree to our <a href="#">Terms</a> and <a href="#">Privacy Policy</a>.</p>
      </div>
    </div>
  );
};

export default AuthModal;
