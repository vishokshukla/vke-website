// Thin logging util — writes to MongoDB + console
// Safe to call even if DB isn't connected yet
let AppLog;
try { AppLog = require('../models/AppLog'); } catch(e) {}

async function log(level, category, message, detail = null, meta = {}) {
  const line = `[${level.toUpperCase()}][${category}] ${message}`;
  if (level === 'error') console.error(line, detail || '');
  else if (level === 'warn') console.warn(line, detail || '');
  else console.log(line);

  try {
    if (AppLog) {
      await AppLog.create({
        level, category, message,
        detail: detail && typeof detail === 'object' ? detail : (detail ? { raw: String(detail) } : null),
        ...meta,
      });
    }
  } catch(e) { /* never throw from logger */ }
}

module.exports = {
  info:  (cat, msg, detail, meta) => log('info',  cat, msg, detail, meta),
  warn:  (cat, msg, detail, meta) => log('warn',  cat, msg, detail, meta),
  error: (cat, msg, detail, meta) => log('error', cat, msg, detail, meta),
};
