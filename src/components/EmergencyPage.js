import React, { useState } from 'react';
import { AlertTriangle, Phone, Heart, Wind, Brain, Zap, Droplet, Activity } from 'lucide-react';

const EMERGENCY_NUMBERS = [
  { num: '112', label: 'National Emergency', color: '#ff4757' },
  { num: '102', label: 'Ambulance', color: '#ff6b35' },
  { num: '108', label: 'Medical Helpline', color: '#ff4757' },
  { num: '1066', label: 'Poison Control', color: '#ff6b35' },
  { num: '104', label: 'Health Helpline', color: '#ff4757' },
  { num: '1800-180-1104', label: 'Mental Health', color: '#9b59b6' },
];

const EMERGENCIES = [
  {
    icon: <Heart size={22} />,
    title: 'Heart Attack',
    color: '#ff4757',
    symptoms: ['Chest pain or pressure', 'Pain radiating to arm/jaw', 'Sweating and nausea', 'Shortness of breath'],
    steps: [
      'Call 112 immediately',
      'Have the person sit or lie down comfortably',
      'Loosen tight clothing',
      'If prescribed, give aspirin (if not allergic)',
      'If unconscious, begin CPR',
      'Stay with them until help arrives'
    ]
  },
  {
    icon: <Brain size={22} />,
    title: 'Stroke',
    color: '#ffa502',
    symptoms: ['Sudden face drooping', 'Arm weakness on one side', 'Speech difficulty', 'Sudden severe headache'],
    steps: [
      'Call 112 immediately — time is critical',
      'Note the time symptoms started',
      'Do NOT give food or water',
      'Lay person on their side if vomiting',
      'Keep them calm and still',
      'Do not leave them alone'
    ]
  },
  {
    icon: <Wind size={22} />,
    title: 'Severe Breathing Difficulty',
    color: '#0099ff',
    symptoms: ['Cannot breathe normally', 'Blue lips or fingertips', 'Gasping for air', 'Wheezing severely'],
    steps: [
      'Call 112 immediately',
      'Sit person upright, leaning slightly forward',
      'Loosen any tight clothing around neck/chest',
      'If they have an inhaler, help them use it',
      'Keep them calm — panic worsens breathing',
      'Be ready to start CPR if they lose consciousness'
    ]
  },
  {
    icon: <Zap size={22} />,
    title: 'Seizure',
    color: '#a29bfe',
    symptoms: ['Uncontrolled shaking', 'Loss of consciousness', 'Confusion after episode', 'Stiffening of body'],
    steps: [
      'Stay calm — most seizures stop on their own',
      'Clear area of hard objects',
      'Gently turn person on their side',
      'Do NOT hold them down or put anything in mouth',
      'Time the seizure duration',
      'Call 112 if seizure lasts over 5 minutes'
    ]
  },
  {
    icon: <Droplet size={22} />,
    title: 'Severe Bleeding',
    color: '#ff4757',
    symptoms: ['Heavy uncontrolled bleeding', 'Blood soaking through bandages', 'Wound from deep cut', 'Internal bleeding signs'],
    steps: [
      'Call 112 immediately for severe bleeding',
      'Apply firm pressure with clean cloth',
      'Do NOT remove cloth — add more on top if soaked',
      'Elevate the injured area above heart level if possible',
      'Keep person warm and lying down',
      'Monitor for signs of shock (pale, cold, confused)'
    ]
  },
  {
    icon: <Activity size={22} />,
    title: 'Unconsciousness',
    color: '#2ed573',
    symptoms: ['Person unresponsive', 'Will not wake up', 'Breathing but unconscious', 'Unknown cause of collapse'],
    steps: [
      'Call 112 immediately',
      'Check if person is breathing',
      'If breathing: recovery position (on their side)',
      'If not breathing: begin CPR immediately',
      'Do not give food, water, or medication',
      'Stay until emergency services arrive'
    ]
  },
];

const CPR_STEPS = [
  { title: 'Check Safety', desc: 'Ensure the area is safe for you and the patient.' },
  { title: 'Check Response', desc: 'Tap shoulders firmly and shout "Are you okay?"' },
  { title: 'Call for Help', desc: 'Call 112 immediately or have someone else call while you start CPR.' },
  { title: 'Position Hands', desc: 'Place heel of hand on center of chest (lower half of breastbone).' },
  { title: 'Compress Chest', desc: 'Press down firmly 5–6 cm at 100–120 compressions per minute. "Stayin\' Alive" tempo.' },
  { title: 'Rescue Breaths', desc: 'After 30 compressions, give 2 rescue breaths (tilt head, lift chin, breathe in).' },
  { title: 'Continue', desc: 'Keep repeating 30:2 ratio until help arrives or person recovers.' },
];

