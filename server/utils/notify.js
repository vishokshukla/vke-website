const nodemailer = require('nodemailer');
const https = require('https');
const Settings = require('../models/Settings');

// ── Load config from DB (admin-configurable), fallback to env ──
async function getConfig() {
  try {
    const settings = await Settings.find({ group: 'notifications' }).lean();
    const map = {};
    settings.forEach(s => { map[s.key] = s.value; });
    return {
      GMAIL_USER:       map.GMAIL_USER       || process.env.GMAIL_USER,
      GMAIL_PASS:       map.GMAIL_PASS       || process.env.GMAIL_PASS,
      NOTIFY_EMAIL:     map.NOTIFY_EMAIL     || process.env.NOTIFY_EMAIL,
      NOTIFY_PHONE:     map.NOTIFY_PHONE     || process.env.NOTIFY_PHONE,
      FAST2SMS_KEY:     map.FAST2SMS_KEY     || process.env.FAST2SMS_KEY,
      CALLMEBOT_PHONE:  map.CALLMEBOT_PHONE  || process.env.CALLMEBOT_PHONE,
      CALLMEBOT_APIKEY: map.CALLMEBOT_APIKEY || process.env.CALLMEBOT_APIKEY,
      TWILIO_SID:       map.TWILIO_SID       || process.env.TWILIO_SID,
      TWILIO_TOKEN:     map.TWILIO_TOKEN     || process.env.TWILIO_TOKEN,
      TWILIO_WA_FROM:   map.TWILIO_WA_FROM   || process.env.TWILIO_WA_FROM,
      TWILIO_WA_TO:     map.TWILIO_WA_TO     || process.env.TWILIO_WA_TO,
    };
  } catch(e) {
    return {
      GMAIL_USER: process.env.GMAIL_USER, GMAIL_PASS: process.env.GMAIL_PASS,
      NOTIFY_EMAIL: process.env.NOTIFY_EMAIL, NOTIFY_PHONE: process.env.NOTIFY_PHONE,
      FAST2SMS_KEY: process.env.FAST2SMS_KEY,
      CALLMEBOT_PHONE: process.env.CALLMEBOT_PHONE, CALLMEBOT_APIKEY: process.env.CALLMEBOT_APIKEY,
      TWILIO_SID: process.env.TWILIO_SID, TWILIO_TOKEN: process.env.TWILIO_TOKEN,
      TWILIO_WA_FROM: process.env.TWILIO_WA_FROM, TWILIO_WA_TO: process.env.TWILIO_WA_TO,
    };
  }
}

// ── Create transporter ────────────────────────────────────────
async function getTransporter() {
  const C = await getConfig();
  if (!C.GMAIL_USER || !C.GMAIL_PASS) return null;
  return nodemailer.createTransport({
    host: 'smtp.gmail.com', port: 465, secure: true,
    auth: { user: C.GMAIL_USER, pass: C.GMAIL_PASS },
    connectionTimeout: 12000, socketTimeout: 20000,
  });
}

// ── HTML helpers ──────────────────────────────────────────────
function header(title, badge = '', badgeColor = '#29A9E1') {
  return `<div style="background:#0f1623;padding:22px 28px;display:flex;justify-content:space-between;align-items:center">
    <div>
      <div style="color:#29A9E1;font-size:19px;font-weight:bold">🔥 V K ENGINEERING</div>
      <div style="color:#8fa3bb;font-size:11px;letter-spacing:2px;text-transform:uppercase;margin-top:3px">${title}</div>
    </div>
    ${badge ? `<span style="background:${badgeColor};color:#fff;padding:4px 12px;border-radius:20px;font-size:11px;font-weight:bold;letter-spacing:1px">${badge}</span>` : ''}
  </div>`;
}

function row(bg, label, val) {
  return `<tr style="background:${bg}">
    <td style="padding:10px 14px;font-size:11px;color:#6b7280;text-transform:uppercase;font-weight:600;width:130px;white-space:nowrap">${label}</td>
    <td style="padding:10px 14px;font-size:13px;color:#374151">${val}</td>
  </tr>`;
}

