/**
 * High-performance In-Memory Rate Limiter Middleware
 * Protects against credential brute-forcing, scraping, and DoS attacks.
 */

const hitMap = new Map();

// Periodic cleanup of expired rate-limit buckets every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, data] of hitMap.entries()) {
    if (now > data.resetTime) {
      hitMap.delete(key);
    }
  }
}, 5 * 60 * 1000);

/**
 * Factory for creating custom rate-limiting middleware
 * @param {Object} options
 * @param {number} options.windowMs - Time window in milliseconds
 * @param {number} options.max - Maximum allowed requests in window
 * @param {string} options.message - Error message returned on 429
 */
function createRateLimiter({
  windowMs = 15 * 60 * 1000,
  max = 100,
  message = 'Too many requests from this IP, please try again later.'
} = {}) {
  return (req, res, next) => {
    // Determine client identifier (IP address)
    const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() ||
               req.socket?.remoteAddress ||
               '127.0.0.1';

    const key = `${req.baseUrl || req.path}:${ip}`;
    const now = Date.now();

    let record = hitMap.get(key);
    if (!record || now > record.resetTime) {
      record = {
        count: 1,
        resetTime: now + windowMs
      };
      hitMap.set(key, record);
    } else {
      record.count += 1;
    }

    const remaining = Math.max(0, max - record.count);
    const resetSeconds = Math.ceil((record.resetTime - now) / 1000);

    res.setHeader('X-RateLimit-Limit', max);
    res.setHeader('X-RateLimit-Remaining', remaining);
    res.setHeader('X-RateLimit-Reset', resetSeconds);

    if (record.count > max) {
      res.setHeader('Retry-After', resetSeconds);
      return res.status(429).json({
        success: false,
        message,
        retryAfterSeconds: resetSeconds
      });
    }

    next();
  };
}

// Preconfigured limiters for different sensitivity levels
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // 30 attempts per 15 mins for login / register
  message: 'Security Alert: Too many login or registration attempts. Please wait 15 minutes before trying again.'
});

const apiLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 200, // 200 requests per minute per IP for general APIs
  message: 'Too many requests to Mess App API. Please slow down.'
});

module.exports = {
  createRateLimiter,
  authLimiter,
  apiLimiter
};
