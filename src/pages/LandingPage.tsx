import React, { useState, useEffect } from 'react';
import {
  Leaf, ChevronRight, MessageSquare, Star, Shield, Brain, HeartPulse,
  Salad, Calendar, ArrowRight, CheckCircle2, Phone, Mail, MapPin,
  Stethoscope, Activity, Zap, Menu, X
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import './LandingPage.css';

const LandingPage: React.FC = () => {
  const { session } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const stats = [
    { value: '50K+', label: 'Active Users' },
    { value: '200+', label: 'Expert Doctors' },
    { value: '98%', label: 'Satisfaction Rate' },
    { value: '24/7', label: 'AI Support' },
  ];

  const services = [
    {
      icon: <Brain size={28} />,
      title: 'AI Health Bot',
      desc: 'Get instant, personalised Ayurvedic & modern-science answers to your health queries — anytime, anywhere.',
      tag: 'Free & Paid',
    },
    {
      icon: <Stethoscope size={28} />,
      title: 'Doctor Consultations',
      desc: 'Book one-on-one video or chat consultations with verified Ayurvedic and allopathic doctors.',
      tag: 'All Users',
    },
    {
      icon: <Salad size={28} />,
      title: 'Diet Planner',
      desc: 'AI-crafted daily meal plans aligned with your Prakriti (body type), health goals, and seasonal foods.',
      tag: 'Paid',
    },
    {
      icon: <HeartPulse size={28} />,
      title: 'Health Monitoring',
      desc: 'Track vitals, symptoms, and wellness metrics. Visualise your progress over time with smart dashboards.',
      tag: 'Paid',
    },
    {
      icon: <Shield size={28} />,
      title: 'Medicine Management',
      desc: 'Manage prescriptions, set reminders, and explore Ayurvedic herb information in our curated medicine database.',
      tag: 'Doctor & Paid',
    },
    {
      icon: <Activity size={28} />,
      title: 'Wellness Resources',
      desc: 'Access curated articles, yoga videos, meditation guides, and Ayurvedic recipes from certified practitioners.',
      tag: 'All Users',
    },
  ];

  const testimonials = [
    {
      name: 'Priya Sharma',
      role: 'Software Engineer, Delhi',
      text: 'NirogiTanman completely changed how I think about health. The AI bot suggested dietary changes that helped my chronic fatigue within weeks!',
      rating: 5,
      avatar: 'PS',
    },
    {
      name: 'Dr. Rajesh Nair',
      role: 'Ayurvedic Practitioner',
      text: 'The doctor dashboard is incredibly intuitive. I can manage all my patients, prescriptions, and consultations from one place. Highly recommended.',
      rating: 5,
      avatar: 'RN',
    },
    {
      name: 'Ankit Verma',
      role: 'Fitness Coach, Mumbai',
      text: "The personalised diet planner based on my Prakriti is brilliant. It's not just a diet — it's a lifestyle transformation tool.",
      rating: 5,
      avatar: 'AV',
    },
  ];

  const plans = [
    {
      name: 'Free',
      price: '₹0',
      period: 'forever',
      highlight: false,
      features: [
        'AI Chatbot (5 queries/day)',
        'Basic Health Articles',
        'Book Consultations',
        'Community Forum',
      ],
      cta: 'Get Started Free',
    },
    {
      name: 'Paid',
      price: '₹499',
      period: '/month',
      highlight: true,
      features: [
        'Unlimited AI Chatbot',
        'Personalised Diet Planner',
        'Health Monitoring Dashboard',
        'Priority Doctor Consultations',
        'Medicine Management',
        'Premium Resources Library',
      ],
      cta: 'Start Premium',
    },
    {
      name: 'Doctor',
      price: '₹999',
      period: '/month',
      highlight: false,
      features: [
        'Full Doctor Dashboard',
        'Patient Management System',
        'Prescription Tools',
        'Consultation Scheduling',
        'Medicine Database Access',
        'Analytics & Reports',
      ],
      cta: 'Join as Doctor',
    },
  ];

  return (
    <div className="landing">
      {/* ── NAVBAR ── */}
      <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="navbar-inner container">
          <div className="logo">
            <div className="logo-icon-wrap"><Leaf size={20} /></div>
            <span className="logo-text">NirogiTanman</span>
          </div>

          <nav className="nav-links">
            <a href="#home">Home</a>
            <a href="#services">Services</a>
            <a href="#about">About Us</a>
            <a href="#pricing">Pricing</a>
            <a href="#contact">Contact</a>
          </nav>

          <div className="nav-actions">
            {session ? (
              <Link to="/dashboard" className="btn btn-primary btn-sm">Go to Dashboard</Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
                <Link to="/signup" className="btn btn-primary btn-sm">Sign Up</Link>
              </>
            )}
          </div>

          <button className="hamburger" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {mobileOpen && (
          <div className="mobile-menu">
            <a href="#home" onClick={() => setMobileOpen(false)}>Home</a>
            <a href="#services" onClick={() => setMobileOpen(false)}>Services</a>
            <a href="#about" onClick={() => setMobileOpen(false)}>About Us</a>
            <a href="#pricing" onClick={() => setMobileOpen(false)}>Pricing</a>
            <a href="#contact" onClick={() => setMobileOpen(false)}>Contact</a>
            {session ? (
              <Link to="/dashboard" className="btn btn-primary" onClick={() => setMobileOpen(false)} style={{marginTop: '1rem'}}>
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline" style={{marginTop: '1rem'}} onClick={() => setMobileOpen(false)}>
                  Login
                </Link>
                <Link to="/signup" className="btn btn-primary" onClick={() => setMobileOpen(false)}>
                  Sign Up
                </Link>
              </>
            )}
          </div>
        )}
      </header>

      {/* ── HERO ── */}
      <section id="home" className="hero">
        <div className="hero-bg-orb orb-1" />
        <div className="hero-bg-orb orb-2" />

        <div className="hero-content container">
          <div className="hero-text fade-up">
            <div className="badge"><Zap size={14} /> AI-Powered Holistic Health</div>
            <h1 className="hero-title">
              Your Path to<br />
              <span className="gradient-text">Holistic Wellness</span><br />
              Starts Here
            </h1>
            <p className="hero-desc">
              Rooted in Ayurveda, enhanced by modern science, and personalised by AI —
              for a healthier, balanced, and happier you.
            </p>
            <div className="hero-btns">
              <Link to={session ? "/dashboard" : "/signup"} className="btn btn-primary btn-lg">
                Start Your Health Journey <ChevronRight size={20} />
              </Link>
              <Link to={session ? "/dashboard" : "/login"} className="btn btn-outline btn-lg">
                Talk to an Expert
              </Link>
            </div>

            <div className="hero-trust">
              <div className="trust-avatars">
                {['A','B','C','D'].map(l => (
                  <div className="trust-avatar" key={l}>{l}</div>
                ))}
              </div>
              <span><strong>50,000+</strong> people trust NirogiTanman</span>
            </div>
          </div>

          <div className="hero-image-col fade-up-2">
            <div className="hero-img-wrap float">
              <img
                src="https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=900&q=80"
                alt="Healthcare Professional"
                className="hero-img"
                width="900"
                height="1125"
                loading="eager"
                fetchPriority="high"
                style={{objectFit: 'cover', borderRadius: 'var(--r-xl)'}}
              />
              <div className="hero-card card-ai">
                <Brain size={18} className="card-icon" />
                <div>
                  <div className="card-label">AI Bot</div>
                  <div className="card-value">Available 24/7</div>
                </div>
              </div>
              <div className="hero-card card-consult">
                <Calendar size={18} className="card-icon" />
                <div>
                  <div className="card-label">Next Slot</div>
                  <div className="card-value">Today 3:00 PM</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="stats-bar">
        <div className="container stats-grid">
          {stats.map(s => (
            <div className="stat-item" key={s.label}>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── SERVICES ── */}
      <section id="services" className="section services-section">
        <div className="container">
          <div className="section-header text-center fade-up">
            <div className="section-tag">What We Offer</div>
            <h2 className="section-title">Comprehensive Health Services</h2>
            <p className="section-desc">
              From AI-driven insights to expert doctor consultations — everything you need
              for complete mind-body wellness.
            </p>
          </div>
          <div className="services-grid">
            {services.map(s => (
              <div className="card service-card" key={s.title}>
                <div className="service-icon">{s.icon}</div>
                <div className="service-tag badge">{s.tag}</div>
                <h3 className="service-title">{s.title}</h3>
                <p className="service-desc">{s.desc}</p>
                <a href="#" className="service-link">Learn more <ArrowRight size={16} /></a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ABOUT ── */}
      <section id="about" className="section about-section">
        <div className="container about-grid">
          <div className="about-img-col">
            <div className="about-img-wrap">
              <img
                src="https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=800&q=80"
                alt="Healthcare Technology"
                className="about-img"
                width="900"
                height="1125"
                loading="lazy"
                style={{ borderRadius: 'var(--r-lg)', objectFit: 'cover' }}
              />
              <div className="about-badge">
                <HeartPulse size={22} className="badge-ico" />
                <div>
                  <div className="badge-title">Holistic Approach</div>
                  <div className="badge-sub">Body · Mind · Spirit</div>
                </div>
              </div>
            </div>
          </div>
          <div className="about-content fade-up">
            <div className="section-tag">About NirogiTanman</div>
            <h2 className="section-title" style={{textAlign:'left', maxWidth:'100%'}}>
              Ancient Wisdom Meets<br />Modern Technology
            </h2>
            <p className="about-para">
              NirogiTanman was born from the belief that true health is holistic — it encompasses
              the body, mind, and spirit. We bridge the 5,000-year-old science of Ayurveda with
              cutting-edge AI to give you personalised, preventive, and curative health guidance.
            </p>
            <p className="about-para">
              Our platform connects you with certified Ayurvedic and allopathic doctors, provides
              AI-powered health assessments, creates customised diet and lifestyle plans, and
              helps you manage medicines — all in one place.
            </p>
            <ul className="about-checks">
              {[
                'AYUSH Ministry Aligned Practices',
                'Verified & Certified Doctors',
                'Science-backed AI Recommendations',
                'Private & Secure Health Records',
              ].map(item => (
                <li key={item}><CheckCircle2 size={18} className="check-ico" /> {item}</li>
              ))}
            </ul>
            <Link to={session ? "/dashboard" : "/login"} className="btn btn-primary">
              Our Story <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="section testimonials-section">
        <div className="container">
          <div className="section-header text-center fade-up">
            <div className="section-tag">Testimonials</div>
            <h2 className="section-title">Loved by Thousands</h2>
            <p className="section-desc">
              Real stories from real people who transformed their health with NirogiTanman.
            </p>
          </div>
          <div className="testimonials-grid">
            {testimonials.map(t => (
              <div className="card testimonial-card" key={t.name}>
                <div className="t-stars">
                  {Array.from({length: t.rating}).map((_,i) => (
                    <Star key={i} size={16} fill="#C8872A" stroke="none" />
                  ))}
                </div>
                <p className="t-text">"{t.text}"</p>
                <div className="t-author">
                  <div className="t-avatar">{t.avatar}</div>
                  <div>
                    <div className="t-name">{t.name}</div>
                    <div className="t-role">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section id="pricing" className="section pricing-section">
        <div className="container">
          <div className="section-header text-center fade-up">
            <div className="section-tag">Pricing</div>
            <h2 className="section-title">Simple, Transparent Pricing</h2>
            <p className="section-desc">
              Choose the plan that fits your health journey. No hidden fees, cancel anytime.
            </p>
          </div>
          <div className="pricing-grid">
            {plans.map(p => (
              <div className={`card pricing-card ${p.highlight ? 'highlighted' : ''}`} key={p.name}>
                {p.highlight && <div className="popular-tag">Most Popular</div>}
                <div className="plan-name">{p.name}</div>
                <div className="plan-price">{p.price}<span className="plan-period">{p.period}</span></div>
                <ul className="plan-features">
                  {p.features.map(f => (
                    <li key={f}><CheckCircle2 size={16} /> {f}</li>
                  ))}
                </ul>
                <Link
                  to={session ? "/dashboard" : "/signup"}
                  className={`btn ${p.highlight ? 'btn-primary' : 'btn-outline'} btn-full`}
                  style={{ display: 'inline-flex', justifyContent: 'center', boxSizing: 'border-box' }}
                >
                  {p.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CONTACT ── */}
      <section id="contact" className="section contact-section">
        <div className="container contact-grid">
          <div className="contact-info fade-up">
            <div className="section-tag">Contact Us</div>
            <h2 className="section-title" style={{textAlign:'left', maxWidth:'100%'}}>Get In Touch</h2>
            <p className="about-para">
              Have questions? Our team is here to help you start your wellness journey.
              Reach out anytime.
            </p>
            <div className="contact-items">
              <div className="contact-item"><Phone size={20} /> +91 98765 43210</div>
              <div className="contact-item"><Mail size={20} /> hello@nirogitanman.com</div>
              <div className="contact-item"><MapPin size={20} /> New Delhi, India</div>
            </div>
          </div>
          <form 
            className="card contact-form" 
            onSubmit={e => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const subject = encodeURIComponent('Inquiry from NirogiTanman');
              const body = encodeURIComponent(`Name: ${formData.get('fname')} ${formData.get('lname')}\nEmail: ${formData.get('email')}\n\nMessage:\n${formData.get('message')}`);
              window.location.href = `mailto:hello@nirogitanman.com?subject=${subject}&body=${body}`;
            }}
          >
            <h3 style={{marginBottom:'1.5rem'}}>Send Us a Message</h3>
            <div className="form-row">
              <div className="form-group">
                <label>First Name</label>
                <input type="text" name="fname" placeholder="Rahul" className="form-input" required />
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input type="text" name="lname" placeholder="Sharma" className="form-input" required />
              </div>
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" name="email" placeholder="rahul@example.com" className="form-input" required />
            </div>
            <div className="form-group">
              <label>Message</label>
              <textarea name="message" placeholder="How can we help you?" className="form-input form-textarea" rows={4} required />
            </div>
            <button className="btn btn-primary btn-full" type="submit">
              Send Message <ArrowRight size={18} />
            </button>
          </form>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <div className="logo">
              <div className="logo-icon-wrap"><Leaf size={18} /></div>
              <span className="logo-text">NirogiTanman</span>
            </div>
            <p className="footer-tagline">Your AI-powered partner in holistic health and wellness.</p>
          </div>
          <div className="footer-links">
            <div className="footer-col">
              <h4>Platform</h4>
              <a href="#services">Services</a>
              <a href="#pricing">Pricing</a>
              <Link to="/dashboard">Dashboard</Link>
            </div>
            <div className="footer-col">
              <h4>Company</h4>
              <a href="#about">About Us</a>
              <a href="#contact">Contact</a>
              <a href="#">Careers</a>
            </div>
            <div className="footer-col">
              <h4>Legal</h4>
              <a href="#">Privacy Policy</a>
              <a href="#">Terms of Service</a>
              <a href="#">Cookie Policy</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom container">
          <span>© 2025 NirogiTanman. All rights reserved.</span>
          <span>Made with ❤️ in India</span>
        </div>
      </footer>

      {/* Floating chat */}
      <Link to="/dashboard" className="floating-chat" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <MessageSquare size={24} />
      </Link>
    </div>
  );
};

export default LandingPage;
