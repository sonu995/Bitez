const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes — verify JWT Authentication
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ 
      success: false, 
      message: 'Not authorized — No authentication token provided. Please log in.' 
    });
  }

  try {
    const JWT_SECRET = process.env.JWT_SECRET || 'bitez_super_secret_jwt_key_2026';
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Not authorized — User account associated with this token no longer exists.' 
      });
    }
    req.user = user;
    return next();
  } catch (err) {
    return res.status(401).json({ 
      success: false, 
      message: 'Not authorized — Invalid or expired authentication token.' 
    });
  }
};

// Admin only — verify RBAC Administrator Authorization
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ 
    success: false, 
    message: 'Access denied — Administrator privileges required.' 
  });
};

module.exports = { protect, adminOnly };
