const jwt = require('jsonwebtoken');

const ISSUER = 'cryptoqcm-eneam';

function extractToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

function signToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('La variable JWT_SECRET est absente de la configuration.');
  }
  return jwt.sign({ sub: user._id.toString() }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '2h',
    issuer: ISSUER,
  });
}

function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET, { issuer: ISSUER });
}

function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({
      code: 'AUTH_REQUIRED',
      message: 'Authentification requise.',
    });
  }

  try {
    const payload = verifyToken(token);
    req.userId = payload.sub;
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        code: 'TOKEN_EXPIRED',
        message: 'Session expirée. Veuillez vous reconnecter.',
      });
    }
    return res.status(401).json({
      code: 'INVALID_TOKEN',
      message: 'Jeton invalide.',
    });
  }
}

function optionalAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) return next();
  try {
    const payload = verifyToken(token);
    req.userId = payload.sub;
  } catch (err) {
    req.userId = null;
  }
  return next();
}

module.exports = { signToken, requireAuth, optionalAuth };
