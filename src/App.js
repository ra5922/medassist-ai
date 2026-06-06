import React, { useState } from 'react';
import './index.css';
import SymptomChecker from './components/SymptomChecker';
import MedicalHistory from './components/MedicalHistory';
import EmergencyPage from './components/EmergencyPage';
import SkinChecker from './components/SkinChecker';
import HealthChatbot from './components/HealthChatbot.js';
import { Activity, Shield, AlertTriangle, Heart } from 'lucide-react';

export default function App() {
  const [page, setPage] = useState('checker');
  const [medHistory, setMedHistory] = useState({
    age: '', gender: '', bloodGroup: '',
    conditions: [], medications: '', allergies: '', notes: ''
  });

  return (
    <div className="app-wrapper">
      <nav>
        <div className="nav-logo">
          <Heart size={20} />
          MedAssist AI
        </div>
        <div className="nav-links">
        <button className={`nav-btn ${page==='skin'?'active':''}`} onClick={()=>setPage('skin')}>
  🔬 Skin Checker
</button>
<button className={`nav-btn ${page==='chat'?'active':''}`} onClick={()=>setPage('chat')}>
  💬 AI Chatbot
</button>
          <button className={`nav-btn ${page==='checker'?'active':''}`} onClick={()=>setPage('checker')}>
            <Activity size={14} style={{display:'inline',marginRight:5}}/>Symptom Checker
          </button>
          <button className={`nav-btn ${page==='history'?'active':''}`} onClick={()=>setPage('history')}>
            <Shield size={14} style={{display:'inline',marginRight:5}}/>Medical History
          </button>
          <button className="nav-btn emergency-nav-btn" onClick={()=>setPage('emergency')}>
            <AlertTriangle size={14} style={{display:'inline',marginRight:5}}/>Emergency
          </button>
        </div>
      </nav>

      {page === 'checker' && <SymptomChecker medHistory={medHistory} />}
      {page === 'history' && <MedicalHistory medHistory={medHistory} setMedHistory={setMedHistory} />}
      {page === 'emergency' && <EmergencyPage />}
      {page === 'skin' && <SkinChecker />}
      {page === 'chat' && <HealthChatbot medHistory={medHistory} />}
    </div>
  );
}
