import React, { useState, useEffect } from 'react';
import {
  Shield, Plus, Trash2, Download, Droplets, Moon,
  Activity, Heart, TrendingUp, Clock, X,
  ChevronDown, ChevronUp, Stethoscope, Zap, AlertCircle,
  CheckCircle, BarChart2, User
} from 'lucide-react';

const load = (key, fallback) => {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch { return fallback; }
};
const save = (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} };
const today = () => new Date().toISOString().split('T')[0];
const fmtDate = (iso) => {
  const d = new Date(iso);
  const diff = Math.floor((Date.now() - d) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff < 7) return `${diff}d ago`;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

const exportPDF = (medHistory, history, vitals, water, sleep) => {
  const win = window.open('', '_blank');
  const rows = (arr, cols) => arr.map(r =>
    `<tr>${cols.map(c => `<td>${r[c] ?? '-'}</td>`).join('')}</tr>`).join('');
  win.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8">
  <title>MedAssist AI – Health Report</title>
  <style>
    body{font-family:'Segoe UI',sans-serif;color:#1a1a2e;padding:40px;max-width:800px;margin:auto}
    h1{color:#00d4aa;font-size:28px} h2{color:#0099ff;font-size:16px;border-bottom:2px solid #e0e0e0;padding-bottom:6px;margin-top:28px}
    table{width:100%;border-collapse:collapse;margin-top:10px;font-size:13px}
    th{background:#f0f9ff;color:#333;text-align:left;padding:8px 10px;border:1px solid #ddd}
    td{padding:8px 10px;border:1px solid #ddd} tr:nth-child(even){background:#fafafa}
    .footer{margin-top:40px;font-size:11px;color:#999;text-align:center;border-top:1px solid #eee;padding-top:16px}
  </style></head><body>
  <h1>MedAssist AI – Health Report</h1>
  <p style="color:#666;font-size:13px">Generated on ${new Date().toLocaleString('en-IN')}</p>
  <h2>Medical Profile</h2>
  <p>Age: ${medHistory.age || '-'} | Gender: ${medHistory.gender || '-'} | Blood Group: ${medHistory.bloodGroup || '-'}</p>
  <p>Conditions: ${medHistory.conditions?.join(', ') || 'None'} | Medications: ${medHistory.medications || 'None'} | Allergies: ${medHistory.allergies || 'None'}</p>
  <h2>Symptom History</h2>
  ${history.length ? `<table><thead><tr><th>Date</th><th>Symptoms</th><th>Condition</th><th>Severity</th></tr></thead><tbody>
    ${rows(history.map(h => ({ date: new Date(h.date).toLocaleDateString('en-IN'), symptoms: h.symptoms, condition: h.condition, severity: h.severity || '-' })), ['date','symptoms','condition','severity'])}</tbody></table>` : '<p>No history.</p>'}
  <h2>Vitals</h2>
  ${vitals.length ? `<table><thead><tr><th>Date</th><th>BP</th><th>Sugar</th><th>Weight</th><th>Pulse</th></tr></thead><tbody>
    ${rows(vitals.map(v => ({ date: new Date(v.date).toLocaleDateString('en-IN'), bp: v.bp||'-', sugar: v.sugar||'-', weight: v.weight||'-', pulse: v.pulse||'-' })), ['date','bp','sugar','weight','pulse'])}</tbody></table>` : '<p>No vitals.</p>'}
  <div class="footer">Not a substitute for professional medical advice.</div>
  </body></html>`);
  win.document.close();
  setTimeout(() => win.print(), 500);
};

function Section({ icon, title, accentColor, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{
      background: 'var(--card)', border: '1px solid var(--border)',
      borderRadius: 16, marginBottom: '1rem', overflow: 'hidden',
      transition: 'border-color 0.2s',
    }}>
      <button onClick={() => setOpen(o => !o)} style={{
        width: '100%', background: 'none', border: 'none', cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '1.1rem 1.5rem', color: 'var(--text)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', fontWeight: 600, fontSize: '0.85rem' }}>
          <span style={{
            width: 30, height: 30, borderRadius: 8,
            background: `${accentColor}18`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: accentColor, flexShrink: 0
          }}>{icon}</span>
          {title}
        </div>
        <span style={{ color: 'var(--text3)', display: 'flex' }}>
          {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </span>
      </button>
      {open && <div style={{ padding: '0 1.5rem 1.5rem' }}>{children}</div>}
    </div>
  );
}

function StatCard({ label, value, unit, accent }) {
  return (
    <div style={{
      background: 'var(--card)', border: '1px solid var(--border)',
      borderRadius: 14, padding: '1.25rem 1rem',
      position: 'relative', overflow: 'hidden',
      transition: 'border-color 0.2s, box-shadow 0.2s',
    }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: accent, opacity: 0.7 }} />
      <div style={{ fontFamily: 'monospace', fontSize: '1.6rem', fontWeight: 600, color: accent, lineHeight: 1, marginBottom: 6 }}>
        {value ?? <span style={{ color: 'var(--text3)', fontSize: '1.2rem' }}>—</span>}
        {value && unit && <span style={{ fontSize: '0.65rem', opacity: 0.7, marginLeft: 3 }}>{unit}</span>}
      </div>
      <div style={{ fontSize: '0.65rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text3)' }}>
        {label}
      </div>
    </div>
  );
}

export default function MedicalHistory({ medHistory, setMedHistory }) {
  const CONDITIONS = ['Diabetes', 'Hypertension', 'Asthma', 'Heart Disease', 'Thyroid', 'Arthritis', 'Migraine', 'Anemia'];
  const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const [history, setHistory] = useState(() => load('symptom_history', []));
  const [vitals, setVitals] = useState(() => load('vitals_log', []));
  const [vForm, setVForm] = useState({ bp: '', sugar: '', weight: '', pulse: '' });
  const [water, setWater] = useState(() => load('water_log', []));
  const [sleep, setSleep] = useState(() => load('sleep_log', []));
  const [glasses, setGlasses] = useState(() => {
    const t = load('water_log', []).find(w => w.date === today());
    return t?.glasses ?? 0;
  });
  const [sleepHours, setSleepHours] = useState('');

  useEffect(() => { save('vitals_log', vitals); }, [vitals]);
  useEffect(() => { save('water_log', water); }, [water]);
  useEffect(() => { save('sleep_log', sleep); }, [sleep]);

  const addGlass = () => {
    const g = glasses + 1; setGlasses(g);
    setWater([{ date: today(), glasses: g }, ...water.filter(w => w.date !== today())]);
  };
  const removeGlass = () => {
    const g = Math.max(0, glasses - 1); setGlasses(g);
    setWater([{ date: today(), glasses: g }, ...water.filter(w => w.date !== today())]);
  };
  const logSleep = () => {
    if (!sleepHours || isNaN(sleepHours)) return;
    setSleep([{ date: today(), hours: parseFloat(sleepHours) }, ...sleep.filter(s => s.date !== today())]);
    setSleepHours('');
  };
  const addVital = () => {
    if (!vForm.bp && !vForm.sugar && !vForm.weight && !vForm.pulse) return;
    setVitals(prev => [{ ...vForm, date: new Date().toISOString() }, ...prev]);
    setVForm({ bp: '', sugar: '', weight: '', pulse: '' });
  };
  const toggleCondition = (c) => {
    setMedHistory(h => ({
      ...h,
      conditions: h.conditions?.includes(c)
        ? h.conditions.filter(x => x !== c)
        : [...(h.conditions || []), c]
    }));
  };

  const lastVital = vitals[0];
  const todayWater = water.find(w => w.date === today())?.glasses ?? 0;
  const todaySleep = sleep.find(s => s.date === today())?.hours ?? null;

  const severityColor = (s) => s === 'High' ? 'var(--danger)' : s === 'Medium' ? 'var(--warning)' : 'var(--success)';
  const severityBg = (s) => s === 'High' ? 'rgba(255,71,87,0.1)' : s === 'Medium' ? 'rgba(255,165,2,0.1)' : 'rgba(46,213,115,0.1)';

  const inputStyle = {
    width: '100%', background: 'var(--card2)',
    border: '1px solid var(--border)', borderRadius: 10,
    color: 'var(--text)', padding: '0.7rem 1rem',
    fontSize: '0.88rem', outline: 'none',
    fontFamily: 'Sora, sans-serif', boxSizing: 'border-box',
  };

  const selectStyle = {
    ...inputStyle, cursor: 'pointer',
  };

  const labelStyle = {
    display: 'block', fontSize: '0.72rem', fontWeight: 600,
    letterSpacing: '0.07em', textTransform: 'uppercase',
    color: 'var(--text2)', marginBottom: '0.45rem',
  };

  return (
    <div className="page" style={{ maxWidth: 900 }}>

      {/* HEADER */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.5rem' }}>
            <Shield size={26} style={{ color: 'var(--accent)' }} />
            <h1 className="page-title" style={{ marginBottom: 0 }}>Medical History</h1>
          </div>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>Track your vitals, symptoms and daily wellness in one place.</p>
        </div>
        <button
          onClick={() => exportPDF(medHistory, history, vitals, water, sleep)}
          className="btn btn-primary"
          style={{ padding: '0.75rem 1.4rem', whiteSpace: 'nowrap' }}
        >
          <Download size={14} /> Export PDF
        </button>
      </div>

      {/* STATS */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        gap: '0.75rem', marginBottom: '1.5rem'
      }}>
        <StatCard label="Symptom Checks" value={history.length} accent="var(--accent)" />
        <StatCard label="Today's Water" value={todayWater} unit="gl" accent="#38bdf8" />
        <StatCard label="Last Sleep" value={todaySleep ?? sleep[0]?.hours ?? null} unit="hrs" accent="#a78bfa" />
        <StatCard label="Blood Pressure" value={lastVital?.bp || null} accent="var(--warning)" />
        <StatCard label="Weight" value={lastVital?.weight || null} unit={lastVital?.weight ? 'kg' : ''} accent="#ec4899" />
      </div>

      {/* SYMPTOM HISTORY */}
      <Section icon={<Clock size={14} />} title="Symptom History" accentColor="var(--accent)">
        {history.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text3)', padding: '2rem', fontSize: '0.85rem' }}>
            <Stethoscope size={28} style={{ display: 'block', margin: '0 auto 8px', opacity: 0.3 }} />
            No symptom checks yet — use the Symptom Checker to get started.
          </div>
        ) : (
          <>
            {history.map((h, i) => (
              <div key={i} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                flexWrap: 'wrap', gap: '0.5rem',
                padding: '0.85rem 1rem',
                background: 'var(--bg2)', borderRadius: 10,
                borderLeft: `3px solid ${severityColor(h.severity)}`,
                marginBottom: '0.4rem',
              }}>
                <div>
                  <div style={{ fontSize: '0.87rem', fontWeight: 600, color: 'var(--text)', marginBottom: 3 }}>
                    {h.condition || 'Unknown Condition'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text3)' }}>{h.symptoms}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {h.severity && (
                    <span style={{
                      fontSize: '0.65rem', padding: '3px 8px', borderRadius: 20,
                      fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
                      background: severityBg(h.severity), color: severityColor(h.severity),
                    }}>{h.severity}</span>
                  )}
                  <span style={{ fontSize: '0.7rem', color: 'var(--text3)' }}>{fmtDate(h.date)}</span>
                  <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text3)', display: 'flex', padding: 2 }}
                    onClick={() => setHistory(prev => { const n = prev.filter((_, j) => j !== i); save('symptom_history', n); return n; })}>
                    <X size={13} />
                  </button>
                </div>
              </div>
            ))}
            <button className="btn btn-outline" style={{ marginTop: '0.75rem', fontSize: '0.78rem', padding: '0.4rem 0.9rem' }}
              onClick={() => { setHistory([]); save('symptom_history', []); }}>
              <Trash2 size={11} /> Clear all
            </button>
          </>
        )}
      </Section>

      {/* VITALS */}
      <Section icon={<TrendingUp size={14} />} title="Vitals Tracker" accentColor="var(--warning)">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
          {[
            { label: 'Blood Pressure', placeholder: '120/80', key: 'bp', icon: <Heart size={13} /> },
            { label: 'Sugar (mg/dL)', placeholder: '90', key: 'sugar', icon: <Activity size={13} /> },
            { label: 'Weight (kg)', placeholder: '70', key: 'weight', icon: <BarChart2 size={13} /> },
            { label: 'Pulse (bpm)', placeholder: '72', key: 'pulse', icon: <Zap size={13} /> },
          ].map(f => (
            <div key={f.key}>
              <label style={labelStyle}>{f.label}</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)', pointerEvents: 'none' }}>
                  {f.icon}
                </span>
                <input
                  style={{ ...inputStyle, paddingLeft: '2.1rem' }}
                  placeholder={f.placeholder}
                  value={vForm[f.key]}
                  onChange={e => setVForm(p => ({ ...p, [f.key]: e.target.value }))}
                />
              </div>
            </div>
          ))}
        </div>
        <button onClick={addVital} className="btn btn-primary">
          <Plus size={13} /> Log Vitals
        </button>

        {vitals.length > 0 && (
          <>
            <div style={{ height: 1, background: 'var(--border)', margin: '1.25rem 0' }} />
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                <thead>
                  <tr>
                    {['Date', 'Blood Pressure', 'Sugar', 'Weight', 'Pulse', ''].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '0.5rem 0.75rem', color: 'var(--text3)', fontWeight: 600, fontSize: '0.65rem', letterSpacing: '0.08em', textTransform: 'uppercase', borderBottom: '1px solid var(--border)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {vitals.map((v, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '0.65rem 0.75rem', color: 'var(--text2)', fontSize: '0.75rem' }}>{fmtDate(v.date)}</td>
                      <td style={{ padding: '0.65rem 0.75rem', color: 'var(--text)', fontFamily: 'monospace' }}>{v.bp || '—'}</td>
                      <td style={{ padding: '0.65rem 0.75rem', color: 'var(--text)', fontFamily: 'monospace' }}>{v.sugar || '—'}</td>
                      <td style={{ padding: '0.65rem 0.75rem', color: 'var(--text)', fontFamily: 'monospace' }}>{v.weight ? v.weight + ' kg' : '—'}</td>
                      <td style={{ padding: '0.65rem 0.75rem', color: 'var(--text)', fontFamily: 'monospace' }}>{v.pulse ? v.pulse + ' bpm' : '—'}</td>
                      <td style={{ padding: '0.65rem 0.75rem' }}>
                        <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text3)', display: 'flex' }}
                          onClick={() => setVitals(p => p.filter((_, j) => j !== i))}>
                          <X size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Section>

      {/* WATER & SLEEP */}
      <Section icon={<Droplets size={14} />} title="Water & Sleep Tracker" accentColor="#38bdf8">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>

          {/* Water */}
          <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderTop: '2px solid #38bdf8', borderRadius: 12, padding: '1.25rem' }}>
            <div style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#38bdf8', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 5 }}>
              <Droplets size={12} /> Water Intake
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <button onClick={removeGlass} style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--card)', border: '1px solid var(--border)', color: 'var(--text)', fontSize: '1.1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>−</button>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', fontFamily: 'Georgia, serif', color: '#38bdf8', lineHeight: 1 }}>{glasses}</div>
                <div style={{ fontSize: '0.6rem', color: 'var(--text3)', marginTop: 3, letterSpacing: '0.06em' }}>/ 8 GLASSES</div>
              </div>
              <button onClick={addGlass} style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(56,189,248,0.15)', border: '1px solid rgba(56,189,248,0.3)', color: '#38bdf8', fontSize: '1.1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
            </div>
            <div style={{ height: 4, background: 'var(--border)', borderRadius: 99, overflow: 'hidden', marginBottom: 6 }}>
              <div style={{ height: '100%', borderRadius: 99, width: Math.min(100, (glasses / 8) * 100) + '%', background: 'linear-gradient(90deg, #38bdf8, #0ea5e9)', transition: 'width 0.5s ease' }} />
            </div>
            <div style={{ fontSize: '0.68rem', color: glasses >= 8 ? 'var(--success)' : 'var(--text3)' }}>
              {glasses >= 8 ? '✓ Daily goal reached!' : `${8 - glasses} glasses remaining`}
            </div>
          </div>

          {/* Sleep */}
          <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderTop: '2px solid #a78bfa', borderRadius: 12, padding: '1.25rem' }}>
            <div style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#a78bfa', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 5 }}>
              <Moon size={12} /> Sleep Log
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
              <input type="number" min="0" max="24" step="0.5" placeholder="Hours e.g. 7.5"
                value={sleepHours} onChange={e => setSleepHours(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && logSleep()}
                style={{ ...inputStyle, flex: 1 }} />
              <button onClick={logSleep} className="btn btn-primary" style={{ background: 'linear-gradient(135deg,#a78bfa,#7c3aed)', whiteSpace: 'nowrap' }}>Log</button>
            </div>
            {sleep.length === 0 && <div style={{ fontSize: '0.78rem', color: 'var(--text3)' }}>No sleep data yet.</div>}
            {sleep.slice(0, 5).map((s, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.45rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.78rem' }}>
                <span style={{ color: 'var(--text2)' }}>{fmtDate(s.date)}</span>
                <span style={{ fontWeight: 700, color: s.hours >= 7 ? 'var(--success)' : s.hours >= 5 ? 'var(--warning)' : 'var(--danger)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  {s.hours}h {s.hours >= 7 ? <CheckCircle size={11} /> : <AlertCircle size={11} />}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* MEDICAL PROFILE */}
      <Section icon={<User size={14} />} title="Medical Profile" accentColor="#ec4899" defaultOpen={false}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
          <div>
            <label style={labelStyle}>Age</label>
            <input style={inputStyle} type="number" placeholder="Your age"
              value={medHistory.age || ''} onChange={e => setMedHistory(h => ({ ...h, age: e.target.value }))} />
          </div>
          <div>
            <label style={labelStyle}>Gender</label>
            <select style={selectStyle} value={medHistory.gender || ''} onChange={e => setMedHistory(h => ({ ...h, gender: e.target.value }))}>
              <option value="">Select gender</option>
              <option>Male</option><option>Female</option><option>Other</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Blood Group</label>
            <select style={selectStyle} value={medHistory.bloodGroup || ''} onChange={e => setMedHistory(h => ({ ...h, bloodGroup: e.target.value }))}>
              <option value="">Select</option>
              {BLOOD_GROUPS.map(b => <option key={b}>{b}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Medications</label>
            <input style={inputStyle} placeholder="e.g. Metformin 500mg"
              value={medHistory.medications || ''} onChange={e => setMedHistory(h => ({ ...h, medications: e.target.value }))} />
          </div>
        </div>

        <label style={labelStyle}>Known Conditions</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1rem' }}>
          {CONDITIONS.map(c => {
            const active = medHistory.conditions?.includes(c);
            return (
              <button key={c} onClick={() => toggleCondition(c)} style={{
                padding: '0.38rem 0.9rem', borderRadius: 20, fontSize: '0.78rem',
                cursor: 'pointer', fontFamily: 'Sora, sans-serif', fontWeight: 500,
                border: `1px solid ${active ? 'rgba(236,72,153,0.4)' : 'var(--border)'}`,
                background: active ? 'rgba(236,72,153,0.12)' : 'var(--card2)',
                color: active ? '#ec4899' : 'var(--text2)',
                transition: 'all 0.15s',
              }}>
                {c}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div>
            <label style={labelStyle}>Allergies</label>
            <input style={inputStyle} placeholder="e.g. Penicillin, Pollen"
              value={medHistory.allergies || ''} onChange={e => setMedHistory(h => ({ ...h, allergies: e.target.value }))} />
          </div>
          <div>
            <label style={labelStyle}>Additional Notes</label>
            <input style={inputStyle} placeholder="Notes for your doctor"
              value={medHistory.notes || ''} onChange={e => setMedHistory(h => ({ ...h, notes: e.target.value }))} />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.72rem', color: 'var(--text3)', marginTop: '1.25rem' }}>
          <Shield size={11} /> All data is stored locally on your device only. Nothing is sent to any server.
        </div>
      </Section>

    </div>
  );
}