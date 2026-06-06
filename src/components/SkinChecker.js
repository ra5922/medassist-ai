import React, { useState, useRef } from 'react';
import { Upload, Camera, X, Scan } from 'lucide-react';

export default function SkinChecker() {
  const [image, setImage] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const fileRef = useRef();

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      setImage(e.target.result);
      setImageBase64(e.target.result.split(',')[1]);
      setResult(null);
    };
    reader.readAsDataURL(file);
  };

  const analyze = async () => {
    if (!imageBase64) return;
    setLoading(true);
    setResult(null);
    const prompt = `You are a dermatology AI assistant. Analyze this skin condition image and respond ONLY with a valid JSON object (no markdown, no backticks):
{
  "conditions": [
    {
      "name": "Condition name",
      "confidence": 70,
      "severity": "mild|moderate|serious",
      "description": "Brief description",
      "advice": ["Advice 1", "Advice 2", "Advice 3"],
      "seeDoctor": true
    }
  ],
  "generalAdvice": "General skincare advice",
  "urgency": "routine|soon|urgent",
  "disclaimer": "Not a substitute for professional diagnosis."
}
Provide 1-2 most likely conditions. Be helpful but cautious.`;

    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.REACT_APP_GROQ_API_KEY}`
        },
        body: JSON.stringify({
          model: 'meta-llama/llama-4-scout-17b-16e-instruct',
          messages: [{
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${imageBase64}` } }
            ]
          }],
          max_tokens: 1000
        })
      });
      const data = await response.json();
      const text = data.choices[0].message.content;
      const clean = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean);
      setResult(parsed);
    } catch (e) {
      setResult({ error: 'Could not analyze image. Make sure your Groq key supports vision models.' });
    }
    setLoading(false);
  };

  const getSeverityClass = (s) => {
    if (s === 'mild') return 'severity-mild';
    if (s === 'moderate') return 'severity-moderate';
    return 'severity-serious';
  };

  const urgencyColor = { routine: 'var(--success)', soon: 'var(--warning)', urgent: 'var(--danger)' };

  return (
    <div style={{maxWidth:700,margin:'0 auto',padding:'2rem',position:'relative',zIndex:1}}>
      <div style={{display:'flex',alignItems:'center',gap:'0.75rem',marginBottom:'0.5rem'}}>
        <Camera size={28} style={{color:'var(--accent)'}}/>
        <h1 style={{fontFamily:"'DM Serif Display',serif",fontSize:'2rem'}}>Skin Condition Checker</h1>
      </div>
      <p style={{color:'var(--text2)',fontSize:'0.9rem',marginBottom:'2rem',lineHeight:1.6}}>
        Upload a clear photo of the affected skin area for AI-powered analysis. Works best with well-lit, close-up images.
      </p>

      {/* Upload Area */}
      <div
        className="card"
        style={{
          border: image ? '1px solid rgba(0,212,170,0.3)' : '2px dashed var(--border)',
          cursor:'pointer', textAlign:'center', padding:'2rem',
          transition:'all 0.3s', marginBottom:'1.5rem'
        }}
        onClick={() => !image && fileRef.current.click()}
        onDragOver={e => e.preventDefault()}
        onDrop={e => { e.preventDefault(); handleFile(e.dataTransfer.files[0]); }}
      >
        <input
          ref={fileRef} type="file" accept="image/*"
          style={{display:'none'}}
          onChange={e => handleFile(e.target.files[0])}
        />
        {image ? (
          <div style={{position:'relative',display:'inline-block'}}>
            <img src={image} alt="skin" style={{maxWidth:'100%',maxHeight:300,borderRadius:12,display:'block'}}/>
            <button
              onClick={e => { e.stopPropagation(); setImage(null); setImageBase64(null); setResult(null); }}
              style={{
                position:'absolute',top:-10,right:-10,
                background:'var(--danger)',border:'none',color:'white',
                width:28,height:28,borderRadius:'50%',cursor:'pointer',
                display:'flex',alignItems:'center',justifyContent:'center'
              }}
            ><X size={14}/></button>
          </div>
        ) : (
          <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:'0.75rem',color:'var(--text2)'}}>
            <Upload size={40} style={{opacity:0.4}}/>
            <div>
              <div style={{fontSize:'0.95rem',marginBottom:'0.25rem'}}>Drop image here or click to upload</div>
              <div style={{fontSize:'0.78rem',color:'var(--text3)'}}>JPG, PNG supported • Clear, close-up photos work best</div>
            </div>
          </div>
        )}
      </div>

      {image && (
        <button className="btn btn-primary btn-full" onClick={analyze} disabled={loading}>
          <Scan size={15}/>
          {loading ? 'Analyzing skin condition...' : 'Analyze Skin Condition'}
        </button>
      )}

      {loading && (
        <div className="card" style={{marginTop:'1.5rem'}}>
          <div className="loading-overlay">
            <div className="spinner"></div>
            <div className="loading-text">Analyzing skin condition with AI...</div>
          </div>
        </div>
      )}

      {result && !result.error && (
        <div style={{marginTop:'1.5rem',display:'flex',flexDirection:'column',gap:'1rem'}}>
          {result.urgency && (
            <div style={{
              padding:'0.75rem 1.25rem',
              background:`${urgencyColor[result.urgency]}15`,
              border:`1px solid ${urgencyColor[result.urgency]}40`,
              borderRadius:10,fontSize:'0.85rem',
              color:urgencyColor[result.urgency],
              display:'flex',alignItems:'center',gap:'0.5rem'
            }}>
              ⏱ Urgency: <strong style={{textTransform:'capitalize'}}>{result.urgency}</strong>
              {result.urgency === 'urgent' && ' — See a doctor as soon as possible'}
              {result.urgency === 'soon' && ' — Book an appointment within a few days'}
              {result.urgency === 'routine' && ' — Can be addressed at your next regular checkup'}
            </div>
          )}

          {result.conditions?.map((c, i) => (
            <div className="condition-card" key={i}>
              <div className="condition-header">
                <div>
                  <div className="condition-name">{c.name}</div>
                  <span className={`severity-badge severity-${c.severity}`}>{c.severity}</span>
                </div>
                <Camera size={20} style={{color:'var(--text3)'}}/>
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
                    <div className="advice-dot"></div>{a}
                  </div>
                ))}
              </div>
              {c.seeDoctor && (
                <div style={{marginTop:'1rem',fontSize:'0.82rem',color:'var(--warning)'}}>
                  👨‍⚕️ <strong>Recommend seeing a Dermatologist</strong>
                </div>
              )}
            </div>
          ))}

          {result.generalAdvice && (
            <div className="card" style={{background:'rgba(0,153,255,0.05)',border:'1px solid rgba(0,153,255,0.2)'}}>
              <div className="card-title" style={{color:'var(--accent2)'}}>General Skincare Advice</div>
              <p style={{fontSize:'0.88rem',color:'var(--text2)',lineHeight:1.6}}>{result.generalAdvice}</p>
            </div>
          )}

          <div className="disclaimer">
            <span style={{flexShrink:0}}>⚠️</span>
            {result.disclaimer || 'This is not a medical diagnosis. Please consult a dermatologist for proper evaluation.'}
          </div>
        </div>
      )}

      {result?.error && (
        <div className="card" style={{marginTop:'1.5rem'}}>
          <div style={{color:'var(--warning)',padding:'1rem',textAlign:'center',fontSize:'0.88rem'}}>
            ⚠️ {result.error}
            <div style={{marginTop:'0.5rem',color:'var(--text3)',fontSize:'0.78rem'}}>
              Note: Vision support requires a Groq model that supports images (llama-4-scout).
            </div>
          </div>
        </div>
      )}
    </div>
  );
}