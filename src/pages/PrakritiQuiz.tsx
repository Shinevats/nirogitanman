import React, { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { ChevronRight, ArrowLeft, Loader2, Leaf } from 'lucide-react';
import './PrakritiQuiz.css';
import { type UserRole } from '../App';

interface Props {
  onComplete: () => void;
  role?: UserRole;
}

const questions = [
  {
    text: "How would you describe your body frame?",
    options: [
      { text: "Thin, bony, struggle to gain weight", type: "vata" },
      { text: "Medium, athletic, gain/lose easily", type: "pitta" },
      { text: "Broad, solid, struggle to lose weight", type: "kapha" }
    ]
  },
  {
    text: "How is your skin type?",
    options: [
      { text: "Dry, rough, thin", type: "vata" },
      { text: "Sensitive, prone to acne/freckles, warm", type: "pitta" },
      { text: "Thick, oily, cool, smooth", type: "kapha" }
    ]
  },
  {
    text: "How is your digestion and appetite?",
    options: [
      { text: "Irregular, prone to bloating/gas", type: "vata" },
      { text: "Strong, intense hunger, prone to acidity", type: "pitta" },
      { text: "Slow, steady, can skip meals easily", type: "kapha" }
    ]
  },
  {
    text: "How do you react to stress?",
    options: [
      { text: "Anxious, worried, overwhelmed", type: "vata" },
      { text: "Irritable, angry, frustrated", type: "pitta" },
      { text: "Calm, withdrawn, depressed", type: "kapha" }
    ]
  },
  {
    text: "How is your sleep pattern?",
    options: [
      { text: "Light, easily disturbed, insomnia", type: "vata" },
      { text: "Sound but short, intense dreams", type: "pitta" },
      { text: "Deep, heavy, hard to wake up", type: "kapha" }
    ]
  },
  {
    text: "What is your energy level like?",
    options: [
      { text: "Bursts of energy, fatigue quickly", type: "vata" },
      { text: "Moderate, consistent, driven", type: "pitta" },
      { text: "Slow to start, enduring stamina", type: "kapha" }
    ]
  },
  {
    text: "How is your memory and learning style?",
    options: [
      { text: "Learn quickly, forget quickly", type: "vata" },
      { text: "Learn logically, retain well", type: "pitta" },
      { text: "Learn slowly, never forget", type: "kapha" }
    ]
  },
  {
    text: "What weather do you prefer?",
    options: [
      { text: "Warm and humid (dislike cold/wind)", type: "vata" },
      { text: "Cool and dry (dislike heat)", type: "pitta" },
      { text: "Warm and dry (dislike cold/damp)", type: "kapha" }
    ]
  },
  {
    text: "How is your communication style?",
    options: [
      { text: "Talkative, fast, jump topics", type: "vata" },
      { text: "Clear, sharp, convincing", type: "pitta" },
      { text: "Slow, thoughtful, listen more", type: "kapha" }
    ]
  },
  {
    text: "How do you make decisions?",
    options: [
      { text: "Overthink, change mind often", type: "vata" },
      { text: "Quick, confident, analytical", type: "pitta" },
      { text: "Slow, steady, rely on intuition", type: "kapha" }
    ]
  }
];

const PrakritiQuiz: React.FC<Props> = ({ onComplete, role }) => {
  const [currentQ, setCurrentQ] = useState(0);
  const [scores, setScores] = useState({ vata: 0, pitta: 0, kapha: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSelect = async (type: 'vata' | 'pitta' | 'kapha') => {
    const newScores = { ...scores, [type]: scores[type] + 1 };
    setScores(newScores);

    if (currentQ < questions.length - 1) {
      setCurrentQ(prev => prev + 1);
    } else {
      await submitAssessment(newScores);
    }
  };

  const determinePrakriti = (s: {vata:number, pitta:number, kapha:number}) => {
    const total = s.vata + s.pitta + s.kapha;
    const sorted = Object.entries(s).sort((a,b) => b[1] - a[1]); // Descending
    const primary = sorted[0];
    const secondary = sorted[1];
    
    // If primary is strongly dominant (> 50%)
    if (primary[1] / total > 0.5) {
      return primary[0].charAt(0).toUpperCase() + primary[0].slice(1);
    }
    
    // Otherwise dual dosha
    return `${primary[0].charAt(0).toUpperCase() + primary[0].slice(1)}-${secondary[0].charAt(0).toUpperCase() + secondary[0].slice(1)}`;
  };

  const submitAssessment = async (finalScores: {vata:number, pitta:number, kapha:number}) => {
    setLoading(true);
    setError(null);
    try {
      // Allow guests/demo users to skip saving
      if (role && ['guest', 'doctor'].includes(role)) {
        onComplete();
        return;
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        // If not logged in, just proceed (e.g. demo mode)
        onComplete();
        return;
      }

      const prakriti_type = determinePrakriti(finalScores);

      // Update profile (instead of upsert to avoid RLS insert issues)
      const { error: dbErr } = await supabase.from('profiles')
        .update({
          prakriti_type: prakriti_type,
          role: role // ensure role is saved
        })
        .eq('id', session.user.id);

      if (dbErr) throw dbErr;
      
      onComplete();
    } catch (err: any) {
      console.error(err);
      const msg = err.message || 'Failed to save assessment';
      setError(msg);
      alert(msg);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="quiz-container loading">
        <Loader2 size={48} className="spin text-brand" />
        <h2>Analyzing your Prakriti...</h2>
        <p>Our Ayurvedic AI is determining your body constitution.</p>
      </div>
    );
  }

  const progress = ((currentQ) / questions.length) * 100;

  return (
    <div className="quiz-container">
      <div className="quiz-header">
        {currentQ > 0 && (
          <button className="back-btn" onClick={() => setCurrentQ(prev => prev - 1)}>
            <ArrowLeft size={20} /> Back
          </button>
        )}
        <div className="quiz-logo"><Leaf size={24}/></div>
      </div>

      <div className="progress-bar-wrap">
        <div className="progress-bar" style={{ width: `${progress}%` }} />
      </div>
      <div className="progress-text">Question {currentQ + 1} of {questions.length}</div>

      <div className="question-box">
        <h2 className="question-text">{questions[currentQ].text}</h2>
        {error && (
          <div style={{
            background: '#FEF2F2',
            color: '#991B1B',
            padding: '1rem',
            borderRadius: '8px',
            marginBottom: '1rem',
            border: '1px solid #F87171'
          }}>
            {error}
          </div>
        )}
        
        <div className="options-list">
          {questions[currentQ].options.map((opt, i) => (
            <button 
              key={i} 
              className="option-btn" 
              onClick={() => handleSelect(opt.type as any)}
            >
              <span>{opt.text}</span>
              <ChevronRight size={18} className="opt-icon" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PrakritiQuiz;