function quickReply(phone, email) {
  return `<div style="margin-top:20px;padding:16px;background:#f0fdf4;border-left:4px solid #22c55e;border-radius:4px">
    <div style="font-size:12px;color:#166534;font-weight:bold;margin-bottom:6px">⚡ Quick Actions</div>
    <div style="font-size:13px;color:#555">
      📞 <a href="tel:+91${phone}" style="color:#1a7fb0;font-weight:bold">Call +91 ${phone}</a>
      &nbsp;&nbsp;|&nbsp;&nbsp;
      💬 <a href="https://wa.me/91${phone}" style="color:#25D366;font-weight:bold">WhatsApp</a>
      &nbsp;&nbsp;|&nbsp;&nbsp;
      ✉️ <a href="mailto:${email}" style="color:#1a7fb0">Reply by Email</a>
    </div>
  </div>`;
}

function adminEnquiryHtml(q, badge = 'NEW ENQUIRY', badgeColor = '#29A9E1', extra = '') {
  return `<div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden">
    ${header('Enquiry Notification', badge, badgeColor)}
    <div style="padding:28px;background:#fff">
      <table style="width:100%;border-collapse:collapse;border:1px solid #f1f5f9;border-radius:8px;overflow:hidden">
        ${row('#f8fafc','Name', `<strong>${q.name}</strong>`)}
        ${row('#fff','Company', q.company||'—')}
        ${row('#f8fafc','Phone', `<a href="tel:+91${q.phone}" style="color:#1a7fb0;font-weight:bold;font-size:15px">+91 ${q.phone}</a>`)}
        ${row('#fff','Email', `<a href="mailto:${q.email}" style="color:#1a7fb0">${q.email}</a>`)}
        ${row('#f8fafc','Location', q.location)}
        ${row('#fff','Service', `<span style="background:#e8f4fd;color:#1a7fb0;padding:3px 10px;border-radius:4px;font-size:13px;font-weight:bold">${q.service}</span>`)}
        ${row('#f8fafc','Building', q.buildingType||'—')}
        ${row('#fff','Message', `<em style="color:#555">${q.message||'—'}</em>`)}
        ${row('#f8fafc','Submitted', new Date(q.submittedAt||q.createdAt||Date.now()).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST')}
      </table>
      ${extra}
      ${quickReply(q.phone, q.email)}
    </div>
    <div style="background:#0f1623;padding:12px 24px;text-align:center;font-size:11px;color:#8fa3bb">
      V K Engineering · Gola Gokarannath, Kheri, UP
    </div>
  </div>`;
}

// ── User-facing email templates ───────────────────────────────
function userConfirmHtml(q) {
  return `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden">
    ${header('Enquiry Confirmation', 'RECEIVED', '#22c55e')}
    <div style="padding:28px;background:#fff">
      <h2 style="color:#111;margin:0 0 8px;font-size:20px">Thank you, ${q.name}!</h2>
      <p style="color:#555;line-height:1.6;margin:0 0 20px">Your enquiry has been successfully received. Our team will contact you within <strong>24 hours</strong>.</p>
      <table style="width:100%;border-collapse:collapse;background:#f8fafc;border-radius:8px;overflow:hidden;border:1px solid #e5e7eb">
        ${row('#f8fafc','Reference', `<code style="background:#e8f4fd;padding:2px 8px;border-radius:3px;color:#1a7fb0;font-size:12px">${q._id||q.id}</code>`)}
        ${row('#fff','Service', q.service)}
        ${row('#f8fafc','Location', q.location)}
        ${row('#fff','Status', '<span style="color:#f59e0b;font-weight:bold">⏳ Pending Review</span>')}
      </table>
      <div style="margin-top:20px;padding:16px;background:#eff6ff;border-left:4px solid #3b82f6;border-radius:4px">
        <div style="font-size:13px;color:#1e40af;font-weight:bold;margin-bottom:6px">📋 Track Your Enquiry</div>
        <div style="font-size:13px;color:#555">Log in to your portal to track status in real time and communicate with our team.</div>
        <a href="${process.env.CLIENT_URL||'http://localhost:3000'}/portal/enquiries" style="display:inline-block;margin-top:10px;background:#3b82f6;color:#fff;padding:8px 18px;text-decoration:none;border-radius:4px;font-size:13px;font-weight:bold">View My Enquiries →</a>
      </div>
      <div style="margin-top:20px;padding:14px;background:#f9fafb;border-radius:4px;font-size:12px;color:#6b7280">
        📞 You can also reach us directly: <a href="tel:+918299138247" style="color:#1a7fb0">+91 8299138247</a> or 
        <a href="https://wa.me/919839452401" style="color:#25D366">WhatsApp</a>
      </div>
    </div>
    <div style="background:#0f1623;padding:12px 24px;text-align:center;font-size:11px;color:#8fa3bb">
      V K Engineering · Gola Gokarannath, Kheri, UP · This is an automated confirmation email
    </div>
  </div>`;
}

