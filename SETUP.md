# VKE Website — Setup & Deployment Guide

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
## RUNNING LOCALLY — Step by Step
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

### Step 1 — Prerequisites (install once)
Download Node.js LTS from https://nodejs.org and install it.

Verify in Command Prompt:
  node --version   → should show v18 or v20 or v22
  npm --version    → should show 9 or 10

### Step 2 — Install ALL dependencies
Open Command Prompt inside the vke-website folder:

  npm run install:all

This runs npm install in three places: root, client/, and server/.
It takes 2–3 minutes the first time.

### Step 3 — Create your .env file

  cd server
  copy .env.example .env

Then open server\.env in Notepad and fill in your real values.
Save the file. Go back to the root:

  cd ..

### Step 4 — Run the website

  npm run dev

Open browser: http://localhost:3000
API runs at:  http://localhost:5000

The console shows which notifications are active:
  Email            ✅  (GMAIL_PASS)
  SMS              ✅  (FAST2SMS_KEY)
  WhatsApp (Bot)   ✅  (CALLMEBOT_APIKEY)
  WhatsApp (Twilio)❌ not set

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
## DEPLOYING ON VERCEL
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Vercel hosts both the React frontend and Node.js API together.
Free plan is enough for this website.

### Step 1 — Push code to GitHub
1. Create account at github.com
2. Create new repository called "vke-website"
3. Upload your vke-website folder to it
   (Use GitHub Desktop app — easiest: desktop.github.com)

   IMPORTANT: .env file is in .gitignore — it will NOT be uploaded.
   Your credentials stay on your computer only.

### Step 2 — Deploy to Vercel
1. Go to vercel.com → Sign up with GitHub
2. Click "Add New Project"
3. Import your vke-website repository
4. Vercel auto-detects the vercel.json config
5. Click Deploy — first deploy takes ~2 minutes

### Step 3 — Set Environment Variables on Vercel
This replaces your .env file on the server.

In Vercel dashboard:
  → Your project → Settings → Environment Variables

Add each variable one by one:

  Variable Name        Value
  ─────────────────────────────────────────
  GMAIL_USER           shuklavinod751@gmail.com
  GMAIL_PASS           your_16_char_app_password
  NOTIFY_EMAIL         shuklavinod751@gmail.com
  NOTIFY_PHONE         9839452401
  FAST2SMS_KEY         your_fast2sms_key
  CALLMEBOT_PHONE      919839452401
  CALLMEBOT_APIKEY     your_callmebot_key
  TWILIO_SID           (only if using Twilio)
  TWILIO_TOKEN         (only if using Twilio)
  TWILIO_WA_FROM       whatsapp:+14155238886
  TWILIO_WA_TO         whatsapp:+919839452401

  Environment: select "Production", "Preview", and "Development"

Click Save after each one.

### Step 4 — Redeploy after adding env vars
In Vercel dashboard → Deployments → click the three dots on latest → Redeploy
(Environment variables only take effect after a fresh deploy)

### Step 5 — Add custom domain (optional)
In Vercel dashboard → Your project → Settings → Domains
Add your domain (e.g. vkengineering.in) and follow the DNS instructions.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
## TROUBLESHOOTING
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ERROR: Cannot find module 'dotenv'
  Fix: You did not run npm install inside the server folder.
  Run:   cd server && npm install && cd ..

ERROR: react-scripts command not found
  Fix: Client dependencies not installed.
  Run:   cd client && npm install && cd ..

ERROR: EADDRINUSE :::5000 (port already in use)
  Fix: Add PORT=3001 to server/.env

ERROR: Proxy error ECONNREFUSED
  This means the React app (port 3000) is running but the
  Node server (port 5000) crashed. Check the [0] server log
  lines above in the console for the real error.

ERROR: Email not arriving
  1. GMAIL_PASS must be a 16-char App Password, NOT your Gmail password
  2. Enable 2-Step Verification first at myaccount.google.com
  3. Check spam/junk folder

ERROR: .env file not being read on Windows
  File must be named exactly .env (no .txt extension)
  In Notepad: File → Save As → filename: .env → Save as type: All Files

ERROR on Vercel: notifications not working
  Env vars were added but you didn't redeploy.
  Go to Vercel → Deployments → Redeploy.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
## FILE STRUCTURE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

vke-website/
├── client/                   React frontend
│   └── src/
│       ├── assets/gallery/   ← DROP YOUR PHOTOS HERE
│       ├── pages/            Home, About, Services, Projects, Gallery, Contact
│       └── components/       Navbar, Footer, Logo
├── server/
│   ├── .env.example          ← template (safe to share)
│   ├── .env                  ← YOUR SECRETS (never share)
│   ├── index.js              Express API
│   └── data/projects.json    Projects list
├── vercel.json               Vercel deployment config
└── SETUP.md                  This file

