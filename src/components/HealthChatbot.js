import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Trash2, MessageCircle } from 'lucide-react';

const SUGGESTIONS = [
  'What foods should I avoid with diabetes?',
  'How do I know if I have high blood pressure?',
  'What are signs of vitamin D deficiency?',
  'How much water should I drink daily?',
  'What causes frequent headaches?',
  'Is my BMI healthy?',
];

const sanitizeText = (text) => {
  if (!text) return '';
  return text
    .replace(/\u0000/g, '')
    .replace(/[\uFFFE\uFFFF]/g, '')
    .replace(/[\uD800-\uDFFF]/g, '')
    .replace(/\u200B/g, '')
    .normalize('NFC');
};

const renderText = (text) => {
  const sanitized = sanitizeText(text);
  const withBold = sanitized.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  const withItalic = withBold.replace(/\*(.*?)\*/g, '<em>$1</em>');
  const withBreaks = withItalic.replace(/\n/g, '<br/>');
  return { __html: withBreaks };
};

export default function HealthChatbot({ medHistory }) {
  const [messages, setMessages] = useState([{
    role: 'assistant',
    text: 'Hello! I am your AI health assistant. Ask me anything about symptoms, conditions, medications, nutrition, or general health advice. How can I help you today?',
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const buildSystemPrompt = () => {
    const hist = medHistory?.age
      ? 'Patient context: Age ' + medHistory.age + ', Gender: ' + medHistory.gender + ', Blood Group: ' + medHistory.bloodGroup + ', Conditions: ' + (medHistory.conditions?.join(', ') || 'None') + ', Medications: ' + (medHistory.medications || 'None') + ', Allergies: ' + (medHistory.allergies || 'None') + '.'
      : '';
    return 'You are a knowledgeable, friendly AI health assistant. ' + hist + ' Provide helpful, accurate health information. Always recommend consulting a doctor for serious concerns. Keep responses concise (3-5 sentences max unless detail is needed). Never diagnose definitively. End serious responses with a reminder to consult a healthcare professional.';
  };

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput('');

    const userMsg = {
      role: 'user',
      text: sanitizeText(msg),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setLoading(true);

    const apiMessages = [
      { role: 'system', content: buildSystemPrompt() },
      ...newMessages.map(m => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.text
      }))
    ];

    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.REACT_APP_GROQ_API_KEY}`
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: apiMessages,
          max_tokens: 500
        })
      });

      if (!response.ok) throw new Error(`API error: ${response.status}`);

      const data = await response.json();
      const rawReply = data?.choices?.[0]?.message?.content ?? '';
      const reply = sanitizeText(rawReply);

      setMessages(prev => [...prev, {
        role: 'assistant',
        text: reply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } catch (e) {
      console.error('Chat error:', e);
      setMessages(prev => [...prev, {
        role: 'assistant',
        text: 'Sorry, I could not process your request. Please check your API key and try again.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }
    setLoading(false);
  };

  const clear = () => setMessages([{
    role: 'assistant',
    text: 'Chat cleared! How can I help you?',
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }]);

  return (
    <div style={{ maxWidth: 750, margin: '0 auto', padding: '2rem', position: 'relative', zIndex: 1 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <MessageCircle size={28} style={{ color: 'var(--accent)' }} />
          <h1 style={{ fontFamily: "'DM Serif Display',serif", fontSize: '2rem' }}>AI Health Chatbot</h1>
        </div>
        <button className="btn btn-outline" onClick={clear} style={{ fontSize: '0.8rem', padding: '0.5rem 0.9rem' }}>
          <Trash2 size={13} /> Clear
        </button>
      </div>
      <p style={{ color: 'var(--text2)', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: 1.6 }}>
        Ask anything about health, symptoms, medications, or nutrition.
        {medHistory?.age && (
          <span style={{ color: 'var(--accent)' }}> Using your medical history for personalized answers.</span>
        )}
      </p>

      <div style={{
        background: 'var(--card)', border: '1px solid var(--border)',
        borderRadius: 16, height: 460, overflowY: 'auto',
        padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem',
        marginBottom: '1rem'
      }}>
        {messages.map((m, i) => (
          <div key={i} style={{
            display: 'flex', gap: '0.75rem',
            flexDirection: m.role === 'user' ? 'row-reverse' : 'row',
            alignItems: 'flex-start',
            animation: 'fadeIn 0.3s ease'
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
              background: m.role === 'assistant' ? 'rgba(0,212,170,0.15)' : 'rgba(0,153,255,0.15)',
              border: '1px solid ' + (m.role === 'assistant' ? 'rgba(0,212,170,0.3)' : 'rgba(0,153,255,0.3)'),
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              {m.role === 'assistant'
                ? <Bot size={16} style={{ color: 'var(--accent)' }} />
                : <User size={16} style={{ color: 'var(--accent2)' }} />
              }
            </div>
            <div style={{ maxWidth: '78%' }}>
              <div
                dangerouslySetInnerHTML={renderText(m.text)}
                style={{
                  background: m.role === 'assistant' ? 'var(--card2)' : 'rgba(0,153,255,0.1)',
                  border: '1px solid ' + (m.role === 'assistant' ? 'var(--border)' : 'rgba(0,153,255,0.2)'),
                  borderRadius: m.role === 'assistant' ? '4px 12px 12px 12px' : '12px 4px 12px 12px',
                  padding: '0.75rem 1rem',
                  fontSize: '0.87rem', lineHeight: 1.65, color: 'var(--text)',
                }}
              />
              <div style={{
                fontSize: '0.7rem', color: 'var(--text3)', marginTop: '0.25rem',
                textAlign: m.role === 'user' ? 'right' : 'left', paddingLeft: '0.25rem'
              }}>{m.time}</div>
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
              background: 'rgba(0,212,170,0.15)', border: '1px solid rgba(0,212,170,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <Bot size={16} style={{ color: 'var(--accent)' }} />
            </div>
            <div style={{
              background: 'var(--card2)', border: '1px solid var(--border)',
              borderRadius: '4px 12px 12px 12px', padding: '0.75rem 1.25rem',
              display: 'flex', gap: '5px', alignItems: 'center'
            }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{
                  width: 7, height: 7, borderRadius: '50%', background: 'var(--accent)',
                  animation: 'pulse 1.2s ease ' + (i * 0.2) + 's infinite'
                }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {messages.length <= 2 && (
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text3)', marginBottom: '0.5rem' }}>Suggested questions:</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {SUGGESTIONS.map((s, i) => (
              <button key={i} className="quick-chip" onClick={() => send(s)} style={{ fontSize: '0.75rem' }}>{s}</button>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <input
          className="symptom-input"
          placeholder="Ask a health question..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
          disabled={loading}
          style={{ flex: 1 }}
        />
        <button
          className="btn btn-primary"
          onClick={() => send()}
          disabled={!input.trim() || loading}
          style={{ padding: '0.75rem 1.25rem' }}
        >
          <Send size={16} />
        </button>
      </div>
      <div style={{ fontSize: '0.72rem', color: 'var(--text3)', marginTop: '0.5rem', textAlign: 'center' }}>
        Press Enter to send. This is not a substitute for professional medical advice.
      </div>
    </div>
  );
}