const AuditLog = require('../models/AuditLog');
const { getClientIp } = require('../utils/clientIp');

function maskEmail(email) {
  if (!email || typeof email !== 'string') return null;
  const [name, domain] = email.split('@');
  if (!domain) return `${name.slice(0, 2)}***`;
  return `${name.slice(0, 2)}***@${domain}`;
}

function clientIp(req) {
  if (!req) return null;
  return getClientIp(req);
}

function userAgent(req) {
  const value = req?.headers?.['user-agent'] || '';
  return value.slice(0, 180) || null;
}

function requestPath(req) {
  if (!req) return null;
  const value = req.originalUrl || req.url || req.path || '';
  return value.split('?')[0] || null;
}

async function logEvent({
  type,
  level = 'info',
  message,
  req = null,
  userId = null,
  email = null,
  status = null,
  durationMs = null,
  metadata = {},
}) {
  const entry = {
    type,
    level,
    message: String(message || '').slice(0, 500),
    ip: clientIp(req),
    userAgent: userAgent(req),
    method: req?.method || null,
    path: requestPath(req),
    status: status ?? null,
    durationMs: durationMs ?? null,
    userId: userId || null,
    emailMasked: maskEmail(email),
    requestId: req?.requestId || null,
    metadata,
  };

  const line = `[audit] ${entry.level.toUpperCase()} ${entry.type} ${entry.message} ip=${
    entry.ip || '-'
  } status=${entry.status ?? '-'} user=${entry.emailMasked || '-'} req=${entry.requestId || '-'}`;

  if (entry.level === 'error') {
    console.error(line);
  } else if (entry.level === 'warn') {
    console.warn(line);
  } else {
    console.log(line);
  }

  try {
    await AuditLog.create(entry);
  } catch (err) {
    console.error('[audit] écriture impossible:', err.message);
  }
}

module.exports = { logEvent, maskEmail };