function userStatusHtml(q, newStatus, adminNote = '') {
  const STATUS_LABELS = {
    viewed:'👁️ Reviewed by our team', in_progress:'🔧 Work in Progress',
    quoted:'💰 Quotation Ready', converted:'🎉 Project Confirmed',
    closed:'✅ Request Closed', spam:'⛔ Marked as Spam',
  };
  const STATUS_COLORS = {
    viewed:'#8b5cf6', in_progress:'#f59e0b', quoted:'#3b82f6',
    converted:'#22c55e', closed:'#6b7280', spam:'#ef4444',
  };
  const label = STATUS_LABELS[newStatus] || newStatus;
  const color = STATUS_COLORS[newStatus] || '#6b7280';

  return `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden">
    ${header('Enquiry Status Update', 'STATUS UPDATE', color)}
    <div style="padding:28px;background:#fff">
      <h2 style="color:#111;margin:0 0 8px;font-size:18px">Status Update — ${q.service}</h2>
      <p style="color:#555;line-height:1.6;margin:0 0 20px">Hello <strong>${q.name}</strong>, your enquiry status has been updated.</p>
      <div style="text-align:center;padding:20px;background:#f8fafc;border-radius:8px;margin-bottom:20px;border:1px solid #e5e7eb">
        <div style="font-size:26px;margin-bottom:8px">${label.split(' ')[0]}</div>
        <div style="font-size:16px;font-weight:bold;color:${color}">${label.substring(2)}</div>
      </div>
      ${adminNote ? `<div style="padding:14px;background:#fffbeb;border-left:4px solid #f59e0b;border-radius:4px;margin-bottom:16px;font-size:13px;color:#92400e"><strong>Message from our team:</strong><br>${adminNote}</div>` : ''}
      <table style="width:100%;border-collapse:collapse;background:#f8fafc;border-radius:8px;overflow:hidden;border:1px solid #e5e7eb">
        ${row('#f8fafc','Reference', `<code style="background:#e8f4fd;padding:2px 8px;border-radius:3px;color:#1a7fb0;font-size:12px">${q._id||q.id}</code>`)}
        ${row('#fff','Service', q.service)}
        ${row('#f8fafc','Location', q.location)}
      </table>
      <div style="margin-top:20px;text-align:center">
        <a href="${process.env.CLIENT_URL||'http://localhost:3000'}/portal/enquiries" style="display:inline-block;background:#29A9E1;color:#fff;padding:10px 24px;text-decoration:none;border-radius:4px;font-size:14px;font-weight:bold">View in My Portal →</a>
      </div>
      <div style="margin-top:16px;padding:12px;background:#f9fafb;border-radius:4px;font-size:12px;color:#6b7280;text-align:center">
        Need help? <a href="tel:+918299138247" style="color:#1a7fb0">+91 8299138247</a> · 
        <a href="https://wa.me/919839452401" style="color:#25D366">WhatsApp</a>
      </div>
    </div>
    <div style="background:#0f1623;padding:12px 24px;text-align:center;font-size:11px;color:#8fa3bb">
      V K Engineering · Auto-notification · <a href="${process.env.CLIENT_URL||'http://localhost:3000'}/portal" style="color:#8fa3bb">Manage notifications</a>
    </div>
  </div>`;
}

