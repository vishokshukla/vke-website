const express = require('express');
const cors = require('cors');
const path = require('path');
const nodemailer = require('nodemailer');
const https = require('https');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// load .env if present
try { require('dotenv').config(); } catch(e) {}

// ═══════════════════════════════════════════════════════════
//  CONFIG — fill in your credentials here
//  OR create server/.env file (recommended — see README)
// ═══════════════════════════════════════════════════════════
const CONFIG = {

  // ── Email (Gmail) ──────────────────────────────────────
  GMAIL_USER:       process.env.GMAIL_USER,
  GMAIL_PASS:       process.env.GMAIL_PASS,
  NOTIFY_EMAIL:     process.env.NOTIFY_EMAIL,

  // ── SMS (Fast2SMS — 500 free/month) ────────────────────
  NOTIFY_PHONE:     process.env.NOTIFY_PHONE,
  FAST2SMS_KEY:     process.env.FAST2SMS_KEY,

  // ── WhatsApp via CallMeBot (FREE — easiest) ────────────
  // Setup (takes 2 minutes — do this ONCE):
  //   1. Save +34 644 59 72 53 in contacts as "CallMeBot"
  //   2. Send WhatsApp msg to that number: I allow callmebot to send me messages
  //   3. You get your apikey in reply — paste it below
  //   Phone format: country code + number, e.g. 919839452401
  CALLMEBOT_PHONE:  process.env.CALLMEBOT_PHONE,
  CALLMEBOT_APIKEY: process.env.CALLMEBOT_APIKEY,

  // ── WhatsApp via Twilio (free $15 trial credit) ────────
  // Setup:
  //   1. Sign up at twilio.com
  //   2. Go to: console.twilio.com → Messaging → Try it out → Send a WhatsApp message
  //   3. Send "join <sandbox-word>" from your WhatsApp to +1 415 523 8886
  //   4. Copy Account SID + Auth Token from twilio.com/console
  TWILIO_SID:       process.env.TWILIO_SID,
  TWILIO_TOKEN:     process.env.TWILIO_TOKEN,
  TWILIO_WA_FROM:   process.env.TWILIO_WA_FROM,
  TWILIO_WA_TO:     process.env.TWILIO_WA_TO,
};
// ═══════════════════════════════════════════════════════════

// In-memory enquiry store
let enquiries = [];

