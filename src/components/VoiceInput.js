import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';

export default function VoiceInput({ onSymptomDetected }) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [supported, setSupported] = useState(true);
  const [recognition, setRecognition] = useState(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { setSupported(false); return; }
    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = true;
    rec.lang = 'en-IN';
    rec.onresult = (e) => {
      const t = Array.from(e.results).map(r => r[0].transcript).join('');
      setTranscript(t);
      if (e.results[0].isFinal) {
        const words = t.toLowerCase().split(/[\s,]+/).filter(Boolean);
        words.forEach(w => { if (w.length > 3) onSymptomDetected(w); });
        setTranscript('');
        setListening(false);
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    setRecognition(rec);
  }, [onSymptomDetected]);

  const toggle = () => {
    if (!recognition) return;
    if (listening) { recognition.stop(); setListening(false); }
    else { recognition.start(); setListening(true); setTranscript(''); }
  };

  if (!supported) return null;

  return (
    <div style={{marginTop:'0.75rem'}}>
      <button
        onClick={toggle}
        className="btn"
        style={{
          width:'100%', justifyContent:'center',
          background: listening
            ? 'linear-gradient(135deg,#ff4757,#ff6b35)'
            : 'rgba(0,212,170,0.1)',
          border: `1px solid ${listening ? '#ff4757' : 'rgba(0,212,170,0.3)'}`,
          color: listening ? 'white' : 'var(--accent)',
          animation: listening ? 'pulse-danger 1.5s infinite' : 'none'
        }}
      >
        {listening ? <><MicOff size={15}/> Stop Listening</> : <><Mic size={15}/> Speak Symptoms</>}
      </button>
      {listening && (
        <div style={{
          marginTop:'0.5rem', padding:'0.75rem',
          background:'rgba(0,212,170,0.05)',
          border:'1px solid rgba(0,212,170,0.2)',
          borderRadius:10, fontSize:'0.82rem',
          color:'var(--text2)', display:'flex', gap:'0.5rem', alignItems:'center'
        }}>
          <Volume2 size={14} style={{color:'var(--accent)',flexShrink:0}}/>
          {transcript || 'Listening... say your symptoms'}
        </div>
      )}
      <div style={{fontSize:'0.72rem',color:'var(--text3)',marginTop:'0.4rem',textAlign:'center'}}>
        Tip: Say symptoms clearly — "fever, headache, cough"
      </div>
    </div>
  );
}