function quotationEmailHtml(q, attachment) {
  return `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden">
    ${header('Your Quotation is Ready!', 'QUOTATION', '#22c55e')}
    <div style="padding:28px;background:#fff">
      <h2 style="color:#111;margin:0 0 8px;font-size:18px">Quotation — ${q.service}</h2>
      <p style="color:#555;line-height:1.6;margin:0 0 20px">Hello <strong>${q.name}</strong>, please find your quotation attached to this email.</p>
      <div style="padding:16px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;margin-bottom:20px;display:flex;align-items:center;gap:12px">
        <span style="font-size:32px">📄</span>
        <div>
          <div style="font-weight:bold;color:#166534;font-size:14px">${attachment.name}</div>
          <div style="font-size:12px;color:#6b7280;margin-top:2px">Attached as PDF · ${attachment.size ? Math.round(attachment.size/1024)+'KB' : 'See attachment'}</div>
        </div>
      </div>
      <table style="width:100%;border-collapse:collapse;background:#f8fafc;border-radius:8px;overflow:hidden;border:1px solid #e5e7eb">
        ${row('#f8fafc','Reference', `<code style="background:#e8f4fd;padding:2px 8px;border-radius:3px;color:#1a7fb0;font-size:12px">${q._id||q.id}</code>`)}
        ${row('#fff','Service', q.service)}
        ${row('#f8fafc','Location', q.location)}
      </table>
      <div style="margin-top:20px;padding:14px;background:#fffbeb;border-left:4px solid #f59e0b;border-radius:4px;font-size:13px;color:#92400e">
        <strong>Next Steps:</strong> Review the attached quotation. To accept or for any questions, reply to this email or contact us directly.
      </div>
      <div style="margin-top:16px;text-align:center">
        <a href="tel:+918299138247" style="display:inline-block;background:#29A9E1;color:#fff;padding:10px 24px;text-decoration:none;border-radius:4px;font-size:14px;font-weight:bold;margin-right:8px">📞 Call Us</a>
        <a href="https://wa.me/919839452401" style="display:inline-block;background:#25D366;color:#fff;padding:10px 24px;text-decoration:none;border-radius:4px;font-size:14px;font-weight:bold">💬 WhatsApp</a>
      </div>
    </div>
    <div style="background:#0f1623;padding:12px 24px;text-align:center;font-size:11px;color:#8fa3bb">
      V K Engineering · Gola Gokarannath, Kheri, UP
    </div>
  </div>`;
}

// ── WhatsApp (CallMeBot) ──────────────────────────────────────
async function sendWhatsApp(lines, toOverride) {
  const C = await getConfig();
  const phone = toOverride || C.CALLMEBOT_PHONE;
  if (!C.CALLMEBOT_APIKEY || C.CALLMEBOT_APIKEY.includes('your_') || !phone) {
    console.log('⚠️  WhatsApp (Bot) skipped'); return false;
  }
  const txt = encodeURIComponent(lines.join('\n'));
  return new Promise(resolve => {
    https.get(`https://api.callmebot.com/whatsapp.php?phone=${phone}&text=${txt}&apikey=${C.CALLMEBOT_APIKEY}`, res => {
      let d=''; res.on('data',c=>d+=c);
      res.on('end',()=>{ console.log(res.statusCode===200?`✅ WhatsApp sent to ${phone}`:`⚠️  WhatsApp failed ${res.statusCode}: ${d.substring(0,60)}`); resolve(res.statusCode===200); });
    }).on('error',e=>{ console.log('⚠️  WhatsApp error:',e.message); resolve(false); });
  });
}

// ── SMS (Fast2SMS) ────────────────────────────────────────────
async function sendSMS(message, toOverride) {
  const C = await getConfig();
  const phone = toOverride || C.NOTIFY_PHONE;
  if (!C.FAST2SMS_KEY || C.FAST2SMS_KEY.includes('your_') || !phone) {
    console.log('⚠️  SMS skipped'); return false;
  }
  const body = JSON.stringify({ route:'q', language:'english', flash:0, numbers:phone, message });
  return new Promise(resolve => {
    const r = https.request({
      hostname:'www.fast2sms.com', path:'/dev/bulkV2', method:'POST',
      headers:{ authorization:C.FAST2SMS_KEY, 'Content-Type':'application/json', 'Content-Length':Buffer.byteLength(body) }
    }, res => {
      let d=''; res.on('data',c=>d+=c);
      res.on('end',()=>{ try{ const p=JSON.parse(d); console.log(p.return?`✅ SMS sent to ${phone}`:'⚠️  SMS: '+p.message); resolve(!!p.return); }catch(e){ resolve(false); } });
    });
    r.on('error',e=>{ console.log('⚠️  SMS error:',e.message); resolve(false); });
    r.write(body); r.end();
  });
}

