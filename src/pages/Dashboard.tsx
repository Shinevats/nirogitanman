import React, { useState } from 'react';
import {
  Leaf, LayoutDashboard, Calendar, MessageCircle, Salad,
  Pill, FileText, Settings, LogOut, Users, Activity, Brain,
  ChevronRight, Bell, Search, TrendingUp,
  Clock, AlertCircle, HeartPulse,
  Send, Plus
} from 'lucide-react';
import { type UserRole } from '../App';
import './Dashboard.css';

interface Props {
  role: UserRole;
  activePage: string;
  onPageChange: (p: string) => void;
  onLogout: () => void;
}

/* ── OVERVIEW PAGE ── */
const OverviewPage: React.FC<{role: UserRole}> = ({ role }) => {
  const doctorStats = [
    { label: 'Total Patients', value: '128', icon: <Users size={22}/>, color: '#3D6B35', bg: '#E8F0E6' },
    { label: "Today's Consults", value: '8', icon: <Calendar size={22}/>, color: '#1D6FA4', bg: '#E3F2FD' },
    { label: 'Pending Reports', value: '5', icon: <AlertCircle size={22}/>, color: '#C8872A', bg: '#FDF3E3' },
    { label: 'Avg. Rating', value: '4.9★', icon: <HeartPulse size={22}/>, color: '#9B59B6', bg: '#F5EEF8' },
  ];
  const userStats = [
    { label: 'Health Score', value: '78/100', icon: <Activity size={22}/>, color: '#3D6B35', bg: '#E8F0E6' },
    { label: 'Consultations', value: '3', icon: <Calendar size={22}/>, color: '#1D6FA4', bg: '#E3F2FD' },
    { label: 'AI Chat Sessions', value: '12', icon: <Brain size={22}/>, color: '#C8872A', bg: '#FDF3E3' },
    { label: 'Days Active', value: '21', icon: <TrendingUp size={22}/>, color: '#9B59B6', bg: '#F5EEF8' },
  ];
  const stats = role === 'doctor' ? doctorStats : userStats;

  const appointments = [
    { name: 'Priya Sharma', time: '10:00 AM', type: 'Video Call', status: 'confirmed' },
    { name: 'Rahul Verma', time: '11:30 AM', type: 'Chat', status: 'pending' },
    { name: 'Anjali Singh', time: '2:00 PM', type: 'Video Call', status: 'confirmed' },
    { name: 'Dev Patel', time: '4:30 PM', type: 'Chat', status: 'cancelled' },
  ];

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
        <button className="btn btn-primary">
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
            {appointments.map(a => (
              <div className="appt-item" key={a.name}>
                <div className="appt-avatar">{a.name.charAt(0)}</div>
                <div className="appt-info">
                  <div className="appt-name">{a.name}</div>
                  <div className="appt-meta"><Clock size={12}/> {a.time} · {a.type}</div>
                </div>
                <span className={`status-badge status-${a.status}`}>{a.status}</span>
              </div>
            ))}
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

  const botReplies: Record<string, string> = {
    'ashwagandha': 'Ashwagandha (Withania somnifera) is an adaptogenic herb known for: ✅ Reducing cortisol (stress hormone), ✅ Improving stamina and energy, ✅ Supporting thyroid function, ✅ Enhancing memory and cognition. Recommended dose: 300-500mg of root extract daily. Always consult a doctor before starting supplements.',
    'vata': 'For a Vata Prakriti diet, focus on warm, moist, and grounding foods: 🍲 Warm soups and stews, 🫚 Healthy fats (ghee, sesame oil), 🍚 Sweet, sour, and salty tastes, 🌾 Cooked grains like rice and oats. Avoid raw vegetables, cold drinks, and dry/crunchy foods.',
    'cold': 'Effective Ayurvedic remedies for cold & cough: 🍯 Honey + ginger juice (1 tsp each) twice daily, 🌿 Tulsi (Holy Basil) tea — 5-6 leaves in hot water, 🧄 Garlic milk — boil 3 garlic cloves in milk, 💨 Steam inhalation with eucalyptus oil. Rest well and stay hydrated!',
    'yoga': 'Yoga poses for stress relief: 🧘 Child\'s Pose (Balasana) — 5 mins, 🌊 Cat-Cow Pose (Marjaryasana) — 10 cycles, 🌿 Legs Up the Wall (Viparita Karani) — 10 mins, 🕊️ Corpse Pose (Savasana) — 10 mins. Practice pranayama: Anulom Vilom and Bhramari breathing are excellent for calming the mind.',
  };

  const sendMessage = (text: string = input) => {
    if (!text.trim()) return;
    const userMsg = { from: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setTyping(true);

    setTimeout(() => {
      const lower = text.toLowerCase();
      let reply = 'That\'s a great question! Based on Ayurvedic principles and modern wellness science, I recommend consulting with one of our qualified doctors for a personalised assessment. In the meantime, focus on regular sleep, balanced meals, and daily movement. Would you like me to book a consultation for you?';
      for (const key of Object.keys(botReplies)) {
        if (lower.includes(key)) { reply = botReplies[key]; break; }
      }
      setMessages(prev => [...prev, { from: 'bot', text: reply }]);
      setTyping(false);
    }, 1200);
  };

  return (
    <div className="page-content">
      <div className="page-title-row">
        <div>
          <h1 className="page-title">AI Health Bot</h1>
          <p className="page-sub">Powered by Ayurvedic knowledge & modern medicine</p>
        </div>
        <span className="status-pill online">● Online</span>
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
  const doctors = [
    { name: 'Dr. Arjun Mehta', spec: 'Ayurvedic Physician', exp: '12 yrs', rating: 4.9, avail: 'Today', avatar: 'AM' },
    { name: 'Dr. Sunita Rao', spec: 'Nutritionist & Naturopath', exp: '8 yrs', rating: 4.8, avail: 'Tomorrow', avatar: 'SR' },
    { name: 'Dr. Vikram Singh', spec: 'General Physician', exp: '15 yrs', rating: 4.7, avail: 'Today', avatar: 'VS' },
    { name: 'Dr. Kavitha Nair', spec: 'Panchakarma Specialist', exp: '10 yrs', rating: 4.9, avail: 'Today', avatar: 'KN' },
  ];
  const myConsults = [
    { doctor: 'Dr. Arjun Mehta', date: 'Jul 10, 2025', status: 'upcoming', type: 'Video' },
    { doctor: 'Dr. Sunita Rao', date: 'Jun 28, 2025', status: 'completed', type: 'Chat' },
    { doctor: 'Dr. Vikram Singh', date: 'Jun 15, 2025', status: 'completed', type: 'Video' },
  ];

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

      <div className="consult-tabs">
        <div className="section-tag" style={{marginBottom:'1.5rem'}}>Available Doctors</div>
        <div className="doctors-grid">
          {doctors.map(d => (
            <div className="doctor-card" key={d.name}>
              <div className="doc-header">
                <div className="doc-avatar">{d.avatar}</div>
                <div>
                  <div className="doc-name">{d.name}</div>
                  <div className="doc-spec">{d.spec}</div>
                </div>
              </div>
              <div className="doc-meta">
                <span><Clock size={14}/> {d.exp} exp</span>
                <span>⭐ {d.rating}</span>
                <span className="avail-pill">✓ {d.avail}</span>
              </div>
              <button className="btn btn-primary btn-full">
                {role === 'doctor' ? 'Start Consult' : 'Book Now'}
              </button>
            </div>
          ))}
        </div>

        <div className="section-tag" style={{margin:'2.5rem 0 1.5rem'}}>My Consultations</div>
        <div className="consult-table">
          {myConsults.map(c => (
            <div className="consult-row" key={c.date}>
              <div className="consult-doc">{c.doctor}</div>
              <div className="consult-date"><Clock size={14}/> {c.date}</div>
              <div className="consult-type">{c.type}</div>
              <span className={`status-badge status-${c.status}`}>{c.status}</span>
              {c.status === 'completed' && <button className="btn btn-outline btn-sm-2">View Notes</button>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ── DIET PLANNER PAGE ── */
const DietPlannerPage: React.FC = () => {
  const meals = {
    Breakfast: [
      { name: 'Warm lemon water', cal: 5, note: 'Empty stomach' },
      { name: 'Oats with dates & ghee', cal: 320, note: 'Slow release energy' },
      { name: 'Tulsi green tea', cal: 5, note: 'Immunity boost' },
    ],
    Lunch: [
      { name: 'Brown rice (1 cup)', cal: 216, note: 'Complex carbs' },
      { name: 'Moong dal tadka', cal: 180, note: 'High protein' },
      { name: 'Seasonal sabzi + salad', cal: 120, note: 'Raw fibre' },
      { name: 'Buttermilk (chaas)', cal: 40, note: 'Probiotic' },
    ],
    Dinner: [
      { name: 'Khichdi (rice + dal)', cal: 340, note: 'Easy to digest' },
      { name: 'Steamed vegetables', cal: 80, note: 'Light on stomach' },
      { name: 'Warm turmeric milk', cal: 120, note: 'Anti-inflammatory' },
    ],
    Snacks: [
      { name: 'Handful of soaked almonds', cal: 90, note: 'Mid-morning' },
      { name: 'Seasonal fruit', cal: 60, note: 'Afternoon' },
    ],
  };

  const totalCal = Object.values(meals).flat().reduce((s, m) => s + m.cal, 0);

  return (
    <div className="page-content">
      <div className="page-title-row">
        <div>
          <h1 className="page-title">AI Diet Planner</h1>
          <p className="page-sub">Personalised meal plan based on your Vata-Pitta Prakriti</p>
        </div>
        <div className="cal-summary">
          <span className="cal-num">{totalCal}</span>
          <span className="cal-lbl">kcal today</span>
        </div>
      </div>

      <div className="prakriti-banner">
        <span>🌿 Your Prakriti: <strong>Vata-Pitta</strong></span>
        <span>🌡️ Season: <strong>Monsoon</strong></span>
        <span>🎯 Goal: <strong>Immunity & Energy</strong></span>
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
const MedicinePage: React.FC = () => {
  const medicines = [
    { name: 'Ashwagandha', type: 'Ayurvedic', dose: '500mg', time: 'Morning, empty stomach', status: 'active' },
    { name: 'Triphala', type: 'Ayurvedic', dose: '1 tsp in warm water', time: 'Night before sleep', status: 'active' },
    { name: 'Vitamin D3', type: 'Supplement', dose: '60,000 IU', time: 'Weekly, with fat-rich meal', status: 'active' },
    { name: 'Brahmi', type: 'Ayurvedic', dose: '300mg', time: 'Twice daily', status: 'completed' },
  ];

  const herbs = [
    { name: 'Turmeric (Haldi)', uses: 'Anti-inflammatory, antioxidant, immunity', emoji: '🟡' },
    { name: 'Neem', uses: 'Blood purifier, antibacterial, skin health', emoji: '🌿' },
    { name: 'Amla (Indian Gooseberry)', uses: 'Vitamin C, hair health, immunity', emoji: '🟢' },
    { name: 'Giloy (Guduchi)', uses: 'Fever, immunity, chronic conditions', emoji: '🍃' },
    { name: 'Shatavari', uses: "Women's health, hormonal balance", emoji: '🌺' },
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

      <div className="section-tag">Current Prescriptions</div>
      <div className="medicine-table">
        <div className="medicine-header">
          <span>Medicine</span><span>Type</span><span>Dosage</span><span>Timing</span><span>Status</span>
        </div>
        {medicines.map(m => (
          <div className="medicine-row" key={m.name}>
            <span className="med-name">{m.name}</span>
            <span className="med-type-badge">{m.type}</span>
            <span>{m.dose}</span>
            <span className="med-time"><Clock size={13}/> {m.time}</span>
            <span className={`status-badge status-${m.status}`}>{m.status}</span>
          </div>
        ))}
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

/* ── RESOURCES PAGE ── */
const ResourcesPage: React.FC = () => {
  const articles = [
    { title: 'Understanding Your Prakriti (Body Type)', cat: 'Ayurveda', time: '5 min read', emoji: '🌿' },
    { title: 'The Science Behind Intermittent Fasting', cat: 'Nutrition', time: '7 min read', emoji: '🍽️' },
    { title: 'Yoga for Beginners: Sun Salutation Guide', cat: 'Yoga', time: '10 min read', emoji: '🧘' },
    { title: 'Seasonal Eating: Monsoon Edition', cat: 'Diet', time: '4 min read', emoji: '🌧️' },
    { title: 'Pranayama & Breathwork for Stress', cat: 'Wellness', time: '6 min read', emoji: '🌬️' },
    { title: 'Panchakarma: The Ayurvedic Detox', cat: 'Ayurveda', time: '8 min read', emoji: '💆' },
  ];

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
          <button key={f} className={`filter-chip ${f === 'All' ? 'active' : ''}`}>{f}</button>
        ))}
      </div>

      <div className="articles-grid">
        {articles.map(a => (
          <div className="article-card" key={a.title}>
            <div className="article-emoji">{a.emoji}</div>
            <span className="article-cat badge">{a.cat}</span>
            <h3 className="article-title">{a.title}</h3>
            <div className="article-meta"><Clock size={13}/> {a.time}</div>
            <button className="btn btn-outline btn-sm-2">Read More <ChevronRight size={14}/></button>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ── SETTINGS PAGE ── */
const SettingsPage: React.FC<{role: UserRole}> = ({ role }) => (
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
        <div className="form-group-s"><label>Full Name</label><input className="s-input" defaultValue={role === 'doctor' ? 'Dr. Rajesh Kumar' : 'Rahul Sharma'} /></div>
        <div className="form-group-s"><label>Email</label><input className="s-input" defaultValue="user@nirogitanman.com" /></div>
        <div className="form-group-s"><label>Phone</label><input className="s-input" defaultValue="+91 98765 43210" /></div>
        <div className="form-group-s"><label>Role</label><input className="s-input" value={role.toUpperCase()} readOnly style={{background:'var(--bg-primary)'}}/></div>
        <button className="btn btn-primary" style={{marginTop:'1rem'}}>Save Changes</button>
      </div>
      <div className="settings-card">
        <h3>Health Preferences</h3>
        <div className="form-group-s"><label>Prakriti (Body Type)</label>
          <select className="s-input"><option>Vata-Pitta</option><option>Pitta</option><option>Kapha</option><option>Vata</option></select>
        </div>
        <div className="form-group-s"><label>Health Goal</label>
          <select className="s-input"><option>Immunity & Energy</option><option>Weight Management</option><option>Stress Relief</option><option>Digestive Health</option></select>
        </div>
        <div className="form-group-s"><label>Dietary Preference</label>
          <select className="s-input"><option>Vegetarian</option><option>Vegan</option><option>Non-Vegetarian</option></select>
        </div>
        <button className="btn btn-primary" style={{marginTop:'1rem'}}>Update Preferences</button>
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
        <button className="btn" style={{width:'100%',justifyContent:'center',background:'#FEE2E2',color:'#DC2626',borderRadius:'var(--r-md)',padding:'0.75rem',fontWeight:600}}>Delete Account</button>
      </div>
    </div>
  </div>
);

/* ── PATIENTS PAGE (Doctor only) ── */
const PatientsPage: React.FC = () => {
  const patients = [
    { name: 'Priya Sharma', age: 28, condition: 'Anxiety & Sleep Issues', last: 'Jul 3', status: 'active' },
    { name: 'Rahul Verma', age: 45, condition: 'Diabetes Management', last: 'Jun 28', status: 'active' },
    { name: 'Anjali Singh', age: 33, condition: 'Hormonal Imbalance', last: 'Jun 20', status: 'active' },
    { name: 'Dev Patel', age: 52, condition: 'Hypertension', last: 'Jun 10', status: 'inactive' },
    { name: 'Meera Nair', age: 26, condition: 'Digestive Disorders', last: 'Jul 1', status: 'active' },
  ];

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
          <div className="patient-row" key={p.name}>
            <div className="patient-name-col">
              <div className="doc-avatar" style={{width:36,height:36,fontSize:'0.8rem'}}>{p.name.charAt(0)}</div>
              <span>{p.name}</span>
            </div>
            <span>{p.age}</span>
            <span style={{color:'var(--text-secondary)',fontSize:'0.9rem'}}>{p.condition}</span>
            <span><Clock size={13}/> {p.last}</span>
            <span className={`status-badge status-${p.status}`}>{p.status}</span>
            <div style={{display:'flex',gap:'0.5rem'}}>
              <button className="btn btn-outline btn-sm-2">View</button>
              <button className="btn btn-primary btn-sm-2">Consult</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ── MAIN DASHBOARD COMPONENT ── */
const Dashboard: React.FC<Props> = ({ role, activePage, onPageChange, onLogout }) => {
  const [notifOpen, setNotifOpen] = useState(false);

  const navItems = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={20}/> },
    { id: 'consultations', label: 'Consultations', icon: <Calendar size={20}/> },
    { id: 'chatbot', label: 'AI Chatbot', icon: <MessageCircle size={20}/> },
    ...(role === 'doctor' ? [{ id: 'patients', label: 'Patients', icon: <Users size={20}/> }] : []),
    ...(role !== 'free' ? [{ id: 'diet', label: 'Diet Planner', icon: <Salad size={20}/> }] : []),
    ...(role !== 'free' ? [{ id: 'medicines', label: 'Medicine Logs', icon: <Pill size={20}/> }] : []),
    { id: 'resources', label: 'Resources', icon: <FileText size={20}/> },
    { id: 'settings', label: 'Settings', icon: <Settings size={20}/> },
  ];

  const renderPage = () => {
    switch (activePage) {
      case 'overview': return <OverviewPage role={role} />;
      case 'consultations': return <ConsultationsPage role={role} />;
      case 'chatbot': return <ChatbotPage />;
      case 'diet': return <DietPlannerPage />;
      case 'medicines': return <MedicinePage />;
      case 'resources': return <ResourcesPage />;
      case 'patients': return <PatientsPage />;
      case 'settings': return <SettingsPage role={role} />;
      default: return <OverviewPage role={role} />;
    }
  };

  const roleColors: Record<string, string> = {
    doctor: '#1D6FA4', free: '#3D6B35', paid: '#C8872A', guest: '#999'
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
            {role === 'doctor' ? 'Dr' : role.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="user-name">{role === 'doctor' ? 'Dr. Rajesh' : 'Rahul Sharma'}</div>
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
