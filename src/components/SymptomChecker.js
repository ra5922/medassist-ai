import React, { useState, useRef } from 'react';
import VoiceInput from './VoiceInput';
import { Plus, Search, Stethoscope, MapPin, AlertTriangle, Info, Zap } from 'lucide-react';

const QUICK_SYMPTOMS = [
  'Fever','Headache','Cough','Fatigue','Nausea','Chest pain',
  'Shortness of breath','Dizziness','Stomach pain','Sore throat',
  'Back pain','Joint pain','Rash','Vomiting','Diarrhea'
];

const EMERGENCY_KEYWORDS = [
  'chest pain','heart attack','difficulty breathing','shortness of breath',
  'unconscious','seizure','stroke','severe bleeding','poisoning','overdose',
  'can\'t breathe','not breathing','severe chest'
];

const SPECIALIST_MAP = {
  'General Physician': 'general physician near me',
  'Cardiologist': 'cardiologist near me',
  'Neurologist': 'neurologist near me',
  'Pulmonologist': 'pulmonologist near me',
  'Gastroenterologist': 'gastroenterologist near me',
  'Dermatologist': 'dermatologist near me',
  'Orthopedist': 'orthopedic doctor near me',
  'ENT Specialist': 'ENT specialist near me',
};

// ── Save symptom check to localStorage for Dashboard ──────────
const saveSymptomToHistory = (symptoms, condition, severity) => {
  try {
    const existing = JSON.parse(localStorage.getItem('symptom_history') || '[]');
    const entry = {
      date: new Date().toISOString(),
      symptoms: Array.isArray(symptoms) ? symptoms.join(', ') : symptoms,
      condition: condition || 'Unknown',
      severity: severity || null,
    };
    const updated = [entry, ...existing].slice(0, 50); // keep last 50
    localStorage.setItem('symptom_history', JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save symptom history:', e);
  }
};

export default function SymptomChecker({ medHistory }) {
  const [symptoms, setSymptoms] = useState([]);
  const [inputVal, setInputVal] = useState('');
  const [lang, setLang] = useState('en');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [emergencyAlert, setEmergencyAlert] = useState(false);
  const [activeTab, setActiveTab] = useState('conditions');
  const inputRef = useRef();

  const addSymptom = (s) => {
    const val = s.trim();
    if (!val || symptoms.includes(val.toLowerCase())) return;
    setSymptoms(prev => [...prev, val.toLowerCase()]);
    setInputVal('');

    const isEmergency = EMERGENCY_KEYWORDS.some(k => val.toLowerCase().includes(k));
    if (isEmergency) setEmergencyAlert(true);
  };

  const removeSymptom = (s) => setSymptoms(prev => prev.filter(x => x !== s));

  const buildPrompt = () => {
    const historyContext = medHistory.age
      ? `\nPatient context: Age ${medHistory.age}, Gender: ${medHistory.gender}, Blood Group: ${medHistory.bloodGroup}, Pre-existing conditions: ${medHistory.conditions.join(', ') || 'None'}, Medications: ${medHistory.medications || 'None'}, Allergies: ${medHistory.allergies || 'None'}`
      : '';

    const langNote = lang === 'hi' ? '\nIMPORTANT: Respond entirely in Hindi (Devanagari script). All text including labels, descriptions, and advice must be in Hindi.' : '';

    return `You are a medical AI assistant. A patient reports these symptoms: ${symptoms.join(', ')}.${historyContext}${langNote}

Analyze the symptoms and respond ONLY with a valid JSON object (no markdown, no backticks) in this exact structure:
{
  "conditions": [
    {
      "name": "Condition Name",
      "confidence": 75,
      "severity": "mild|moderate|serious",
      "description": "Brief description of the condition",
      "advice": ["Specific advice 1", "Specific advice 2", "Specific advice 3"],
      "specialist": "Type of doctor to see"
    }
  ],
  "firstAid": ["Step 1 immediate action", "Step 2", "Step 3"],
  "specialists": ["Specialist Type 1", "Specialist Type 2"],
  "isEmergency": false,
  "emergencyReason": "",
  "disclaimer": "Not a substitute for professional medical advice. Consult a doctor."
}

Provide 2-3 most likely conditions ranked by confidence. Be accurate and helpful. If symptoms suggest emergency, set isEmergency to true.`;
  };

  const analyze = async () => {
    if (symptoms.length === 0) return;
    setLoading(true);
    setResults(null);
    setActiveTab('conditions');

    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.REACT_APP_GROQ_API_KEY}`
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: [{ role: 'user', content: buildPrompt() }],
          max_tokens: 1000
        })
      });
      const data = await response.json();
      console.log('API RESPONSE:', JSON.stringify(data));
      const text = data.choices[0].message.content;
      const clean = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean);
      setResults(parsed);
      if (parsed.isEmergency) setEmergencyAlert(true);

      // ── Save to dashboard history ──────────────────────────
      if (parsed.conditions && parsed.conditions.length > 0) {
        saveSymptomToHistory(
          symptoms,
          parsed.conditions[0].name,
          parsed.conditions[0].severity
        );
      }

    } catch (e) {
      console.log('FULL ERROR:', e);
      console.log('ERROR MESSAGE:', e.message);
      setResults({ error: 'Could not analyze symptoms. Please check your API key and try again.' });
    }
    setLoading(false);
  };

  const getSeverityClass = (s) => {
    if (s === 'mild') return 'severity-mild';
    if (s === 'moderate') return 'severity-moderate';
    return 'severity-serious';
  };

  return (
    <>
      <div className="hero">
        <div className="hero-badge">
          <Zap size={12} /> AI-Powered Health Analysis
        </div>
        <h1>Your Personal<br /><span>Health Assistant</span></h1>
        <p>Describe your symptoms and get instant AI-powered analysis with doctor recommendations near you.</p>
      </div>

      <div className="main-grid">
        {/* LEFT PANEL */}
        <div style={{display:'flex',flexDirection:'column',gap:'1.25rem'}}>

          {/* Lang Toggle */}
          <div className="card" style={{padding:'1rem 1.5rem'}}>
            <div className="lang-toggle">
              <span>Language:</span>
              <button className={lang==='en'?'active':''} onClick={()=>setLang('en')}>English</button>
              <button className={lang==='hi'?'active':''} onClick={()=>setLang('hi')}>हिंदी</button>
            </div>
          </div>

          {/* Symptom Input */}
          <div className="card">
            <div className="card-title">Enter Symptoms</div>
            {symptoms.length > 0 && (
              <div className="symptom-tags">
                {symptoms.map(s => (
                  <div key={s} className="symptom-tag">
                    {s}
                    <button onClick={() => removeSymptom(s)}>×</button>
                  </div>
                ))}
              </div>
            )}
            <div className="input-row">
              <input
                ref={inputRef}
                className="symptom-input"
                placeholder={lang === 'hi' ? 'लक्षण टाइप करें...' : 'Type a symptom...'}
                value={inputVal}
                onChange={e => setInputVal(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addSymptom(inputVal)}
              />
              <button className="btn btn-primary" onClick={() => addSymptom(inputVal)}>
                <Plus size={16} />
              </button>
            </div>
            <VoiceInput onSymptomDetected={addSymptom} />
            <div className="quick-symptoms">
              {QUICK_SYMPTOMS.map(s => (
                <button key={s} className="quick-chip" onClick={() => addSymptom(s)}>{s}</button>
              ))}
            </div>
            <button
              className="btn btn-primary btn-full"
              onClick={analyze}
              disabled={symptoms.length === 0 || loading}
            >
              <Search size={15} />
              {loading ? 'Analyzing...' : 'Analyze Symptoms'}
            </button>
          </div>

          {/* Medical Context */}
          {medHistory.age && (
            <div className="card">
              <div className="card-title">Medical Context Active</div>
              <div style={{display:'flex',flexDirection:'column',gap:'0.5rem'}}>
                {medHistory.age && <div className="history-item"><span className="history-item-label">Age</span><span className="history-item-value">{medHistory.age} yrs</span></div>}
                {medHistory.gender && <div className="history-item"><span className="history-item-label">Gender</span><span className="history-item-value">{medHistory.gender}</span></div>}
                {medHistory.bloodGroup && <div className="history-item"><span className="history-item-label">Blood Group</span><span className="history-item-value">{medHistory.bloodGroup}</span></div>}
                {medHistory.conditions.length > 0 && <div className="history-item"><span className="history-item-label">Conditions</span><span className="history-item-value">{medHistory.conditions.join(', ')}</span></div>}
              </div>
              <div className="multilingual-note" style={{marginTop:'0.75rem'}}>
                ✓ AI analysis will factor in your medical history
              </div>
            </div>
          )}
        </div>

        {/* RIGHT PANEL */}
        <div>
          {emergencyAlert && (
            <div className="emergency-banner" style={{marginBottom:'1.5rem'}}>
              <div className="emergency-title">
                <AlertTriangle size={24} /> Possible Emergency Detected
              </div>
              <p style={{color:'var(--text2)',fontSize:'0.88rem',lineHeight:1.6}}>
                Your symptoms may require immediate medical attention. Please call emergency services or go to the nearest hospital immediately.
              </p>
              <div className="emergency-numbers" style={{marginTop:'1rem'}}>
                <a href="tel:112" className="emergency-number-card"><div className="num">112</div><div className="label">Emergency</div></a>
                <a href="tel:102" className="emergency-number-card"><div className="num">102</div><div className="label">Ambulance</div></a>
                <a href="tel:108" className="emergency-number-card"><div className="num">108</div><div className="label">Medical</div></a>
              </div>
              <button className="btn btn-outline" style={{marginTop:'1rem',fontSize:'0.8rem'}} onClick={()=>setEmergencyAlert(false)}>
                Dismiss (I'm safe)
              </button>
            </div>
          )}

          {loading && (
            <div className="card">
              <div className="loading-overlay">
                <div className="spinner"></div>
                <div className="loading-text">Analyzing your symptoms with AI...</div>
                <div style={{fontSize:'0.78rem',color:'var(--text3)'}}>This may take a few seconds</div>
              </div>
            </div>
          )}

          {results && !results.error && (
            <div className="results-wrapper">
              <div className="tabs">
                <button className={`tab ${activeTab==='conditions'?'active':''}`} onClick={()=>setActiveTab('conditions')}>
                  Conditions
                </button>
                <button className={`tab ${activeTab==='firstaid'?'active':''}`} onClick={()=>setActiveTab('firstaid')}>
                  First Aid
                </button>
                <button className={`tab ${activeTab==='doctors'?'active':''}`} onClick={()=>setActiveTab('doctors')}>
                  Find Doctors
                </button>
              </div>

              {activeTab === 'conditions' && (
                <>
                  {results.conditions?.map((c, i) => (
                    <div className="condition-card" key={i} style={{animationDelay:`${i*0.1}s`}}>
                      <div className="condition-header">
                        <div>
                          <div className="condition-name">{c.name}</div>
                          <span className={`severity-badge severity-${c.severity}`}>
                            {c.severity}
                          </span>
                        </div>
                        <Stethoscope size={20} style={{color:'var(--text3)'}} />
                      </div>
                      <div className="confidence-bar-wrap">
                        <div className="confidence-label">
                          <span>Match Confidence</span><span>{c.confidence}%</span>
                        </div>
                        <div className="confidence-bar">
                          <div className="confidence-fill" style={{width:`${c.confidence}%`}}></div>
                        </div>
                      </div>
                      <p className="condition-desc">{c.description}</p>
                      <div className="card-title" style={{marginBottom:'0.6rem'}}>Recommended Actions</div>
                      <div className="advice-list">
                        {c.advice?.map((a, j) => (
                          <div className="advice-item" key={j}>
                            <div className="advice-dot"></div>
                            {a}
                          </div>
                        ))}
                      </div>
                      {c.specialist && (
                        <div style={{marginTop:'1rem',fontSize:'0.82rem',color:'var(--text2)'}}>
                          👨‍⚕️ <strong style={{color:'var(--accent2)'}}>See a {c.specialist}</strong>
                        </div>
                      )}
                    </div>
                  ))}
                  <div className="disclaimer">
                    <Info size={16} style={{flexShrink:0,marginTop:2}} />
                    {results.disclaimer || 'This is not a substitute for professional medical advice. Always consult a qualified doctor.'}
                  </div>
                </>
              )}

              {activeTab === 'firstaid' && (
                <div className="card">
                  <div className="card-title">Immediate First Aid Steps</div>
                  <div className="first-aid-steps">
                    {results.firstAid?.map((step, i) => (
                      <div className="first-aid-step" key={i}>
                        <div className="step-num">{i+1}</div>
                        {step}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'doctors' && (
                <div className="card">
                  <div className="card-title">Recommended Specialists</div>
                  <div className="specialty-pills">
                    {results.specialists?.map((s, i) => (
                      <span key={i} className="specialty-pill">{s}</span>
                    ))}
                  </div>
                  <div className="divider"></div>
                  <div className="card-title">Find Nearby Doctors</div>
                  <p style={{fontSize:'0.85rem',color:'var(--text2)',marginBottom:'1rem',lineHeight:1.6}}>
                    Click a specialist type to search for doctors near you on Google Maps.
                  </p>
                  <div style={{display:'flex',flexDirection:'column',gap:'0.5rem'}}>
                    {results.specialists?.map((s, i) => {
                      const query = SPECIALIST_MAP[s] || `${s} near me`;
                      return (
                        <a
                          key={i}
                          href={`https://www.google.com/maps/search/${encodeURIComponent(query)}`}
                          target="_blank"
                          rel="noreferrer"
                          style={{textDecoration:'none'}}
                        >
                          <div className="card" style={{padding:'0.85rem 1.25rem',display:'flex',alignItems:'center',gap:'0.75rem',cursor:'pointer'}}>
                            <MapPin size={16} style={{color:'var(--accent)'}} />
                            <span style={{fontSize:'0.88rem',color:'var(--text)'}}>{s}</span>
                            <span style={{marginLeft:'auto',fontSize:'0.75rem',color:'var(--accent2)'}}>Search →</span>
                          </div>
                        </a>
                      );
                    })}
                  </div>
                  <div style={{marginTop:'1.25rem',padding:'1rem',background:'var(--card2)',borderRadius:'10px',fontSize:'0.8rem',color:'var(--text2)',lineHeight:1.6}}>
                    💡 <strong>Tip:</strong> Enable location on Google Maps for accurate nearby results. You can also search on Practo or Apollo for online consultations.
                  </div>
                </div>
              )}
            </div>
          )}

          {results?.error && (
            <div className="card">
              <div style={{color:'var(--danger)',padding:'1rem',textAlign:'center'}}>
                ⚠️ {results.error}
              </div>
            </div>
          )}

          {!loading && !results && (
            <div className="card">
              <div className="empty-state">
                <Stethoscope size={48} />
                <h3>Ready to Analyze</h3>
                <p>Add your symptoms on the left and click "Analyze Symptoms" to get AI-powered health insights.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}