// ────────────────────────────────────────────
// 1. EMAIL — via Gmail
// ────────────────────────────────────────────
async function sendEmailAlert(enquiry) {
  if (CONFIG.GMAIL_PASS === 'YOUR_APP_PASSWORD_HERE') {
    console.log('⚠️  Email skipped — Gmail App Password not set');
    return;
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: CONFIG.GMAIL_USER, pass: CONFIG.GMAIL_PASS },
  });

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #ddd;border-radius:8px;overflow:hidden">
      <div style="background:#0f1623;padding:20px 24px">
        <div style="color:#29A9E1;font-size:20px;font-weight:bold">🔥 V K ENGINEERING</div>
        <div style="color:#8fa3bb;font-size:12px;letter-spacing:2px;text-transform:uppercase;margin-top:4px">New Website Enquiry</div>
      </div>
      <div style="padding:24px;background:#fff">
        <table style="width:100%;border-collapse:collapse">
          <tr style="background:#f7f9fc"><td style="padding:10px 14px;font-size:12px;color:#666;text-transform:uppercase;font-weight:bold;width:130px">Name</td><td style="padding:10px 14px;font-size:15px;color:#111;font-weight:bold">${enquiry.name}</td></tr>
          <tr><td style="padding:10px 14px;font-size:12px;color:#666;text-transform:uppercase;font-weight:bold">Company</td><td style="padding:10px 14px;font-size:14px;color:#333">${enquiry.company || '—'}</td></tr>
          <tr style="background:#f7f9fc"><td style="padding:10px 14px;font-size:12px;color:#666;text-transform:uppercase;font-weight:bold">📞 Phone</td><td style="padding:10px 14px;font-size:16px;font-weight:bold"><a href="tel:+91${enquiry.phone}" style="color:#1a7fb0;text-decoration:none">+91 ${enquiry.phone}</a></td></tr>
          <tr><td style="padding:10px 14px;font-size:12px;color:#666;text-transform:uppercase;font-weight:bold">✉️ Email</td><td style="padding:10px 14px;font-size:14px"><a href="mailto:${enquiry.email}" style="color:#1a7fb0">${enquiry.email}</a></td></tr>
          <tr style="background:#f7f9fc"><td style="padding:10px 14px;font-size:12px;color:#666;text-transform:uppercase;font-weight:bold">📍 Location</td><td style="padding:10px 14px;font-size:14px;color:#333">${enquiry.location}</td></tr>
          <tr><td style="padding:10px 14px;font-size:12px;color:#666;text-transform:uppercase;font-weight:bold">Service</td><td style="padding:10px 14px"><span style="background:#e8f4fd;color:#1a7fb0;padding:4px 10px;border-radius:4px;font-size:13px;font-weight:bold">${enquiry.service}</span></td></tr>
          <tr style="background:#f7f9fc"><td style="padding:10px 14px;font-size:12px;color:#666;text-transform:uppercase;font-weight:bold">Building</td><td style="padding:10px 14px;font-size:14px;color:#333">${enquiry.buildingType || '—'}</td></tr>
          <tr><td style="padding:10px 14px;font-size:12px;color:#666;text-transform:uppercase;font-weight:bold">Message</td><td style="padding:10px 14px;font-size:14px;color:#333;font-style:italic">${enquiry.message || '—'}</td></tr>
          <tr style="background:#f7f9fc"><td style="padding:10px 14px;font-size:12px;color:#666;text-transform:uppercase;font-weight:bold">Time</td><td style="padding:10px 14px;font-size:13px;color:#666">${new Date(enquiry.submittedAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST</td></tr>
        </table>
        <div style="margin-top:20px;padding:16px;background:#fff8e1;border-left:4px solid #f0b429;border-radius:4px">
          <div style="font-size:13px;color:#b45309;font-weight:bold;margin-bottom:6px">⚡ Quick Reply</div>
          <div style="font-size:13px;color:#555">
            Call: <a href="tel:+91${enquiry.phone}" style="color:#1a7fb0;font-weight:bold">+91 ${enquiry.phone}</a>
            &nbsp;|&nbsp;
            WhatsApp: <a href="https://wa.me/91${enquiry.phone}" style="color:#25D366;font-weight:bold">Chat on WhatsApp</a>
          </div>
        </div>
      </div>
      <div style="background:#0f1623;padding:14px 24px;text-align:center;font-size:11px;color:#8fa3bb">
        V K Engineering · Gola Gokarannath, Kheri, UP · Auto-notification from website
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"VKE Website" <${CONFIG.GMAIL_USER}>`,
    to: CONFIG.NOTIFY_EMAIL,
    subject: `🔥 New Enquiry: ${enquiry.name} — ${enquiry.service}`,
    html,
  });

  console.log('✅ Email sent to', CONFIG.NOTIFY_EMAIL);
}

// ────────────────────────────────────────────
// 2. SMS — via Fast2SMS
// ────────────────────────────────────────────
async function sendSmsAlert(enquiry) {
  if (!CONFIG.FAST2SMS_KEY || CONFIG.FAST2SMS_KEY === 'YOUR_FAST2SMS_API_KEY') {
    console.log('⚠️  SMS skipped — Fast2SMS key not set');
    return;
  }

  const message = `VKE New Enquiry!\nName: ${enquiry.name}\nPhone: ${enquiry.phone}\nService: ${enquiry.service}\nLocation: ${enquiry.location}`;
  const postData = JSON.stringify({ route:'q', message, language:'english', flash:0, numbers:CONFIG.NOTIFY_PHONE });

  return new Promise((resolve) => {
    const req = https.request({
      hostname: 'www.fast2sms.com',
      path: '/dev/bulkV2',
      method: 'POST',
      headers: {
        authorization: CONFIG.FAST2SMS_KEY,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
      },
    }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try {
          const p = JSON.parse(data);
          console.log(p.return === true ? '✅ SMS sent to ' + CONFIG.NOTIFY_PHONE : '⚠️  SMS failed: ' + p.message);
        } catch(e) { console.log('⚠️  SMS parse error'); }
        resolve();
      });
    });
    req.on('error', e => { console.log('⚠️  SMS error:', e.message); resolve(); });
    req.write(postData);
    req.end();
  });
}

// ────────────────────────────────────────────
// 3. WHATSAPP — via CallMeBot (FREE)
// ────────────────────────────────────────────
async function sendWhatsAppCallMeBot(enquiry) {
  if (!CONFIG.CALLMEBOT_APIKEY || CONFIG.CALLMEBOT_APIKEY === 'YOUR_CALLMEBOT_APIKEY') {
    console.log('⚠️  WhatsApp (CallMeBot) skipped — API key not set');
    return;
  }

  const text = [
    `🔥 *New VKE Enquiry!*`,
    ``,
    `👤 *Name:* ${enquiry.name}`,
    `🏢 *Company:* ${enquiry.company || '—'}`,
    `📞 *Phone:* +91 ${enquiry.phone}`,
    `✉️ *Email:* ${enquiry.email}`,
    `📍 *Location:* ${enquiry.location}`,
    `🔧 *Service:* ${enquiry.service}`,
    `🏗️ *Building:* ${enquiry.buildingType || '—'}`,
    `💬 *Message:* ${enquiry.message || '—'}`,
    ``,
    `🕐 ${new Date(enquiry.submittedAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST`,
    ``,
    `👉 Reply: wa.me/91${enquiry.phone}`,
  ].join('\n');

  const encoded = encodeURIComponent(text);
  const url = `https://api.callmebot.com/whatsapp.php?phone=${CONFIG.CALLMEBOT_PHONE}&text=${encoded}&apikey=${CONFIG.CALLMEBOT_APIKEY}`;

  return new Promise((resolve) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        if (res.statusCode === 200) {
          console.log('✅ WhatsApp (CallMeBot) sent to', CONFIG.CALLMEBOT_PHONE);
        } else {
          console.log('⚠️  WhatsApp (CallMeBot) failed. Status:', res.statusCode, data.substring(0,100));
        }
        resolve();
      });
    }).on('error', e => { console.log('⚠️  WhatsApp (CallMeBot) error:', e.message); resolve(); });
  });
}