// ── Generic email sender ──────────────────────────────────────
async function sendEmail(subject, html, to, attachments = []) {
  const C = await getConfig();
  const transport = await getTransporter();
  if (!transport) { console.log('⚠️  Email skipped — credentials not set'); return false; }
  await transport.sendMail({
    from: `"V K ENGINEERING" <${C.GMAIL_USER}>`,
    to: to || C.NOTIFY_EMAIL || C.GMAIL_USER,
    subject,
    html,
    attachments, // [{filename, content (base64), encoding:'base64', contentType}]
  });
  console.log(`✅ Email sent → ${to || C.NOTIFY_EMAIL}`);
  return true;
}

// ═══════════════════════════════════════════════════════════
// PUBLIC NOTIFICATION FUNCTIONS
// ═══════════════════════════════════════════════════════════

// 1. New enquiry → admin gets email+SMS+WhatsApp; user gets confirmation
async function notifyNewEnquiry(enquiry) {
  const q = enquiry.toObject ? enquiry.toObject() : enquiry;
  const C = await getConfig();

  const results = await Promise.allSettled([
    // Admin notifications
    sendEmail(`🔥 New Enquiry: ${q.name} — ${q.service}`, adminEnquiryHtml(q), C.NOTIFY_EMAIL),
    sendSMS(`VKE Enquiry! ${q.name}, Ph:${q.phone}, ${q.service}, ${q.location}`),
    sendWhatsApp([`🔥 *New VKE Enquiry!*`,`👤 ${q.name}`,`📞 +91 ${q.phone}`,`🔧 ${q.service}`,`📍 ${q.location}`,`💬 ${q.message||'—'}`,`👉 wa.me/91${q.phone}`]),
    // User confirmation (only if they have email)
    q.email ? sendEmail(`✅ Enquiry Received — V K Engineering`, userConfirmHtml(q), q.email) : Promise.resolve(false),
  ]);

  return {
    emailSent:     results[0].status === 'fulfilled' && results[0].value,
    smsSent:       results[1].status === 'fulfilled' && results[1].value,
    whatsappSent:  results[2].status === 'fulfilled' && results[2].value,
    userEmailSent: results[3].status === 'fulfilled' && results[3].value,
    errors: results.filter(r=>r.status==='rejected').map(r=>r.reason?.message||String(r.reason)),
  };
}

// 2. Status changed → notify user
async function notifyStatusChange(enquiry, newStatus, adminNote = '') {
  const q = enquiry.toObject ? enquiry.toObject() : enquiry;
  if (!q.email) return;
  const SKIP = ['new','spam']; // don't email user for these
  if (SKIP.includes(newStatus)) return;
  await sendEmail(
    `📋 Enquiry Update: ${newStatus.replace('_',' ')} — V K Engineering`,
    userStatusHtml(q, newStatus, adminNote),
    q.email
  ).catch(e => console.error('Status notify error:', e.message));

  // Also WhatsApp the user if they have a number
  const STATUS_SHORT = { viewed:'Our team has reviewed your enquiry', in_progress:'Your enquiry is now in progress', quoted:'Your quotation is ready — check your email', converted:'Great news! Your project is confirmed', closed:'Your enquiry has been closed' };
  if (STATUS_SHORT[newStatus] && q.phone) {
    const userPhone = '91' + q.phone; // India CC
    await sendWhatsApp([
      `📋 *VKE Enquiry Update*`,
      `${STATUS_SHORT[newStatus]}`,
      `Service: ${q.service}`,
      `Track: ${process.env.CLIENT_URL||'http://localhost:3000'}/portal/enquiries`,
    ], userPhone).catch(()=>{});
  }
}

