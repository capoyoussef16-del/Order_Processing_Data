const authenticate = require('../modules/customer/auth.middleware');

// 1st step: valid token? (401 if not). 2nd step: is the role admin? (403 if not)
function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

module.exports = [authenticate, requireAdmin];   // Express accepts a list of middleware