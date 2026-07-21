import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, HeartPulse } from 'lucide-react';
import { askGemini } from '../lib/gemini';
import { supabase } from '../lib/supabaseClient';
import { db } from '../lib/db';
import './FloatingChat.css';

const FloatingChat: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Hello! I am NirogiCare AI, your personal healthcare assistant. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, typing]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { from: 'user', text: userMsg }]);
    setTyping(true);

    try {
      const response = await askGemini(userMsg, "Context: Floating Chat Widget");
      setMessages(prev => [...prev, { from: 'bot', text: response }]);
      
      // Save to db if user is logged in
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        await db.saveRecommendation(session.user.id, userMsg, response);
      }
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { from: 'bot', text: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setTyping(false);
    }
  };

  return (
    <div className="floating-chat-container">
      {isOpen && (
        <div className="chat-window">
          <div className="chat-header">
            <div className="chat-header-info">
              <HeartPulse size={24} />
              <div>
                <h3>NirogiCare AI</h3>
                <p>24/7 Health Assistant</p>
              </div>
            </div>
            <button className="close-btn" onClick={() => setIsOpen(false)}>
              <X size={20} />
            </button>
          </div>
          
          <div className="chat-messages">
            {messages.map((m, i) => (
              <div key={i} className={`chat-bubble ${m.from === 'user' ? 'user-bubble' : 'bot-bubble'}`}>
                {m.text}
              </div>
            ))}
            {typing && (
              <div className="chat-bubble bot-bubble typing-indicator">
                <span /><span /><span />
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-input-area">
            <input
              type="text"
              placeholder="Ask about health, symptoms..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
            />
            <button className="chat-send-btn" onClick={handleSend} disabled={!input.trim() || typing}>
              <Send size={18} />
            </button>
          </div>
        </div>
      )}

      {!isOpen && (
        <button className="chat-toggle-btn" onClick={() => setIsOpen(true)}>
          <MessageCircle size={28} />
        </button>
      )}
    </div>
  );
};

export default FloatingChat;
