import React, { useState, useEffect } from 'react';
import {
  Leaf, LayoutDashboard, Calendar, MessageCircle, Salad,
  Pill, FileText, Settings, LogOut, Users, Activity, Brain,
  ChevronRight, Bell, Search, TrendingUp,
  Clock, AlertCircle, HeartPulse,
  Send, Plus, ShoppingCart, Video
} from 'lucide-react';
import { type UserRole } from '../App';
import { db, type Doctor, type Appointment } from '../lib/db';
import { supabase } from '../lib/supabaseClient';
import { askGemini } from '../lib/gemini';
import './Dashboard.css';

interface Props {
  role: UserRole;
  activePage: string;
  onPageChange: (p: string) => void;
  onLogout: () => void;
}

/* ── OVERVIEW PAGE ── */
const OverviewPage: React.FC<{role: UserRole, onPageChange: (p: string) => void}> = ({ role, onPageChange }) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [statsData, setStatsData] = useState({ consults: 0, daysActive: 1 });

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        db.getMyAppointments(session.user.id, role).then(appts => {
          setAppointments(appts);
          setStatsData(prev => ({ ...prev, consults: appts.length }));
        });
        
        // Calculate days active
        const created = new Date(session.user.created_at);
        const days = Math.max(1, Math.floor((Date.now() - created.getTime()) / (1000 * 3600 * 24)));
        setStatsData(prev => ({ ...prev, daysActive: days }));
      }
    });
  }, [role]);

  const doctorStats = [
    { label: 'Total Patients', value: '128', icon: <Users size={22}/>, color: '#3D6B35', bg: '#E8F0E6' },
    { label: "Today's Consults", value: statsData.consults.toString(), icon: <Calendar size={22}/>, color: '#1D6FA4', bg: '#E3F2FD' },
    { label: 'Pending Reports', value: '5', icon: <AlertCircle size={22}/>, color: '#C8872A', bg: '#FDF3E3' },
    { label: 'Avg. Rating', value: '4.9★', icon: <HeartPulse size={22}/>, color: '#9B59B6', bg: '#F5EEF8' },
  ];
  const userStats = [
    { label: 'Health Score', value: '78/100', icon: <Activity size={22}/>, color: '#3D6B35', bg: '#E8F0E6' },
    { label: 'Consultations', value: statsData.consults.toString(), icon: <Calendar size={22}/>, color: '#1D6FA4', bg: '#E3F2FD' },
    { label: 'AI Chat Sessions', value: '12', icon: <Brain size={22}/>, color: '#C8872A', bg: '#FDF3E3' },
    { label: 'Days Active', value: statsData.daysActive.toString(), icon: <TrendingUp size={22}/>, color: '#9B59B6', bg: '#F5EEF8' },
  ];
  const stats = role === 'doctor' ? doctorStats : userStats;

  const healthTips = [
    { title: 'Morning Routine', desc: 'Start with warm lemon water and 10 min yoga for best results.', icon: '🌅' },
    { title: 'Seasonal Diet', desc: 'Include turmeric and ginger in monsoon meals to boost immunity.', icon: '🍋' },
    { title: 'Sleep Hygiene', desc: 'Practice Shirodhara technique — gentle head massage before sleep.', icon: '🌙' },
  ];

  return (
    <div className="page-content">
      <div className="page-title-row">
        <div>
          <h1 className="page-title">
            {role === 'doctor' ? 'Doctor Dashboard' : 'My Wellness Hub'}
          </h1>
          <p className="page-sub">
            {role === 'doctor'
              ? 'Manage your patients and consultations'
              : 'Your personalised health overview'}
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => onPageChange('consultations')}>
          {role === 'doctor' ? <><Plus size={16}/> New Consultation</> : <><Plus size={16}/> Book Consultation</>}
        </button>
      </div>

      <div className="stats-row">
        {stats.map(s => (
          <div className="stat-card" key={s.label}>
            <div className="stat-icon" style={{background: s.bg, color: s.color}}>{s.icon}</div>
            <div className="stat-info">
              <div className="stat-num">{s.value}</div>
              <div className="stat-lbl">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        <div className="dash-card">
          <div className="dash-card-header">
            <h3>Today's Appointments</h3>
            <span className="view-all">View all <ChevronRight size={14}/></span>
          </div>
          <div className="appt-list">
            {appointments.slice(0, 4).map(a => {
              const displayName = role === 'doctor' ? a.profiles?.full_name || 'Patient' : a.doctors?.name || 'Doctor';
              const displayTime = new Date(a.appointment_date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
              return (
                <div className="appt-item" key={a.id}>
                  <div className="appt-avatar">{displayName.charAt(0)}</div>
                  <div className="appt-info">
                    <div className="appt-name">{displayName}</div>
                    <div className="appt-meta"><Clock size={12}/> {displayTime} · {a.type}</div>
                  </div>
                  <span className={`status-badge status-${a.status}`}>{a.status}</span>
                </div>
              );
            })}
            {appointments.length === 0 && <div style={{color: '#666', fontSize:'0.9rem'}}>No appointments today.</div>}
          </div>
        </div>

        <div className="dash-card">
          <div className="dash-card-header">
            <h3>Daily Health Tips</h3>
          </div>
          <div className="tips-list">
            {healthTips.map(t => (
              <div className="tip-item" key={t.title}>
                <span className="tip-emoji">{t.icon}</span>
                <div>
                  <div className="tip-title">{t.title}</div>
                  <div className="tip-desc">{t.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="dash-card health-chart-card">
          <div className="dash-card-header">
            <h3>Weekly Health Activity</h3>
          </div>
          <div className="chart-bars">
            {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((day, i) => {
              const heights = [60, 85, 45, 95, 70, 55, 80];
              return (
                <div className="chart-bar-col" key={day}>
                  <div className="chart-bar" style={{height: `${heights[i]}%`}} />
                  <span className="chart-label">{day}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── AI CHATBOT PAGE ── */
const ChatbotPage: React.FC = () => {
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Namaste! 🌿 I am NirogiBot, your AI wellness companion. How can I help you today? You can ask me about Ayurvedic remedies, diet tips, symptoms, or general health queries.' },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);

  const suggestions = [
    'What are the benefits of Ashwagandha?',
    'Suggest a diet for Vata Prakriti',
    'Home remedies for cold & cough',
    'What yoga poses help with stress?',
  ];




  const sendMessage = async (text: string = input) => {
    if (!text.trim()) return;
    const userMsg = { from: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setTyping(true);

    try {
      const response = await askGemini(text, `Prakriti: unknown`); // Ideally pass real prakriti
      setMessages(prev => [...prev, { from: 'bot', text: response }]);
      
      // Save to db
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        await db.saveRecommendation(session.user.id, text, response);
      }
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { from: 'bot', text: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setTyping(false);
    }
  };

  return (
    <div className="page-content">
      <div className="page-title-row">
        <div>
          <h1 className="page-title">AI Health Assistant</h1>
          <p className="page-sub">Ask questions, get remedies, and learn about Ayurveda</p>
        </div>
        <div className="status-pill online"><div className="meal-dot" style={{display:'inline-block',marginRight:5}}/> Online</div>
      </div>
      
      <div style={{background:'#FEF2F2',color:'#991B1B',padding:'1rem',borderRadius:'var(--r-md)',marginBottom:'1.5rem',fontSize:'0.85rem',border:'1px solid #FEE2E2'}}>
        <strong>Disclaimer:</strong> NirogiBot provides general wellness information only. It is not a substitute for professional medical advice, diagnosis, or treatment.
      </div>

      <div className="chatbot-layout">
        <div className="chat-sidebar">
          <h4 className="chat-sidebar-title">Try asking:</h4>
          {suggestions.map(s => (
            <button key={s} className="suggestion-chip" onClick={() => sendMessage(s)}>{s}</button>
          ))}
          <div className="chat-sidebar-info">
            <Brain size={18}/> <span>Responses are AI-generated. Always consult a doctor for medical advice.</span>
          </div>
        </div>

        <div className="chat-main">
          <div className="chat-messages">
            {messages.map((m, i) => (
              <div key={i} className={`chat-bubble ${m.from === 'user' ? 'user-bubble' : 'bot-bubble'}`}>
                {m.from === 'bot' && <div className="bot-avatar"><Leaf size={16}/></div>}
                <div className="bubble-text">{m.text}</div>
              </div>
            ))}
            {typing && (
              <div className="chat-bubble bot-bubble">
                <div className="bot-avatar"><Leaf size={16}/></div>
                <div className="bubble-text typing-indicator"><span/><span/><span/></div>
              </div>
            )}
          </div>

          <div className="chat-input-row">
            <input
              className="chat-input"
              placeholder="Ask about health, Ayurveda, diet, remedies..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMessage()}
            />
            <button className="send-btn" onClick={() => sendMessage()}>
              <Send size={20}/>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── CONSULTATIONS PAGE ── */
const ConsultationsPage: React.FC<{role: UserRole}> = ({ role }) => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [myConsults, setMyConsults] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeVideoCall, setActiveVideoCall] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.user) return;

        const docs = await db.getDoctors();
        setDoctors(docs);

        const consults = await db.getMyAppointments(session.user.id, role);
        setMyConsults(consults);
      } catch (err) {
        console.error('Error fetching consultations:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [role]);

  const handleBook = async (docId: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return alert('Please login to book');
      // Simple mockup date tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      await db.bookAppointment(session.user.id, docId, tomorrow, 'Video Call');
      alert('Booked successfully!');
      // Refresh
      const consults = await db.getMyAppointments(session.user.id, role);
      setMyConsults(consults);
    } catch (err) {
      console.error(err);
      alert('Failed to book');
    }
  };

  if (activeVideoCall) {
    return (
      <div className="page-content" style={{height: '100%', display: 'flex', flexDirection: 'column'}}>
        <div className="page-title-row">
          <div>
            <h1 className="page-title">Live Video Consultation</h1>
            <p className="page-sub">Secure WebRTC connection via Jitsi</p>
          </div>
          <button className="btn btn-outline" onClick={() => setActiveVideoCall(null)} style={{color: '#DC2626', borderColor: '#DC2626'}}>
            Leave Call
          </button>
        </div>
        <div style={{flex: 1, minHeight: '500px', borderRadius: 'var(--r-lg)', overflow: 'hidden', border: '1px solid var(--glass-border)', boxShadow: 'var(--glass-shadow)'}}>
          <iframe 
            src={`https://meet.jit.si/nirogitanman-consult-${activeVideoCall}`}
            style={{width: '100%', height: '100%', border: 'none'}}
            allow="camera; microphone; fullscreen; display-capture"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="page-title-row">
        <div>
          <h1 className="page-title">{role === 'doctor' ? 'Doctor Consultations' : 'Consultations'}</h1>
          <p className="page-sub">
            {role === 'doctor'
              ? 'Manage patient appointments and schedule'
              : 'Book expert consultations or manage your schedule'}
          </p>
        </div>
      </div>

      {loading ? (
        <div style={{padding: '2rem'}}>Loading...</div>
      ) : (
        <div className="consult-tabs">
          <div className="section-tag" style={{marginBottom:'1.5rem'}}>Available Doctors</div>
          <div className="doctors-grid">
            {doctors.map(d => (
              <div className="doctor-card" key={d.id}>
                <div className="doc-header">
                  <div className="doc-avatar">{d.avatar_initials}</div>
                  <div>
                    <div className="doc-name">{d.name}</div>
                    <div className="doc-spec">{d.specialization}</div>
                  </div>
                </div>
                <div className="doc-meta">
                  <span><Clock size={14}/> {d.experience}</span>
                  <span>⭐ {d.rating}</span>
                  <span className="avail-pill">✓ {d.availability}</span>
                </div>
                <button className="btn btn-primary btn-full" onClick={() => handleBook(d.id)}>
                  {role === 'doctor' ? 'Start Consult' : 'Book Now'}
                </button>
              </div>
            ))}
          </div>

          <div className="section-tag" style={{margin:'2.5rem 0 1.5rem'}}>My Consultations</div>
          <div className="consult-table">
            {myConsults.map(c => {
              const displayDate = new Date(c.appointment_date).toLocaleDateString();
              const displayName = role === 'doctor' ? c.profiles?.full_name || 'Patient' : c.doctors?.name;
              return (
                <div className="consult-row" key={c.id}>
                  <div className="consult-doc">{displayName}</div>
                  <div className="consult-date"><Clock size={14}/> {displayDate}</div>
                  <div className="consult-type">{c.type}</div>
                  <span className={`status-badge status-${c.status}`}>{c.status}</span>
                  <button className="btn btn-primary btn-sm-2" style={{marginLeft: 'auto'}} onClick={() => setActiveVideoCall(c.id)}>
                    <Video size={14}/> Join Video Call
                  </button>
                </div>
              );
            })}
            {myConsults.length === 0 && <div style={{padding: '1rem', color: '#666'}}>No consultations yet.</div>}
          </div>
        </div>
      )}
    </div>
  );
};

/* ── DIET PLANNER PAGE ── */
const DietPlannerPage: React.FC = () => {
  const [prakriti, setPrakriti] = useState('Vata-Pitta');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        db.getProfile(session.user.id).then(prof => {
          if (prof.prakriti_type) setPrakriti(prof.prakriti_type);
        });
      }
    });
  }, []);

  const getMealsForPrakriti = (type: string) => {
    const isVata = type.toLowerCase().includes('vata');
    const isKapha = type.toLowerCase().includes('kapha');
    
    if (isVata) {
      return {
        Breakfast: [
          { name: 'Warm lemon water', cal: 5, note: 'Empty stomach' },
          { name: 'Oats with dates & ghee', cal: 320, note: 'Grounding energy' },
        ],
        Lunch: [
          { name: 'Brown rice (1 cup)', cal: 216, note: 'Complex carbs' },
          { name: 'Moong dal stew', cal: 180, note: 'Warm & nourishing' },
        ],
        Dinner: [
          { name: 'Khichdi (rice + dal)', cal: 340, note: 'Easy to digest' },
          { name: 'Warm turmeric milk', cal: 120, note: 'Anti-inflammatory' },
        ]
      };
    }
    
    if (isKapha) {
      return {
        Breakfast: [
          { name: 'Warm ginger tea', cal: 5, note: 'Stimulate digestion' },
          { name: 'Light millet porridge', cal: 200, note: 'Low glycemic' },
        ],
        Lunch: [
          { name: 'Quinoa (1 cup)', cal: 220, note: 'Light grains' },
          { name: 'Spicy lentil soup', cal: 150, note: 'Boost metabolism' },
        ],
        Dinner: [
          { name: 'Steamed greens', cal: 60, note: 'Light on stomach' },
          { name: 'Clear vegetable broth', cal: 80, note: 'Easy to digest' },
        ]
      };
    }

    // Default (Pitta)
    return {
      Breakfast: [
        { name: 'Cooling coconut water', cal: 45, note: 'Hydrating' },
        { name: 'Fresh sweet fruits', cal: 150, note: 'Cooling energy' },
      ],
      Lunch: [
        { name: 'Basmati rice (1 cup)', cal: 205, note: 'Cooling grain' },
        { name: 'Cucumber & mint salad', cal: 80, note: 'Raw and fresh' },
      ],
      Dinner: [
        { name: 'Mild vegetable curry', cal: 240, note: 'Not too spicy' },
        { name: 'Rose petal milk', cal: 140, note: 'Calming' },
      ]
    };
  };

  const meals = getMealsForPrakriti(prakriti);
  const totalCal = Object.values(meals).flat().reduce((s, m) => s + m.cal, 0);

  return (
    <div className="page-content">
      <div className="page-title-row">
        <div>
          <h1 className="page-title">AI Diet Planner</h1>
          <p className="page-sub">Personalised meal plan based on your {prakriti} Prakriti</p>
        </div>
        <div className="cal-summary">
          <span className="cal-num">{totalCal}</span>
          <span className="cal-lbl">kcal today</span>
        </div>
      </div>

      <div className="prakriti-banner">
        <span>🌿 Your Prakriti: <strong>{prakriti}</strong></span>
        <span>🌡️ Season: <strong>Monsoon</strong></span>
        <span>🎯 Goal: <strong>Balance & Wellness</strong></span>
      </div>

      <div className="meals-grid">
        {Object.entries(meals).map(([meal, items]) => (
          <div className="meal-card" key={meal}>
            <div className="meal-header">
              <h3>{meal}</h3>
              <span className="meal-cal">{items.reduce((s,i)=>s+i.cal,0)} kcal</span>
            </div>
            {items.map(item => (
              <div className="meal-item" key={item.name}>
                <div className="meal-dot" />
                <div className="meal-info">
                  <span className="meal-name">{item.name}</span>
                  <span className="meal-note">{item.note}</span>
                </div>
                <span className="meal-item-cal">{item.cal} cal</span>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="diet-notes-card">
        <h3>🌿 Ayurvedic Guidelines for Today</h3>
        <ul>
          <li>Eat your largest meal between 12–2 PM when Agni (digestive fire) is strongest</li>
          <li>Avoid ice-cold drinks — opt for warm or room-temperature water</li>
          <li>Practice 5 min of mindful eating — no screens during meals</li>
          <li>Add a pinch of rock salt and cumin to your meals for better digestion</li>
        </ul>
      </div>
    </div>
  );
};

/* ── MEDICINE PAGE ── */
const MedicinePage: React.FC<{role: UserRole}> = ({ role }) => {
  const [medicines, setMedicines] = useState<any[]>([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        db.getPrescriptions(session.user.id, role).then(setMedicines);
      }
    });
  }, [role]);

  const herbs = [
    { name: 'Turmeric (Haldi)', uses: 'Anti-inflammatory, antioxidant, immunity', emoji: '🟡' },
    { name: 'Neem', uses: 'Blood purifier, antibacterial, skin health', emoji: '🌿' },
    { name: 'Amla (Indian Gooseberry)', uses: 'Vitamin C, hair health, immunity', emoji: '🟢' },
    { name: 'Giloy (Guduchi)', uses: 'Fever, immunity, chronic conditions', emoji: '🍃' },
    { name: "Shatavari", uses: "Women's health, hormonal balance", emoji: '🌺' },
    { name: 'Moringa', uses: 'Nutrition, energy, anti-inflammatory', emoji: '🌱' },
  ];

  return (
    <div className="page-content">
      <div className="page-title-row">
        <div>
          <h1 className="page-title">Medicine Management</h1>
          <p className="page-sub">Track prescriptions and explore Ayurvedic herbs</p>
        </div>
        <button className="btn btn-primary"><Plus size={16}/> Add Medicine</button>
      </div>

      <div style={{background:'#FEF2F2',color:'#991B1B',padding:'1rem',borderRadius:'var(--r-md)',marginBottom:'1.5rem',fontSize:'0.85rem',border:'1px solid #FEE2E2'}}>
        <strong>Disclaimer:</strong> Dosages listed are for educational reference only. Always consult a qualified practitioner before starting any supplement or herbal remedy.
      </div>

      <div className="section-tag">Current Prescriptions</div>
      <div className="medicine-table">
        <div className="medicine-header">
          <span>Medicine</span><span>Type</span><span>Dosage</span><span>Timing</span><span>Status</span>
        </div>
        {medicines.map(m => (
          <div className="medicine-row" key={m.id}>
            <span className="med-name">{m.medicine_name}</span>
            <span className="med-type-badge">{m.type}</span>
            <span>{m.dosage}</span>
            <span className="med-time"><Clock size={13}/> {m.timing}</span>
            <span className={`status-badge status-${m.status}`}>{m.status}</span>
          </div>
        ))}
        {medicines.length === 0 && <div style={{padding:'1rem', color:'#666'}}>No active prescriptions found.</div>}
      </div>

      <div className="section-tag" style={{margin:'2.5rem 0 1.5rem'}}>Ayurvedic Herb Library</div>
      <div className="herbs-grid">
        {herbs.map(h => (
          <div className="herb-card" key={h.name}>
            <span className="herb-emoji">{h.emoji}</span>
            <div className="herb-name">{h.name}</div>
            <div className="herb-uses">{h.uses}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ── PHARMACY PAGE ── */
const PharmacyPage: React.FC = () => {
  const [cart, setCart] = useState<string[]>([]);
  const [checkingOut, setCheckingOut] = useState(false);

  const products = [
    { id: 'p1', name: 'Organic Ashwagandha Root Powder', price: '₹450', desc: 'Stress relief & vitality booster.', emoji: '🌿', stock: true },
    { id: 'p2', name: 'Triphala Churna', price: '₹280', desc: 'Natural digestive tonic.', emoji: '🍃', stock: true },
    { id: 'p3', name: 'Brahmi Vati', price: '₹350', desc: 'Brain health and memory support.', emoji: '🧠', stock: true },
    { id: 'p4', name: 'Chyawanprash (Sugar-Free)', price: '₹550', desc: 'Immunity booster for all ages.', emoji: '🍯', stock: true },
    { id: 'p5', name: 'Pure Shilajit Resin', price: '₹1200', desc: 'Strength and stamina enhancer.', emoji: '⛰️', stock: false },
    { id: 'p6', name: 'Kumkumadi Tailam', price: '₹890', desc: 'Ayurvedic face oil for glowing skin.', emoji: '✨', stock: true },
  ];

  if (checkingOut) {
    return (
      <div className="page-content" style={{textAlign: 'center', padding: '4rem 2rem'}}>
        <div style={{fontSize: '4rem', marginBottom: '1rem'}}>✅</div>
        <h2 style={{marginBottom: '1rem'}}>Order Placed Successfully!</h2>
        <p style={{color: 'var(--text-secondary)', marginBottom: '2rem'}}>Thank you for shopping at NirogiTanman Pharmacy. Your natural remedies are on the way.</p>
        <button className="btn btn-primary" style={{margin:'0 auto'}} onClick={() => { setCheckingOut(false); setCart([]); }}>Continue Shopping</button>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="page-title-row">
        <div>
          <h1 className="page-title">Ayurvedic Pharmacy</h1>
          <p className="page-sub">Authentic, pure, and sustainably sourced herbs & medicines</p>
        </div>
        <button className="btn btn-primary" disabled={cart.length === 0} onClick={() => setCheckingOut(true)}>
          <ShoppingCart size={16}/> Checkout ({cart.length})
        </button>
      </div>

      <div className="articles-grid">
        {products.map(p => (
          <div className="article-card" key={p.id}>
            <div className="article-emoji" style={{fontSize: '3rem', marginBottom: '0.5rem'}}>{p.emoji}</div>
            <h3 className="article-title">{p.name}</h3>
            <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)', flex: 1}}>{p.desc}</p>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem'}}>
              <span style={{fontWeight: 700, fontSize: '1.1rem', color: 'var(--brand-primary)'}}>{p.price}</span>
              {p.stock ? (
                <button 
                  className={`btn btn-sm-2 ${cart.includes(p.id) ? 'btn-outline' : 'btn-primary'}`}
                  onClick={() => setCart(c => c.includes(p.id) ? c.filter(id => id !== p.id) : [...c, p.id])}
                >
                  {cart.includes(p.id) ? 'Remove' : 'Add to Cart'}
                </button>
              ) : (
                <span className="badge" style={{background: '#FEE2E2', color: '#991B1B'}}>Out of Stock</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ── RESOURCES PAGE ── */
const ResourcesPage: React.FC = () => {
  const articles = [
    { 
      title: 'Ashwagandha for Stress & Anxiety', 
      cat: 'Ayurveda', 
      time: 'Proven', 
      emoji: '🌿',
      desc: 'Clinical studies show Ashwagandha significantly reduces cortisol levels.',
      evidenceLink: 'https://pubmed.ncbi.nlm.nih.gov/23439798/',
      videoLink: 'https://www.youtube.com/watch?v=S0T0E3zN3uU'
    },
    { 
      title: 'Triphala: The Ultimate Digestive Tonic', 
      cat: 'Digestion', 
      time: 'Proven', 
      emoji: '🍃',
      desc: 'Research validates Triphala’s prebiotic potential and digestive benefits.',
      evidenceLink: 'https://pubmed.ncbi.nlm.nih.gov/28696777/',
      videoLink: 'https://www.youtube.com/watch?v=l_Q1134_J7E'
    },
    { 
      title: 'Intermittent Fasting (Langhana)', 
      cat: 'Diet', 
      time: 'Science', 
      emoji: '🍽️',
      desc: 'Modern science confirms the Ayurvedic practice of Langhana for cellular repair.',
      evidenceLink: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6836141/',
      videoLink: 'https://www.youtube.com/watch?v=4UkZAwKoCP8'
    },
    { 
      title: 'Turmeric (Curcumin) for Inflammation', 
      cat: 'Herbs', 
      time: 'Proven', 
      emoji: '🟡',
      desc: 'Thousands of studies back curcumin as a potent anti-inflammatory agent.',
      evidenceLink: 'https://pubmed.ncbi.nlm.nih.gov/28906227/',
      videoLink: 'https://www.youtube.com/watch?v=sM92xXqZ5C8'
    },
    { 
      title: 'Yoga & Hypertension Reduction', 
      cat: 'Yoga', 
      time: 'Science', 
      emoji: '🧘',
      desc: 'A comprehensive review showing Yoga effectively lowers blood pressure.',
      evidenceLink: 'https://pubmed.ncbi.nlm.nih.gov/24511374/',
      videoLink: 'https://www.youtube.com/watch?v=8TUjqEO82-s'
    },
    { 
      title: 'Prakriti and Genomics (Ayurgenomics)', 
      cat: 'Research', 
      time: 'Frontier', 
      emoji: '🧬',
      desc: 'Linking Ayurvedic body types with modern genetic and epigenetic markers.',
      evidenceLink: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4623628/',
      videoLink: 'https://www.youtube.com/watch?v=ZfXjQyUo1L0'
    },
  ];

  const [activeFilter, setActiveFilter] = useState('All');
  const filteredArticles = activeFilter === 'All' ? articles : articles.filter(a => a.cat === activeFilter);

  return (
    <div className="page-content">
      <div className="page-title-row">
        <div>
          <h1 className="page-title">Wellness Resources</h1>
          <p className="page-sub">Curated articles, guides, and videos from certified practitioners</p>
        </div>
      </div>

      <div className="resource-filters">
        {['All','Ayurveda','Nutrition','Yoga','Wellness','Diet'].map(f => (
          <button 
            key={f} 
            className={`filter-chip ${f === activeFilter ? 'active' : ''}`}
            onClick={() => setActiveFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="articles-grid">
        {filteredArticles.map(a => (
          <div className="article-card" key={a.title}>
            <div className="article-emoji">{a.emoji}</div>
            <span className="article-cat badge">{a.cat}</span>
            <h3 className="article-title" style={{marginBottom: '0.25rem'}}>{a.title}</h3>
            <p style={{fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', lineHeight: '1.4'}}>{a.desc}</p>
            <div className="article-meta" style={{marginBottom: '0.75rem'}}><Clock size={13}/> {a.time} Validation</div>
            <div style={{display: 'flex', gap: '0.5rem', marginTop: 'auto'}}>
                <a href={a.evidenceLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm-2" style={{flex: 1, justifyContent: 'center'}}>
                    NCBI Study
                </a>
                <a href={a.videoLink} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm-2" style={{flex: 1, justifyContent: 'center'}}>
                    Watch Video
                </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ── SETTINGS PAGE ── */
const SettingsPage: React.FC<{role: UserRole, onUpgrade?: () => void}> = ({ role }) => {
  const [profile, setProfile] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUserId(session.user.id);
        setProfile({ email: session.user.email }); // initial
        db.getProfile(session.user.id).then(prof => {
          setProfile({ ...prof, email: session.user.email });
        });
      }
    });
  }, []);

  const handleSave = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      await db.updateProfile(userId, {
        full_name: profile.full_name,
        phone: profile.phone,
        dietary_preference: profile.dietary_preference,
        health_goal: profile.health_goal,
      });
      alert('Settings saved!');
    } catch (err) {
      console.error(err);
      alert('Failed to save settings.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content">
      <div className="page-title-row">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-sub">Manage your profile and preferences</p>
        </div>
      </div>
      <div className="settings-grid">
        <div className="settings-card">
          <h3>Profile Information</h3>
          <div className="form-group-s"><label>Full Name</label><input className="s-input" value={profile.full_name || ''} onChange={e => setProfile({...profile, full_name: e.target.value})} /></div>
          <div className="form-group-s"><label>Email</label><input className="s-input" value={profile.email || ''} disabled style={{background:'var(--bg-primary)'}} /></div>
          <div className="form-group-s"><label>Phone</label><input className="s-input" value={profile.phone || ''} onChange={e => setProfile({...profile, phone: e.target.value})} /></div>
          <div className="form-group-s"><label>Role</label><input className="s-input" value={role.toUpperCase()} readOnly style={{background:'var(--bg-primary)'}}/></div>
          <button className="btn btn-primary" style={{marginTop:'1rem'}} onClick={handleSave} disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</button>
        </div>
        <div className="settings-card">
          <h3>Health Preferences</h3>
          <div className="form-group-s"><label>Prakriti (Body Type)</label>
            <input className="s-input" value={profile.prakriti_type || 'Unknown'} readOnly disabled style={{background:'var(--bg-primary)'}} />
            <small style={{color:'var(--text-secondary)', marginTop:'0.25rem', display:'block'}}>Determined by your assessment.</small>
          </div>
          <div className="form-group-s"><label>Health Goal</label>
            <select className="s-input" value={profile.health_goal || ''} onChange={e => setProfile({...profile, health_goal: e.target.value})}>
              <option value="">Select...</option>
              <option>Immunity & Energy</option><option>Weight Management</option><option>Stress Relief</option><option>Digestive Health</option>
            </select>
          </div>
          <div className="form-group-s"><label>Dietary Preference</label>
            <select className="s-input" value={profile.dietary_preference || ''} onChange={e => setProfile({...profile, dietary_preference: e.target.value})}>
              <option value="">Select...</option>
              <option>Vegetarian</option><option>Vegan</option><option>Non-Vegetarian</option>
            </select>
          </div>
          <button className="btn btn-primary" style={{marginTop:'1rem'}} onClick={handleSave} disabled={loading}>{loading ? 'Saving...' : 'Update Preferences'}</button>
        </div>
        <div className="settings-card">
          <h3>Notifications</h3>
          {['Medicine Reminders','Appointment Alerts','Weekly Health Report','AI Tip of the Day'].map(n => (
            <div className="notif-row" key={n}>
              <span>{n}</span>
              <div className="toggle on" />
            </div>
          ))}
        </div>
        <div className="settings-card danger-card">
          <h3>Account</h3>
          <p style={{color:'var(--text-secondary)',marginBottom:'1rem',fontSize:'0.9rem'}}>Manage your account settings and data.</p>
          <button className="btn btn-outline" style={{marginBottom:'0.75rem',width:'100%',justifyContent:'center'}}>Export My Data</button>
          {role === 'free' && (
            <button 
              className="btn btn-primary" 
              style={{marginBottom:'0.75rem',width:'100%',justifyContent:'center'}}
              onClick={async () => {
                if (!userId) return;
                setLoading(true);
                try {
                  await db.upgradeToPaid(userId);
                  alert('Successfully upgraded to Paid!');
                  window.location.reload();
                } catch (err) {
                  console.error(err);
                  alert('Upgrade failed.');
                }
                setLoading(false);
              }}
            >
              Upgrade to Paid Account
            </button>
          )}
          <button className="btn" style={{width:'100%',justifyContent:'center',background:'#FEE2E2',color:'#DC2626',borderRadius:'var(--r-md)',padding:'0.75rem',fontWeight:600}}>Delete Account</button>
        </div>
      </div>
    </div>
  );
};

/* ── PATIENTS PAGE (Doctor only) ── */
const PatientsPage: React.FC = () => {
  const [patients, setPatients] = useState<any[]>([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        // For doctors, we first need their doctor ID. `db.getPatients` will fetch it if we refactor or we pass doctor ID.
        // Actually, our db.getPatients requires doctorId, not userId.
        // Let's fetch doctor id first
        supabase.from('doctors').select('id').eq('user_id', session.user.id).single()
          .then(({ data: doc }) => {
            if (doc) {
              db.getPatients(doc.id).then(setPatients);
            }
          });
      }
    });
  }, []);

  return (
    <div className="page-content">
      <div className="page-title-row">
        <div><h1 className="page-title">Patient Management</h1><p className="page-sub">View and manage all your patients</p></div>
        <button className="btn btn-primary"><Plus size={16}/> Add Patient</button>
      </div>
      <div className="patients-table">
        <div className="patients-header">
          <span>Patient</span><span>Age</span><span>Condition</span><span>Last Visit</span><span>Status</span><span>Actions</span>
        </div>
        {patients.map(p => (
          <div className="patient-row" key={p.id}>
            <div className="patient-name-col">
              <div className="doc-avatar" style={{width:36,height:36,fontSize:'0.8rem'}}>{p.name.charAt(0)}</div>
              <span>{p.name}</span>
            </div>
            <span>--</span>
            <span style={{color:'var(--text-secondary)',fontSize:'0.9rem'}}>{p.condition}</span>
            <span><Clock size={13}/> {p.last}</span>
            <span className={`status-badge status-${p.status}`}>{p.status}</span>
            <div style={{display:'flex',gap:'0.5rem'}}>
              <button className="btn btn-outline btn-sm-2">View</button>
              <button className="btn btn-primary btn-sm-2">Consult</button>
            </div>
          </div>
        ))}
        {patients.length === 0 && <div style={{padding:'1rem', color:'#666'}}>No patients found.</div>}
      </div>
    </div>
  );
};

/* ── MAIN DASHBOARD COMPONENT ── */
const Dashboard: React.FC<Props> = ({ role, activePage, onPageChange, onLogout }) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const [userName, setUserName] = useState('...');
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUserEmail(session.user.email || '');
        // Try from profile, fallback to user_metadata or email prefix
        db.getProfile(session.user.id).then(p => {
          setUserName(p?.full_name || session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'User');
        }).catch(() => {
          setUserName(session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'User');
        });
      } else {
        setUserName(role === 'doctor' ? 'Demo Doctor' : 'Demo User');
      }
    });
  }, [role]);

  const navItems = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={20}/> },
    { id: 'consultations', label: 'Consultations', icon: <Calendar size={20}/> },
    { id: 'chatbot', label: 'AI Chatbot', icon: <MessageCircle size={20}/> },
    ...(role === 'doctor' ? [{ id: 'patients', label: 'Patients', icon: <Users size={20}/> }] : []),
    ...(role !== 'free' ? [{ id: 'diet', label: 'Diet Planner', icon: <Salad size={20}/> }] : []),
    ...(role !== 'free' ? [{ id: 'medicines', label: 'Medicine Logs', icon: <Pill size={20}/> }] : []),
    { id: 'pharmacy', label: 'Pharmacy Store', icon: <ShoppingCart size={20}/> },
    { id: 'resources', label: 'Resources', icon: <FileText size={20}/> },
    { id: 'settings', label: 'Settings', icon: <Settings size={20}/> },
  ];

  const renderPage = () => {
    switch (activePage) {
      case 'overview': return <OverviewPage role={role} onPageChange={onPageChange} />;
      case 'consultations': return <ConsultationsPage role={role} />;
      case 'chatbot': return <ChatbotPage />;
      case 'diet': 
        if (role === 'free') return (
          <div className="page-content">
            <div style={{textAlign:'center',padding:'4rem 2rem',maxWidth:480,margin:'0 auto'}}>
              <div style={{fontSize:'4rem',marginBottom:'1rem'}}>🥗</div>
              <h2 style={{marginBottom:'0.75rem',color:'var(--text-primary)'}}>Unlock Personalized Diet Plans</h2>
              <p style={{color:'var(--text-secondary)',marginBottom:'2rem'}}>Your AI-powered meal plan based on your Prakriti, health goals, and seasonal eating guidelines is a Paid feature.</p>
              <button className="btn btn-primary" style={{width:'100%',justifyContent:'center',padding:'1rem'}} onClick={() => onPageChange('settings')}>
                Upgrade to Paid — Unlock Everything
              </button>
            </div>
          </div>
        );
        return <DietPlannerPage />;
      case 'medicines': 
        if (role === 'free') return (
          <div className="page-content">
            <div style={{textAlign:'center',padding:'4rem 2rem',maxWidth:480,margin:'0 auto'}}>
              <div style={{fontSize:'4rem',marginBottom:'1rem'}}>💊</div>
              <h2 style={{marginBottom:'0.75rem',color:'var(--text-primary)'}}>Track Your Medicines & Herbs</h2>
              <p style={{color:'var(--text-secondary)',marginBottom:'2rem'}}>View your doctor-prescribed medicines, log your own, and explore our Ayurvedic herb library — a Paid feature.</p>
              <button className="btn btn-primary" style={{width:'100%',justifyContent:'center',padding:'1rem'}} onClick={() => onPageChange('settings')}>
                Upgrade to Paid — Unlock Everything
              </button>
            </div>
          </div>
        );
        return <MedicinePage role={role} />;
      case 'pharmacy': return <PharmacyPage />;
      case 'resources': return <ResourcesPage />;
      case 'patients': return <PatientsPage />;
      case 'settings': return <SettingsPage role={role} onUpgrade={() => onPageChange('settings')} />;
      default: return <OverviewPage role={role} onPageChange={onPageChange} />;
    }
  };

  const roleColors: Record<string, string> = {
    doctor: '#0A58CA', free: '#1ABC9C', paid: '#0D6EFD', guest: '#6C757D'
  };

  return (
    <div className="dashboard-wrap">
      {/* ── SIDEBAR ── */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon-wrap"><Leaf size={18}/></div>
          <span className="logo-text">NirogiTanman</span>
        </div>

        <div className="user-chip">
          <div className="user-ava" style={{background: roleColors[role]}}>
            {userName.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="user-name" title={userEmail}>{userName}</div>
            <div className="user-role-tag" style={{background: roleColors[role] + '22', color: roleColors[role]}}>
              {role.toUpperCase()}
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(n => (
            <button
              key={n.id}
              className={`nav-item ${activePage === n.id ? 'active' : ''}`}
              onClick={() => onPageChange(n.id)}
            >
              {n.icon} {n.label}
            </button>
          ))}
        </nav>

        <button className="nav-item logout-btn" onClick={onLogout}>
          <LogOut size={20}/> Logout
        </button>
      </aside>

      {/* ── MAIN ── */}
      <div className="main-area">
        <header className="dash-topbar">
          <div className="topbar-search">
            <Search size={16}/>
            <input placeholder="Search anything..." className="topbar-search-input" />
          </div>
          <div className="topbar-right">
            <button className="notif-btn" onClick={() => setNotifOpen(!notifOpen)}>
              <Bell size={20}/>
              <span className="notif-dot" />
            </button>
            {notifOpen && (
              <div className="notif-dropdown">
                <div className="notif-title">Notifications</div>
                {['Consultation at 3 PM today','Medicine reminder: Ashwagandha','New tip: Sleep better with Brahmi'].map(n => (
                  <div className="notif-item" key={n}><AlertCircle size={15}/> {n}</div>
                ))}
              </div>
            )}
          </div>
        </header>

        <div className="main-scroll">
          {renderPage()}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
