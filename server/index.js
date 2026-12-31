// Load .env locally; Vercel injects env vars automatically
if (!process.env.VERCEL) {
  try { require('dotenv').config(); } catch(e) {}
}

const express  = require('express');
const cors     = require('cors');
const path     = require('path');
const mongoose = require('mongoose');

const app = express();

// Fix 4: Trust proxy so express-rate-limit works correctly
// behind Vercel / reverse proxy without X-Forwarded-For errors
app.set('trust proxy', 1);

// ── Middleware ─────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || '*', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Minimal request logging (skip noisy static/favicon requests)
app.use((req, res, next) => {
  if (!req.path.includes('favicon') && !req.path.includes('.map')) {
    console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  }
  next();
});

// ── MongoDB Connection with caching for Vercel ─────────────
let isConnected = false;
async function connectDB() {
  if (isConnected && mongoose.connection.readyState === 1) return;
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 8000,
      socketTimeoutMS: 30000,
    });
    isConnected = true;
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    throw err;
  }
}

// Connect on startup - non-blocking so server starts fast
connectDB().catch(err => console.error('DB init error:', err.message));

// Ensure DB connected before each request (Vercel cold start safe)
app.use(async (req, res, next) => {
  if (req.path.startsWith('/api/')) {
    try { await connectDB(); } catch (err) {
      return res.status(503).json({ success:false, message:'Database unavailable. Please try again.' });
    }
  }
  next();
});

// ── Routes ─────────────────────────────────────────────────
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/enquiries', require('./routes/enquiries'));
app.use('/api/projects',  require('./routes/projects'));
app.use('/api/services',  require('./routes/services'));
app.use('/api/gallery',   require('./routes/gallery'));
app.use('/api/images',    require('./routes/images'));
app.use('/api/admin',     require('./routes/admin'));
app.use('/api/logs',      require('./routes/logs'));
app.use('/api/company',   require('./routes/company'));

// Health check
app.get('/api/health', async (req, res) => {
  const dbState = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.json({
    success: true, server: 'ok', database: dbState,
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()) + 's',
    memory: process.memoryUsage(),
    nodeVersion: process.version,
  });
});

// ── Serve React build in production ───────────────────────
if (process.env.NODE_ENV === 'production' && !process.env.VERCEL) {
  app.use(express.static(path.join(__dirname, '../client/build')));
  app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../client/build/index.html')));
}

// ── Error handler ──────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

// ── Start locally ──────────────────────────────────────────
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`\n🔥 VKE Server v2 — http://localhost:${PORT}`);
    console.log(`   MongoDB  : ${process.env.MONGODB_URI ? '✅ configured' : '❌ MONGODB_URI missing'}`);
    console.log(`   JWT      : ${process.env.JWT_SECRET ? '✅ configured' : '❌ JWT_SECRET missing'}`);
    console.log(`   Google   : ${process.env.GOOGLE_CLIENT_ID ? '✅ configured' : '⚠️  GOOGLE_CLIENT_ID not set'}`);
  });
}

module.exports = app;
