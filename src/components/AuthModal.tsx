import React from 'react';
import { X, Mail, Stethoscope, User, Crown } from 'lucide-react';
import './AuthModal.css';

interface Props {
  onClose: () => void;
  onLogin: (role: 'doctor' | 'free' | 'paid') => void;
}

const AuthModal: React.FC<Props> = ({ onClose, onLogin }) => {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <button className="modal-close" onClick={onClose}><X size={22} /></button>

        <div className="modal-logo">🌿</div>
        <h2 className="modal-title">Welcome to NirogiTanman</h2>
        <p className="modal-sub">Login or sign up to continue your holistic health journey.</p>

        <div className="auth-socials">
          <button className="social-btn" onClick={() => onLogin('free')}>
            <Mail size={18}/> Continue with Google
          </button>
          <button className="social-btn" onClick={() => onLogin('free')}>
            <Mail size={18}/> Continue with Email
          </button>
        </div>

        <div className="modal-divider"><span>— or choose a demo role —</span></div>

        <div className="role-btns">
          <button className="role-btn doctor-btn" onClick={() => onLogin('doctor')}>
            <Stethoscope size={18}/> Login as Doctor
          </button>
          <button className="role-btn free-btn" onClick={() => onLogin('free')}>
            <User size={18}/> Login as Free User
          </button>
          <button className="role-btn paid-btn" onClick={() => onLogin('paid')}>
            <Crown size={18}/> Login as Paid User
          </button>
        </div>

        <p className="modal-footnote">By continuing, you agree to our <a href="#">Terms</a> and <a href="#">Privacy Policy</a>.</p>
      </div>
    </div>
  );
};

export default AuthModal;
