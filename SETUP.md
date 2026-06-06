# ⚡ Quick Setup Guide

## Step 1: Install
```bash
npm install
```

## Step 2: Add API Key
Create `.env` in project root:
```
REACT_APP_ANTHROPIC_API_KEY=sk-ant-your-key-here
```

Then open `src/components/SymptomChecker.js`
Find this section (around line 60):
```js
headers: { 'Content-Type': 'application/json' },
```
Replace with:
```js
headers: {
  'Content-Type': 'application/json',
  'x-api-key': process.env.REACT_APP_ANTHROPIC_API_KEY,
  'anthropic-version': '2023-06-01',
  'anthropic-dangerous-direct-browser-access': 'true',
},
```

## Step 3: Run
```bash
npm start
```

App opens at http://localhost:3000 ✅
