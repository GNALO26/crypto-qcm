const crypto = require('crypto');
const { logEvent } = require('../services/audit');

const SKIP_PATHS = new Set(['/api/health', '/api/admin/logs']);

function requestPath(req) {
  return (req.originalUrl || req.url || '').split('?')[0];
}

function requestLogger(req, res, next) {
  req.requestId = crypto.randomBytes(4).toString('hex');
  res.setHeader('X-Request-Id', req.requestId);

  const startedAt = Date.now();

  res.on('finish', () => {
    const path = requestPath(req);
    if (SKIP_PATHS.has(path)) return;

    const level = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';

    logEvent({
      type: 'http.request',
      level,
      message: `${req.method} ${path} -> ${res.statusCode}`,
      req,
      status: res.statusCode,
      durationMs: Date.now() - startedAt,
      metadata: { queryKeys: Object.keys(req.query || {}) },
    });
  });

  next();
}

module.exports = requestLogger;
