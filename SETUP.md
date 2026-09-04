# VKE Website v2 — Complete Setup Guide
# MongoDB · Auth · Admin Portal · User Portal · PDF Generator

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
## STEP 1 — MongoDB Atlas Setup
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. Go to cloud.mongodb.com → sign in
2. Click your cluster → Database Access → Edit user "admin"
3. Set a strong password → Save
4. Network Access → Add IP Address → Allow from Anywhere (0.0.0.0/0)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
## STEP 2 — Create server/.env
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  cd server
  copy .env.example .env      (Windows)
  cp   .env.example .env      (Mac/Linux)

Then open server/.env and set:

  MONGODB_URI   — replace YOUR_PASSWORD with your Atlas password
  JWT_SECRET    — generate with:
                  node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

Your Gmail credentials are already in the file.
SMS/WhatsApp keys can be added later via Admin → Settings.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
## STEP 3 — Create client/.env.local  (for Google Sign-In)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  cd client
  copy .env.local.example .env.local
  (Fill in REACT_APP_GOOGLE_CLIENT_ID if you want Google login)

To get Google Client ID:
  1. console.cloud.google.com → Create project
  2. APIs & Services → Credentials → Create OAuth 2.0 Client ID
  3. Application type: Web application
  4. Authorised JS origins: http://localhost:3000
  5. Copy the Client ID into client/.env.local

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
## STEP 4 — Install all dependencies
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Open Command Prompt in the vke-v2 folder:

  npm run install:all

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
## STEP 5 — Seed the database  (run ONCE only)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  npm run seed

Creates:
  ✅ Admin user: admin@vkengineering.in / Admin@1234
  ✅ 48 projects (5 featured on home page)
  ✅ 9 default services
  ✅ Staff details (5 roles)
  ✅ All settings from .env

⚠️  CHANGE THE ADMIN PASSWORD immediately after first login!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
## STEP 6 — Run locally
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  npm run dev

  Website:          http://localhost:3000
  Admin Panel:      http://localhost:3000/admin
  User Portal:      http://localhost:3000/portal
  API Health Check: http://localhost:5000/api/health

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
## STEP 7 — Deploy to Vercel
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. Push this folder to GitHub (use GitHub Desktop)
   ⚠️  .gitignore already blocks .env files — they stay local

2. Go to vercel.com → New Project → Import from GitHub

3. Vercel Settings → Environment Variables → Add ALL of these:

   Variable Name              Value
   ───────────────────────────────────────────────────────
   MONGODB_URI                full connection string with password
   JWT_SECRET                 your 64-char random string
   GOOGLE_CLIENT_ID           your google client id (if using)
   GMAIL_USER                 shuklavinod751@gmail.com
   GMAIL_PASS                 ukbwsinluaoxvkdx
   NOTIFY_EMAIL               shuklavinod751@gmail.com
   NOTIFY_PHONE               9839452401
   FAST2SMS_KEY               (from fast2sms.com)
   CALLMEBOT_PHONE            919839452401
   CALLMEBOT_APIKEY           (from callmebot activation)
   CLIENT_URL                 https://your-project.vercel.app
   REACT_APP_GOOGLE_CLIENT_ID your google client id

   Set Environment: Production + Preview + Development for all

4. Click Deploy

5. After deploy, run seed once against live DB:
   - Add MONGODB_URI to your local .env if not already
   - Run: npm run seed
   (or connect via MongoDB Atlas and it runs against the same DB)

6. Update Google OAuth:
   - console.cloud.google.com → your project → Credentials
   - Add your Vercel URL to Authorised JavaScript Origins
   - Add https://your-project.vercel.app to Authorised redirect URIs

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
## FULL FEATURE LIST
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

PUBLIC WEBSITE
  ✅ Home — hero, featured projects (admin-selectable), services, stats
  ✅ About — company history, team
  ✅ Services — fetched live from DB (admin can add/edit)
  ✅ Projects — full list with filter & search (from DB)
  ✅ Project Detail — description, images, logo, Google Maps link
  ✅ Gallery — shows only images marked "show in gallery"
  ✅ Contact — enquiry form with validation, links to portal

AUTH
  ✅ Register — email or phone, 8-char password, live strength meter
  ✅ Login — email or phone + password, or Google Sign-In
  ✅ Forgot Password — email reset link (1-hour expiry)
  ✅ Reset Password — token verified, strength enforced
  ✅ Validation — Indian phone format, email format enforced everywhere
  ✅ Google OAuth — avatar pulled from Google automatically

ADMIN PANEL  (/admin)
  ✅ Dashboard — live stats, recent enquiries, overdue alerts
  ✅ Enquiries — filter, search, pagination, escalation banner
  ✅ Enquiry Detail — full info, status update, notes, file upload
  ✅ Send Quotation — upload PDF → send to user email as attachment
                      Admin notified when delivered
  ✅ Status History — every change logged with who changed it
  ✅ User Notification — email sent to user on every status change
  ✅ Projects — add/edit/delete, upload images, showInGallery flag
  ✅ Featured Projects — choose which projects appear on home page
  ✅ Services — add/edit/delete/reorder services (live on website)
  ✅ Staff Details — add/edit roles & quantities (appears in PDF)
  ✅ Users — role management, activate/deactivate
  ✅ Settings — change ALL notification credentials from UI (no code)
  ✅ Monitoring — server health, memory, DB status, app logs, auto-refresh
  ✅ Company Profile PDF — one-click download with live data:
                            cover page, logo, services, projects, staff, legal

USER PORTAL  (/portal)
  ✅ Dashboard — stats summary, recent enquiries
  ✅ My Enquiries — full list with progress tracker (Submitted → Won)
  ✅ Escalate — raise escalation if no response for 48hrs
              Admin notified immediately via email+SMS+WhatsApp
  ✅ Profile — edit name/phone, change password
  ✅ Photo Upload — upload profile picture
              Google users get Google photo automatically
  ✅ Notifications — user receives:
              • Confirmation email when enquiry submitted
              • Status change email (every update)
              • WhatsApp when status changes
              • Quotation PDF as email attachment when sent

NOTIFICATIONS  (all configurable from Admin → Settings)
  ✅ Email (Gmail SMTP)
  ✅ SMS (Fast2SMS — 500 free/month)
  ✅ WhatsApp (CallMeBot — completely free)
  ✅ WhatsApp (Twilio — optional, paid)
  ✅ User Confirmation Email on new enquiry
  ✅ User Status Update Email on every change
  ✅ Quotation Email with PDF attachment to user
  ✅ Admin notified when quotation is successfully sent

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
## TROUBLESHOOTING
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

"Cannot find module 'dotenv'"
  → cd server && npm install && cd ..

"react-scripts: command not found"
  → cd client && npm install && cd ..

MongoDB connection failed
  → Check password in MONGODB_URI has no < > brackets
  → Check Atlas Network Access allows 0.0.0.0/0

Keeps logging out
  → JWT_SECRET must be identical in .env and Vercel env vars

Google login "client_id missing"
  → REACT_APP_GOOGLE_CLIENT_ID must be in client/.env.local
  → For Vercel: add REACT_APP_GOOGLE_CLIENT_ID as env var

Email not arriving (Vercel)
  → All env vars must be in Vercel dashboard — .env is NOT uploaded
  → Redeploy after adding env vars (required for them to take effect)

Rate limit error (X-Forwarded-For)
  → Fixed in server/index.js with app.set('trust proxy', 1)

PDF not generating
  → Uses browser print dialog — click "Save as PDF" in the dialog
  → Make sure popups are not blocked in browser

