# 🏥 MedAssist AI — Symptom Checker

A professional AI-powered symptom checker and health assistant built with React + Claude AI API.

## 🚀 Setup & Run

### 1. Install Dependencies
```bash
npm install
```

### 2. Add Your API Key
Open `src/components/SymptomChecker.js` and find this line:
```js
const response = await fetch('https://api.anthropic.com/v1/messages', {
```
The app uses the Anthropic Claude API. You need to set up a **proxy server** or use a `.env` file:

Create a `.env` file in the root:
```
REACT_APP_ANTHROPIC_API_KEY=your_api_key_here
```

Then in `SymptomChecker.js`, add the header:
```js
headers: {
  'Content-Type': 'application/json',
  'x-api-key': process.env.REACT_APP_ANTHROPIC_API_KEY,
  'anthropic-version': '2023-06-01',
  'anthropic-dangerous-direct-browser-access': 'true',
},
```

### 3. Start Development Server
```bash
npm start
```

### 4. Build for Production
```bash
npm run build
```

---

## ✨ Features

### 🔍 Symptom Checker
- Add symptoms via text input or quick-select chips
- AI analysis powered by Claude (2-3 most likely conditions)
- Confidence scores with visual bars
- Severity levels (Mild / Moderate / Serious)
- Detailed advice per condition
- **English & Hindi language support**

### 🏥 Medical History
- Store age, gender, blood group
- Pre-existing conditions (14 common conditions)
- Current medications and allergies
- AI uses this context for personalized analysis

### 🚨 Emergency Mode
- Auto-detects emergency symptoms and shows alert
- India emergency numbers (112, 102, 108, 1066, etc.)
- 6 emergency type guides (Heart Attack, Stroke, Seizure, etc.)
- Step-by-step first aid instructions
- Complete CPR quick guide

### 👨‍⚕️ Doctor Finder
- Recommends specialist type based on AI analysis
- One-click Google Maps search for nearby doctors
- Tips for online consultation platforms (Practo, Apollo)

---

## 🛠 Tech Stack
- **React 18** — Frontend
- **Claude Sonnet API** — AI analysis
- **Lucide React** — Icons
- **Google Fonts** — Sora + DM Serif Display
- **CSS Variables** — Dark theme design system

---

## 📁 Project Structure
```
src/
├── App.js                    # Main app with navigation
├── index.css                 # Complete design system
└── components/
    ├── SymptomChecker.js     # Main symptom analysis page
    ├── MedicalHistory.js     # Patient history form
    └── EmergencyPage.js      # Emergency guides & numbers
```

---

## ⚠️ Disclaimer
This application is for educational/hackathon purposes. It is NOT a substitute for professional medical advice. Always consult a qualified healthcare provider.

---

## 🏆 Hackathon Tips
- **Demo flow**: Enter 2-3 symptoms → Show AI analysis → Show doctor finder → Show emergency mode
- **Pitch**: "1.4B people, 1 doctor per 834 patients — MedAssist AI bridges the gap"
- **Highlight**: Hindi language support for rural India use case
