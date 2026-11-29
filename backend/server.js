const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const connectDB = require('./config/db');
const { apiLimiter, authLimiter } = require('./middleware/rateLimiter');
const { initMidnightCron } = require('./cron/midnightJobs');

// Load env vars
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

const fs = require('fs');

// Middleware
app.use(cors({
  origin: true,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Detailed 500 Error logging middleware
app.use((req, res, next) => {
  const origStatus = res.status.bind(res);
  const origJson = res.json.bind(res);
  let code = 200;

  res.status = (c) => {
    code = c;
    return origStatus(c);
  };

  res.json = (data) => {
    if (code >= 500) {
      const line = `[${new Date().toISOString()}] 500 ERROR: ${req.method} ${req.originalUrl} - ${JSON.stringify(data)}\n`;
      try { fs.appendFileSync(path.join(__dirname, 'server_errors.log'), line); } catch (e) {}
      console.error(line);
    }
    return origJson(data);
  };
  next();
});

// Security & Rate Limiting
app.use('/api/', apiLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/plans', require('./routes/plans'));
app.use('/api/menu', require('./routes/menu'));
app.use('/api/extras', require('./routes/extras'));
app.use('/api/subscriptions', require('./routes/subscriptions'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/complaints', require('./routes/complaints'));
app.use('/api/dishes', require('./routes/dishes'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/rider', require('./routes/rider'));
app.use('/api/kitchen', require('./routes/kitchen'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/feedback', require('./routes/feedback'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: '🚀 Mess App Backend running!', timestamp: new Date() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(`[CRITICAL 500] ${req.method} ${req.originalUrl}:`, err.stack || err.message);
  try {
    fs.appendFileSync(path.join(__dirname, 'server_errors.log'), `[${new Date().toISOString()}] [CRITICAL 500] ${req.method} ${req.originalUrl}\n${err.stack || err.message}\n`);
  } catch (e) {}
  res.status(500).json({ success: false, message: err.message || 'Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on http://0.0.0.0:${PORT} (port ${PORT})`);
  // Initialize automated midnight scheduler
  try {
    initMidnightCron();
  } catch (cronErr) {
    console.error('Failed to initialize midnight cron:', cronErr.message);
  }
});