export default function EmergencyPage() {
  const [selected, setSelected] = useState(null);
  const [showCPR, setShowCPR] = useState(false);

  return (
    <div className="page" style={{maxWidth:1100}}>
      {/* Header */}
      <div className="emergency-banner" style={{marginBottom:'2rem'}}>
        <div className="emergency-title">
          <AlertTriangle size={28} /> Emergency Response Center
        </div>
        <p style={{color:'var(--text2)',fontSize:'0.9rem',lineHeight:1.6,marginBottom:'1.25rem'}}>
          For life-threatening emergencies, always call <strong style={{color:'var(--danger)'}}>112</strong> first.
          This page provides first-aid guidance only.
        </p>
        <div className="emergency-numbers">
          {EMERGENCY_NUMBERS.map(e => (
            <a key={e.num} href={`tel:${e.num}`} className="emergency-number-card">
              <Phone size={14} style={{color:'var(--danger)',marginBottom:4}} />
              <div className="num">{e.num}</div>
              <div className="label">{e.label}</div>
            </a>
          ))}
        </div>
      </div>

      {/* CPR Guide Button */}
      <button
        className="btn btn-danger"
        style={{width:'100%',marginBottom:'1.5rem',padding:'1rem',fontSize:'0.95rem',justifyContent:'center',borderRadius:12}}
        onClick={() => setShowCPR(!showCPR)}
      >
        <Heart size={18} /> {showCPR ? 'Hide' : 'Show'} CPR Quick Guide
      </button>

      {showCPR && (
        <div className="card" style={{marginBottom:'1.5rem',border:'1px solid rgba(255,71,87,0.3)'}}>
          <div className="card-title" style={{color:'var(--danger)'}}>CPR Step-by-Step</div>
          <div className="first-aid-steps">
            {CPR_STEPS.map((s, i) => (
              <div className="first-aid-step" key={i}>
                <div className="step-num" style={{background:'var(--gradient-danger)',minWidth:24}}>{i+1}</div>
                <div>
                  <strong style={{color:'var(--text)',fontSize:'0.88rem'}}>{s.title}:</strong>
                  <span style={{color:'var(--text2)',fontSize:'0.85rem'}}> {s.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Emergency Types Grid */}
      <div style={{marginBottom:'1rem'}}>
        <div className="card-title" style={{marginBottom:'1rem'}}>Select Emergency Type for Guidance</div>
        <div className="grid-2" style={{gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))'}}>
          {EMERGENCIES.map((e, i) => (
            <div
              key={i}
              className="card"
              style={{
                cursor:'pointer',
                border: selected?.title === e.title
                  ? `1px solid ${e.color}`
                  : '1px solid var(--border)',
                boxShadow: selected?.title === e.title
                  ? `0 0 20px ${e.color}22`
                  : 'none'
              }}
              onClick={() => setSelected(selected?.title === e.title ? null : e)}
            >
              <div style={{display:'flex',alignItems:'center',gap:'0.75rem',marginBottom:'0.75rem'}}>
                <div style={{color:e.color}}>{e.icon}</div>
                <span style={{fontWeight:600,fontSize:'1rem'}}>{e.title}</span>
              </div>
              <div style={{display:'flex',flexDirection:'column',gap:'0.3rem'}}>
                {e.symptoms.map((s, j) => (
                  <div key={j} style={{display:'flex',gap:'0.5rem',fontSize:'0.8rem',color:'var(--text2)'}}>
                    <span style={{color:e.color}}>•</span>{s}
                  </div>
                ))}
              </div>
              <div style={{marginTop:'0.75rem',fontSize:'0.78rem',color:e.color}}>
                {selected?.title === e.title ? '▲ Hide steps' : '▼ Show first-aid steps'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Selected Emergency Steps */}
      {selected && (
        <div className="card" style={{border:`1px solid ${selected.color}33`,animation:'slideUp 0.3s ease'}}>
          <div style={{display:'flex',alignItems:'center',gap:'0.75rem',marginBottom:'1.25rem'}}>
            <div style={{color:selected.color}}>{selected.icon}</div>
            <div className="card-title" style={{color:selected.color,margin:0}}>{selected.title} — First Aid Steps</div>
          </div>
          <div className="first-aid-steps">
            {selected.steps.map((step, i) => (
              <div className="first-aid-step" key={i}>
                <div className="step-num" style={{background:`linear-gradient(135deg, ${selected.color}, ${selected.color}aa)`}}>{i+1}</div>
                {step}
              </div>
            ))}
          </div>
          <div style={{marginTop:'1.25rem',padding:'0.85rem 1rem',background:'rgba(255,71,87,0.08)',borderRadius:10,fontSize:'0.82rem',color:'var(--danger)'}}>
            ⚠️ These are general guidelines only. Call 112 for all medical emergencies.
          </div>
        </div>
      )}
    </div>
  );
}
