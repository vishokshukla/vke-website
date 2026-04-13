require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const nodemailer = require('nodemailer');
const https = require('https');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// ─────────────────────────────────────────────
// CONFIG — edit these values
// ─────────────────────────────────────────────
const CONFIG = {
  // YOUR Gmail address (the one that sends the alert)
  GMAIL_USER: process.env.GMAIL_USER,

  // Gmail App Password (NOT your normal Gmail password — see README for how to generate)
  GMAIL_PASS: process.env.GMAIL_PASS,

  // Email address(es) that receive the enquiry alert (can be same as above)
  NOTIFY_EMAIL: process.env.NOTIFY_EMAIL,

  // Your mobile number for SMS alerts (Indian number, no +91, just 10 digits)
  NOTIFY_PHONE: process.env.NOTIFY_PHONE,

  // Fast2SMS API key — free at fast2sms.com (500 free SMS/month)
  FAST2SMS_KEY: process.env.FAST2SMS_KEY,
};
// ─────────────────────────────────────────────

// In-memory store (enquiries survive until server restart)
let enquiries = [];

// ── Email sender via Gmail ──
async function sendEmailAlert(enquiry) {
  if (CONFIG.GMAIL_PASS === 'YOUR_APP_PASSWORD_HERE') {
    console.log('⚠️  Email skipped — Gmail App Password not configured');
    return;
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: CONFIG.GMAIL_USER,
      pass: CONFIG.GMAIL_PASS,
    },
  });

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #ddd;border-radius:8px;overflow:hidden">
      <div style="background:#0f1623;padding:20px 24px">
        <div style="color:#29A9E1;font-size:20px;font-weight:bold;letter-spacing:1px">🔥 V K ENGINEERING</div>
        <div style="color:#8fa3bb;font-size:12px;letter-spacing:2px;text-transform:uppercase;margin-top:4px">New Enquiry</div>
      </div>
      <div style="padding:24px;background:#fff">
        <table style="width:100%;border-collapse:collapse">
          <tr style="background:#f7f9fc"><td style="padding:10px 14px;font-size:12px;color:#666;text-transform:uppercase;letter-spacing:1px;width:140px;font-weight:bold">Name</td><td style="padding:10px 14px;font-size:15px;color:#1a1a1a;font-weight:bold">${enquiry.name}</td></tr>
          <tr><td style="padding:10px 14px;font-size:12px;color:#666;text-transform:uppercase;letter-spacing:1px;font-weight:bold">Company</td><td style="padding:10px 14px;font-size:14px;color:#333">${enquiry.company || '—'}</td></tr>
          <tr style="background:#f7f9fc"><td style="padding:10px 14px;font-size:12px;color:#666;text-transform:uppercase;letter-spacing:1px;font-weight:bold">📞 Phone</td><td style="padding:10px 14px;font-size:16px;color:#1a7fb0;font-weight:bold"><a href="tel:+91${enquiry.phone}" style="color:#1a7fb0;text-decoration:none">+91 ${enquiry.phone}</a></td></tr>
          <tr><td style="padding:10px 14px;font-size:12px;color:#666;text-transform:uppercase;letter-spacing:1px;font-weight:bold">✉️ Email</td><td style="padding:10px 14px;font-size:14px;color:#333"><a href="mailto:${enquiry.email}" style="color:#1a7fb0">${enquiry.email}</a></td></tr>
          <tr style="background:#f7f9fc"><td style="padding:10px 14px;font-size:12px;color:#666;text-transform:uppercase;letter-spacing:1px;font-weight:bold">📍 Location</td><td style="padding:10px 14px;font-size:14px;color:#333">${enquiry.location}</td></tr>
          <tr><td style="padding:10px 14px;font-size:12px;color:#666;text-transform:uppercase;letter-spacing:1px;font-weight:bold">Service</td><td style="padding:10px 14px"><span style="background:#e8f4fd;color:#1a7fb0;padding:4px 10px;border-radius:4px;font-size:13px;font-weight:bold">${enquiry.service}</span></td></tr>
          <tr style="background:#f7f9fc"><td style="padding:10px 14px;font-size:12px;color:#666;text-transform:uppercase;letter-spacing:1px;font-weight:bold">Building</td><td style="padding:10px 14px;font-size:14px;color:#333">${enquiry.buildingType || '—'}</td></tr>
          <tr><td style="padding:10px 14px;font-size:12px;color:#666;text-transform:uppercase;letter-spacing:1px;font-weight:bold">Message</td><td style="padding:10px 14px;font-size:14px;color:#333;font-style:italic">${enquiry.message || '—'}</td></tr>
          <tr style="background:#f7f9fc"><td style="padding:10px 14px;font-size:12px;color:#666;text-transform:uppercase;letter-spacing:1px;font-weight:bold">Submitted</td><td style="padding:10px 14px;font-size:13px;color:#666">${new Date(enquiry.submittedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</td></tr>
        </table>
        <div style="margin-top:20px;padding:16px;background:#fff8e1;border-left:4px solid #f0b429;border-radius:4px">
          <div style="font-size:13px;color:#b45309;font-weight:bold;margin-bottom:6px">⚡ Quick Reply</div>
          <div style="font-size:13px;color:#555">Call: <a href="tel:+91${enquiry.phone}" style="color:#1a7fb0;font-weight:bold">+91 ${enquiry.phone}</a> &nbsp;|&nbsp; Email: <a href="mailto:${enquiry.email}" style="color:#1a7fb0">${enquiry.email}</a></div>
        </div>
      </div>
      <div style="background:#0f1623;padding:14px 24px;text-align:center;font-size:11px;color:#8fa3bb">
        V K Engineering · Gola Gokarannath, Kheri, UP
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"V K Engineering" <${CONFIG.GMAIL_USER}>`,
    to: CONFIG.NOTIFY_EMAIL,
    subject: `🔥 New Enquiry: ${enquiry.name} — ${enquiry.service}`,
    html,
  });

  console.log('✅ Email alert sent to', CONFIG.NOTIFY_EMAIL);
}

// ── SMS alert via Fast2SMS ──
async function sendSmsAlert(enquiry) {
  if (!CONFIG.FAST2SMS_KEY || CONFIG.FAST2SMS_KEY === 'YOUR_FAST2SMS_API_KEY') {
    console.log('⚠️  SMS skipped — Fast2SMS key not configured');
    return;
  }

  const message = `VKE New Enquiry!\nName: ${enquiry.name}\nPhone: ${enquiry.phone}\nService: ${enquiry.service}\nLocation: ${enquiry.location}`;

  const postData = JSON.stringify({
    route: 'q',
    message,
    language: 'english',
    flash: 0,
    numbers: CONFIG.NOTIFY_PHONE,
  });

  return new Promise((resolve) => {
    const options = {
      hostname: 'www.fast2sms.com',
      path: '/dev/bulkV2',
      method: 'POST',
      headers: {
        authorization: CONFIG.FAST2SMS_KEY,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
      },
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => (data += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.return === true) {
            console.log('✅ SMS alert sent to', CONFIG.NOTIFY_PHONE);
          } else {
            console.log('⚠️  SMS failed:', parsed.message);
          }
        } catch (e) {
          console.log('⚠️  SMS parse error');
        }
        resolve();
      });
    });

    req.on('error', (e) => {
      console.log('⚠️  SMS error:', e.message);
      resolve();
    });

    req.write(postData);
    req.end();
  });
}

// ─────────────────────────────────────────────
// ROUTES
// ─────────────────────────────────────────────

// POST /api/enquiry
app.post('/api/enquiry', async (req, res) => {
  const { name, company, phone, email, location, service, buildingType, message } = req.body;

  if (!name || !phone || !email || !location || !service) {
    return res.status(400).json({ success: false, message: 'Required fields missing.' });
  }

  const enquiry = {
    id: Date.now(),
    name, company, phone, email, location, service, buildingType, message,
    submittedAt: new Date().toISOString(),
  };

  enquiries.push(enquiry);
  console.log('\n📩 New Enquiry received:', enquiry);

  // Respond immediately — send notifications in background
  res.json({ success: true, message: 'Enquiry received. We will contact you within 24 hours.' });

  // Fire notifications after response
  Promise.allSettled([
    sendEmailAlert(enquiry),
    sendSmsAlert(enquiry),
  ]).then(results => {
    results.forEach((r, i) => {
      if (r.status === 'rejected') {
        console.error(['❌ Email error:', '❌ SMS error:'][i], r.reason?.message);
      }
    });
  });
});

// GET /api/enquiries — view all saved enquiries
app.get('/api/enquiries', (req, res) => {
  res.json({ success: true, count: enquiries.length, data: enquiries });
});

// GET /api/projects
app.get('/api/projects', (req, res) => {
  res.json({ success: true, data: require('./data/projects.json') });
});

// Serve React build in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/build/index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`\n🔥 V K Engineering Server running on http://localhost:${PORT}`);
  console.log(`   Notify email : ${CONFIG.NOTIFY_EMAIL}`);
  console.log(`   Notify phone : ${CONFIG.NOTIFY_PHONE}`);
  if (CONFIG.GMAIL_PASS === 'YOUR_APP_PASSWORD_HERE') {
    console.log('\n⚠️  WARNING: Gmail App Password not set — email alerts disabled');
    console.log('   Follow the setup steps below to enable email.\n');
  }
});