// 3. Send quotation to user + notify admin of delivery
async function sendQuotationToUser(enquiry, attachment) {
  const q = enquiry.toObject ? enquiry.toObject() : enquiry;
  if (!q.email) throw new Error('User has no email address on record');

  // Build nodemailer attachment from base64 data URL
  let attachmentData = attachment.data;
  if (attachmentData.includes(',')) attachmentData = attachmentData.split(',')[1];

  const mailAttachment = {
    filename: attachment.name,
    content: attachmentData,
    encoding: 'base64',
    contentType: attachment.mimeType || 'application/pdf',
  };

  // Send to user
  const sent = await sendEmail(
    `📄 Quotation from V K Engineering — ${q.service}`,
    quotationEmailHtml(q, attachment),
    q.email,
    [mailAttachment]
  );

  if (!sent) throw new Error('Email delivery failed');

  // Notify admin that quotation was sent successfully
  const C = await getConfig();
  await Promise.allSettled([
    sendEmail(
      `✅ Quotation Sent to ${q.name}`,
      `<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden">
        ${header('Quotation Delivery Confirmed', 'SENT', '#22c55e')}
        <div style="padding:24px;background:#fff">
          <p style="color:#555">The quotation <strong>${attachment.name}</strong> was successfully sent to:</p>
          <ul style="color:#374151;margin:12px 0;padding-left:20px;line-height:2">
            <li>📧 <a href="mailto:${q.email}" style="color:#1a7fb0">${q.email}</a></li>
            <li>👤 ${q.name} (${q.service})</li>
          </ul>
          <p style="color:#6b7280;font-size:12px">Sent at: ${new Date().toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST</p>
        </div>
      </div>`,
      C.NOTIFY_EMAIL
    ),
    sendWhatsApp([`✅ *Quotation Sent!*`,`📄 ${attachment.name}`,`To: ${q.name} <${q.email}>`,`Service: ${q.service}`]),
  ]);

  return true;
}

// 4. Escalation → admin
async function notifyEscalation(enquiry, reason, escalatedByName) {
  const q = enquiry.toObject ? enquiry.toObject() : enquiry;
  const extra = `<div style="margin-top:16px;padding:14px;background:#fef3c7;border-left:4px solid #f59e0b;border-radius:4px">
    <div style="font-size:13px;color:#b45309;font-weight:bold;margin-bottom:4px">🚨 Escalation Reason</div>
    <div style="font-size:13px;color:#78350f">${reason}</div>
    <div style="font-size:12px;color:#92400e;margin-top:4px">Raised by: ${escalatedByName}</div>
  </div>`;
  await Promise.allSettled([
    sendEmail(`🚨 Escalated Enquiry: ${q.name} — ${q.service}`, adminEnquiryHtml(q,'ESCALATED','#dc2626',extra)),
    sendWhatsApp([`🚨 *Escalation Alert!*`,`👤 ${q.name}`,`📞 +91 ${q.phone}`,`🔧 ${q.service}`,`Reason: ${reason}`,`By: ${escalatedByName}`]),
    sendSMS(`VKE ESCALATION! ${q.name}, Ph:${q.phone}, ${q.service}. Reason: ${reason.substring(0,80)}`),
  ]);
}

// 5. Welcome email
async function sendWelcomeEmail(user) {
  if (!user.email) return;
  const html = `<div style="font-family:Arial,sans-serif;max-width:500px;margin:0 auto;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden">
    ${header('Welcome to VKE Portal!', 'WELCOME', '#22c55e')}
    <div style="padding:28px;background:#fff">
      <h2 style="color:#111;margin:0 0 12px">Welcome, ${user.name}!</h2>
      <p style="color:#555;line-height:1.6">Your account has been created. You can now submit fire safety enquiries, track their status in real time, and escalate if needed.</p>
      <div style="margin-top:20px;text-align:center">
        <a href="${process.env.CLIENT_URL||'http://localhost:3000'}/portal" style="display:inline-block;background:#29A9E1;color:#fff;padding:10px 24px;text-decoration:none;border-radius:4px;font-size:14px;font-weight:bold">Go to My Portal →</a>
      </div>
    </div>
    <div style="background:#0f1623;padding:12px 24px;text-align:center;font-size:11px;color:#8fa3bb">V K Engineering · Gola Gokarannath, Kheri, UP</div>
  </div>`;
  await sendEmail('Welcome to V K Engineering Portal', html, user.email).catch(()=>{});
}

module.exports = { notifyNewEnquiry, notifyStatusChange, sendQuotationToUser, notifyEscalation, sendWelcomeEmail, sendEmail, sendWhatsApp, sendSMS, getConfig };
