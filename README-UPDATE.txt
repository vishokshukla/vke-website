VKE - profile update (diff only). Copy these files over your project, keeping the same folder paths.
No npm install needed. No reseed needed.

Then: git add . && git commit && git push  (Vercel redeploys)

Vercel env vars to confirm (Project > Settings > Environment Variables), then REDEPLOY:
  MONGODB_URI, JWT_SECRET, CLIENT_URL, GMAIL_USER, GMAIL_PASS (or set Gmail in Admin > Settings)
  REACT_APP_GOOGLE_CLIENT_ID  (optional - app now works without it; Google button hidden)

After deploy:
  Admin > Profile Settings  : show/hide sections, turnover, company details
  Admin > Tools & Tackles   : add equipment
  Admin > Company Profile PDF / public /company-profile : Preview, Download, Email PDF
