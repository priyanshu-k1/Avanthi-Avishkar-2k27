const supabase = require('../configs/supbase');

const requireAdmin = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Sign in required' });
  }

  const { data, error } = await supabase.auth.getUser(token);
  if (error && (!error.status || error.status >= 500)) {
    return res.status(503).json({ error: 'Authentication service unavailable' });
  }
  if (error || !data.user) {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }
  if (data.user.app_metadata?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  req.user = data.user;
  next();
};

module.exports = requireAdmin;
