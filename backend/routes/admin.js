const router = require('express').Router();
const crypto = require('crypto');
const AuditLog = require('../models/AuditLog');

function safeEqual(left, right) {
  const first = Buffer.from(String(left));
  const second = Buffer.from(String(right));
  return first.length === second.length && crypto.timingSafeEqual(first, second);
}

function buildFilter(value) {
  switch (value) {
    case 'auth':
      return { type: /^auth\./ };
    case 'rate':
      return { type: /rate_limit/ };
    case 'quiz':
      return { type: 'quiz.submit' };
    case 'http':
      return { type: 'http.request' };
    case 'error':
      return { level: 'error' };
    default:
      return {};
  }
}

function checkKey(req, res) {
  const configuredKey = process.env.ADMIN_LOGS_KEY;
  if (!configuredKey) {
    res.status(503).json({
      message:
        "Le journal n'est pas configuré. Ajoutez ADMIN_LOGS_KEY dans les variables d'environnement du service Render, puis redéployez.",
    });
    return false;
  }

  const providedKey = req.get('x-admin-key');
  if (!providedKey || !safeEqual(providedKey, configuredKey)) {
    res.status(403).json({ message: 'Clé de journal invalide.' });
    return false;
  }

  return true;
}

router.get('/logs', async (req, res) => {
  if (!checkKey(req, res)) return undefined;

  const parsedLimit = Number.parseInt(req.query.limit, 10);
  const limit = Number.isInteger(parsedLimit)
    ? Math.min(Math.max(parsedLimit, 1), 300)
    : 100;
  const filter = buildFilter(String(req.query.filter || 'all'));

  const [logs, total, loginSuccess, loginFailure, rateLimited, quizSubmits] =
    await Promise.all([
      AuditLog.find(filter).sort({ createdAt: -1 }).limit(limit).lean(),
      AuditLog.countDocuments(),
      AuditLog.countDocuments({ type: 'auth.login.success' }),
      AuditLog.countDocuments({ type: 'auth.login.failure' }),
      AuditLog.countDocuments({ type: 'auth.rate_limit' }),
      AuditLog.countDocuments({ type: 'quiz.submit' }),
    ]);

  res.setHeader('Cache-Control', 'no-store');

  return res.json({
    total,
    stats: { loginSuccess, loginFailure, rateLimited, quizSubmits },
    generatedAt: new Date().toISOString(),
    logs: logs.map((log) => ({
      id: log._id.toString(),
      type: log.type,
      level: log.level,
      message: log.message,
      ip: log.ip,
      userAgent: log.userAgent,
      method: log.method,
      path: log.path,
      status: log.status,
      durationMs: log.durationMs,
      userId: log.userId ? log.userId.toString() : null,
      emailMasked: log.emailMasked,
      requestId: log.requestId,
      metadata: log.metadata,
      createdAt: log.createdAt,
    })),
  });
});

router.delete('/logs', async (req, res) => {
  if (!checkKey(req, res)) return undefined;

  const result = await AuditLog.deleteMany({});
  res.setHeader('Cache-Control', 'no-store');
  return res.json({
    message: 'Journal vidé.',
    deletedCount: result.deletedCount,
  });
});

module.exports = router;