// ────────────────────────────────────────────
// 4. WHATSAPP — via Twilio (free $15 trial)
// ────────────────────────────────────────────
async function sendWhatsAppTwilio(enquiry) {
  if (
    !CONFIG.TWILIO_SID || CONFIG.TWILIO_SID === 'YOUR_TWILIO_ACCOUNT_SID' ||
    !CONFIG.TWILIO_TOKEN || CONFIG.TWILIO_TOKEN === 'YOUR_TWILIO_AUTH_TOKEN'
  ) {
    console.log('⚠️  WhatsApp (Twilio) skipped — credentials not set');
    return;
  }

  const body = [
    `🔥 *New VKE Website Enquiry*`,
    ``,
    `Name: ${enquiry.name}`,
    `Company: ${enquiry.company || '—'}`,
    `Phone: +91 ${enquiry.phone}`,
    `Email: ${enquiry.email}`,
    `Location: ${enquiry.location}`,
    `Service: ${enquiry.service}`,
    `Building: ${enquiry.buildingType || '—'}`,
    `Message: ${enquiry.message || '—'}`,
    `Time: ${new Date(enquiry.submittedAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST`,
  ].join('\n');

  const postData = new URLSearchParams({
    From: CONFIG.TWILIO_WA_FROM,
    To:   CONFIG.TWILIO_WA_TO,
    Body: body,
  }).toString();

  const auth = Buffer.from(`${CONFIG.TWILIO_SID}:${CONFIG.TWILIO_TOKEN}`).toString('base64');

  return new Promise((resolve) => {
    const req = https.request({
      hostname: 'api.twilio.com',
      path: `/2010-04-01/Accounts/${CONFIG.TWILIO_SID}/Messages.json`,
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(postData),
      },
    }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try {
          const p = JSON.parse(data);
          if (p.sid) {
            console.log('✅ WhatsApp (Twilio) sent. SID:', p.sid);
          } else {
            console.log('⚠️  WhatsApp (Twilio) failed:', p.message || p.code);
          }
        } catch(e) { console.log('⚠️  WhatsApp (Twilio) parse error'); }
        resolve();
      });
    });
    req.on('error', e => { console.log('⚠️  WhatsApp (Twilio) error:', e.message); resolve(); });
    req.write(postData);
    req.end();
  });
}

// ─────────────────────────────────────────────────────────
// ROUTES
// ─────────────────────────────────────────────────────────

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
  console.log('\n📩 New Enquiry received from:', enquiry.name, '|', enquiry.phone);

  // Respond to browser immediately — don't make user wait for notifications
  res.json({ success: true, message: 'Enquiry received. We will contact you within 24 hours.' });

  // Fire all 4 notifications in parallel — failures don't affect each other
  Promise.allSettled([
    sendEmailAlert(enquiry),
    sendSmsAlert(enquiry),
    sendWhatsAppCallMeBot(enquiry),
    sendWhatsAppTwilio(enquiry),
  ]).then(results => {
    const labels = ['Email', 'SMS', 'WhatsApp(CallMeBot)', 'WhatsApp(Twilio)'];
    results.forEach((r, i) => {
      if (r.status === 'rejected') {
        console.error(`❌ ${labels[i]} error:`, r.reason?.message);
      }
    });
    console.log('── Notification round complete ──\n');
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
  console.log(`\n🔥 V K Engineering Server — http://localhost:${PORT}`);
  console.log('─────────────────────────────────────────');
  console.log(`  Email   : ${CONFIG.GMAIL_PASS !== 'YOUR_APP_PASSWORD_HERE' ? '✅ configured' : '❌ not set (see README)'}`);
  console.log(`  SMS     : ${CONFIG.FAST2SMS_KEY !== 'YOUR_FAST2SMS_API_KEY' ? '✅ configured' : '❌ not set'}`);
  console.log(`  WA Bot  : ${CONFIG.CALLMEBOT_APIKEY !== 'YOUR_CALLMEBOT_APIKEY' ? '✅ configured → ' + CONFIG.CALLMEBOT_PHONE : '❌ not set (FREE — see README)'}`);
  console.log(`  WA Twil : ${CONFIG.TWILIO_SID !== 'YOUR_TWILIO_ACCOUNT_SID' ? '✅ configured → ' + CONFIG.TWILIO_WA_TO : '❌ not set'}`);
  console.log('─────────────────────────────────────────\n');
});
