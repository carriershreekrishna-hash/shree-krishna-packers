// Simple token-based admin auth (in-memory sessions).
// For production, replace with signed sessions/JWT and hashed admin credentials.
const activeTokens = new Set();

function issueToken() {
  const token = require('crypto').randomBytes(24).toString('hex');
  activeTokens.add(token);
  return token;
}

function revokeToken(token) {
  activeTokens.delete(token);
}

function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token || !activeTokens.has(token)) {
    return res.status(401).json({ message: 'Unauthorized. Please log in again.' });
  }
  next();
}

module.exports = { issueToken, revokeToken, requireAdmin };
