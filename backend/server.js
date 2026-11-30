const express = require('express');
const cors = require('cors');
const path = require('path');
const { PORT } = require('./config/env');
const connectDB = require('./config/db');
const { apiLimiter, authLimiter } = require('./middleware/rateLimiter');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const { initMidnightCron } = require('./cron/midnightJobs');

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

// Health check routes (used by Render health checks & monitoring)
app.get(['/api/health', '/health'], (req, res) => {
  res.json({
    success: true,
    message: '🚀 Bitez Backend API running!',
    status: 'online',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    database: require('mongoose').connection.readyState === 1 ? 'connected' : 'local-store',
    endpoints: {
      health: '/api/health',
      feedback: '/api/feedback',
      feedbackVideos: '/api/feedback/videos',
      feedbackReviews: '/api/feedback/reviews',
      thalis: '/api/dishes/thalis',
      plans: '/api/plans',
      todayMenu: '/api/menu/today'
    }
  });
});

// Serve frontend static files if built (Single-service Fullstack Deployment on Render)
const frontendDistPath = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
} else {
  // Root API Landing Page when frontend is deployed separately or not yet built
  app.get('/', (req, res) => {
    if (req.accepts('html') && !req.xhr && !req.headers['accept']?.includes('application/json')) {
      return res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>BITEZ Backend API • Live</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0f172a; color: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 20px; box-sizing: border-box; }
            .card { background: #1e293b; border: 1px solid #334155; border-radius: 20px; padding: 32px; max-width: 580px; width: 100%; box-shadow: 0 20px 40px rgba(0,0,0,0.4); text-align: center; }
            .badge { display: inline-flex; align-items: center; gap: 8px; background: rgba(16, 185, 129, 0.15); color: #34d399; font-weight: 700; font-size: 13px; padding: 6px 14px; border-radius: 9999px; border: 1px solid rgba(16, 185, 129, 0.3); margin-bottom: 20px; }
            .dot { width: 8px; height: 8px; border-radius: 50%; background: #10b981; animation: pulse 2s infinite; }
            @keyframes pulse { 0% { opacity: 1; transform: scale(1); } 50% { opacity: 0.4; transform: scale(0.85); } 100% { opacity: 1; transform: scale(1); } }
            h1 { margin: 0 0 10px; font-size: 26px; color: #fff; font-weight: 800; }
            p { margin: 0 0 24px; color: #94a3b8; font-size: 14px; line-height: 1.6; }
            .endpoints { text-align: left; background: #0f172a; border-radius: 12px; padding: 16px; border: 1px solid #334155; }
            .endpoints h3 { margin: 0 0 12px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #f59e0b; }
            .endpoint-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; font-family: monospace; font-size: 13px; }
            .endpoint-list a { color: #38bdf8; text-decoration: none; display: flex; justify-content: space-between; padding: 8px 12px; border-radius: 8px; background: rgba(255,255,255,0.03); transition: all 0.2s; }
            .endpoint-list a:hover { background: rgba(56, 189, 248, 0.15); }
            .tag { font-size: 11px; background: #334155; padding: 2px 8px; border-radius: 4px; color: #cbd5e1; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="badge"><span class="dot"></span> 🚀 Bitez Backend API is Live &amp; Healthy</div>
            <h1>Bitez Mess &amp; Tiffin Cloud Server</h1>
            <p>The backend microservice is fully operational on Render with live database synchronization and automated midnight scheduling.</p>
            <div class="endpoints">
              <h3>Quick Verified Endpoints</h3>
              <ul class="endpoint-list">
                <li><a href="/api/health" target="_blank"><span>GET /api/health</span> <span class="tag">System Health</span></a></li>
                <li><a href="/api/feedback" target="_blank"><span>GET /api/feedback</span> <span class="tag">Videos &amp; Reviews</span></a></li>
                <li><a href="/api/dishes/thalis" target="_blank"><span>GET /api/dishes/thalis</span> <span class="tag">Homestyle Thalis</span></a></li>
                <li><a href="/api/plans" target="_blank"><span>GET /api/plans</span> <span class="tag">Mess Passes</span></a></li>
                <li><a href="/api/menu/today" target="_blank"><span>GET /api/menu/today</span> <span class="tag">Daily Menu</span></a></li>
              </ul>
            </div>
          </div>
        </body>
        </html>
      `);
    }

    res.json({
      success: true,
      message: '🚀 Mess App Backend running!',
      status: 'online',
      timestamp: new Date().toISOString()
    });
  });
}

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on http://0.0.0.0:${PORT} (port ${PORT})`);
  // Initialize automated midnight scheduler
  try {
    initMidnightCron();
  } catch (cronErr) {
    console.error('Failed to initialize midnight cron:', cronErr.message);
  }
});
