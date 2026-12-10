const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit, ipKeyGenerator } = require('express-rate-limit');

const authRoutes = require('./routes/auth');
const chapterRoutes = require('./routes/chapters');
const quizRoutes = require('./routes/quizzes');
const attemptRoutes = require('./routes/attempts');
const adminRoutes = require('./routes/admin');
const requestLogger = require('./middleware/requestLogger');
const { logEvent } = require('./services/audit');
const { getClientIp } = require('./utils/clientIp');
const { seedChapters, seedIfEmpty } = require('./seed');

const app = express();
const PORT = Number.parseInt(process.env.PORT, 10) || 5000;

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const allowedOrigins = (
  process.env.CORS_ORIGIN ||
  'http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173'
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowEveryOrigin = allowedOrigins.includes('*');

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowEveryOrigin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Admin-Key'],
    maxAge: 86400,
  })
);

app.use(express.json({ limit: '32kb' }));
app.use(requestLogger);

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 600,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (req) => ipKeyGenerator(getClientIp(req)),
  message: { message: 'Trop de requêtes. Veuillez patienter quelques minutes.' },
  handler: async (req, res, next, options) => {
    await logEvent({
      type: 'http.rate_limit',
      level: 'warn',
      message: 'Limite générale de requêtes atteinte',
      req,
      status: options.statusCode,
      metadata: { limiter: 'general', windowMs: options.windowMs, limit: options.limit || 600 },
    });
    res.status(options.statusCode).json(options.message);
  },
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => ipKeyGenerator(getClientIp(req)),
  message: { message: 'Trop de tentatives. Accès bloqué pour 15 minutes.' },
  handler: async (req, res, next, options) => {
    await logEvent({
      type: 'auth.rate_limit',
      level: 'warn',
      message: 'Limite de tentatives de connexion atteinte',
      req,
      email: req.body?.email,
      status: options.statusCode,
      metadata: { limiter: 'login', windowMs: options.windowMs, limit: options.limit || 5 },
    });
    res.status(options.statusCode).json(options.message);
  },
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (req) => ipKeyGenerator(getClientIp(req)),
  message: { message: 'Trop de tentatives de création de compte. Réessayez plus tard.' },
  handler: async (req, res, next, options) => {
    await logEvent({
      type: 'auth.rate_limit',
      level: 'warn',
      message: 'Limite de création de comptes atteinte',
      req,
      email: req.body?.email,
      status: options.statusCode,
      metadata: { limiter: 'register', windowMs: options.windowMs, limit: options.limit || 10 },
    });
    res.status(options.statusCode).json(options.message);
  },
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'cryptoqcm-api',
    database: mongoose.connection.readyState === 1 ? 'connectée' : 'indisponible',
  });
});

app.use('/api', generalLimiter);
app.use('/api/auth/login', loginLimiter);
app.use('/api/auth/register', registerLimiter);

app.use('/api/auth', authRoutes);
app.use('/api/chapters', chapterRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/attempts', attemptRoutes);
app.use('/api/admin', adminRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Ressource introuvable.' });
});

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err.type === 'entity.parse.failed') {
    void logEvent({
      type: 'http.error',
      level: 'warn',
      message: 'Corps JSON invalide',
      req,
      status: 400,
      metadata: { error: err.message },
    });
    return res.status(400).json({ message: 'Corps de requête JSON invalide.' });
  }
  if (err.type === 'entity.too.large') {
    void logEvent({
      type: 'http.error',
      level: 'warn',
      message: 'Requête trop volumineuse',
      req,
      status: 413,
    });
    return res.status(413).json({ message: 'Requête trop volumineuse.' });
  }

  console.error('[api] Erreur non gérée:', err.message);
  void logEvent({
    type: 'server.error',
    level: 'error',
    message: err.message || 'Erreur inconnue',
    req,
    status: 500,
    metadata: { name: err.name },
  });
  return res.status(500).json({ message: 'Erreur interne du serveur.' });
});

async function start() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI est absente de la configuration.');
  }
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET est absente de la configuration.');
  }

  await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 20000,
  });
  console.log('[api] Base de données connectée.');
  await logEvent({
    type: 'server.start',
    message: `Base de données connectée: ${mongoose.connection.name}`,
    metadata: { database: mongoose.connection.name },
  });

  if (!process.env.ADMIN_LOGS_KEY) {
    console.warn(
      '[api] ADMIN_LOGS_KEY absente: le journal de sécurité restera inaccessible.'
    );
  }

  try {
    if (process.env.SEED_FORCE === 'true') {
      const result = await seedChapters();
      await logEvent({
        type: 'server.seed',
        message: 'Contenu synchronisé',
        metadata: result,
      });
    } else {
      const result = await seedIfEmpty();
      if (result.skipped) {
        console.log(`[seed] Contenu déjà présent (${result.quizzes} épreuves).`);
        await logEvent({
          type: 'server.seed',
          message: 'Contenu déjà présent',
          metadata: { quizzes: result.quizzes },
        });
      } else {
        await logEvent({
          type: 'server.seed',
          message: 'Contenu synchronisé',
          metadata: result,
        });
      }
    }
  } catch (err) {
    console.error('[seed] Échec de la synchronisation du contenu:', err.message);
    await logEvent({
      type: 'server.seed',
      level: 'error',
      message: 'Échec de la synchronisation du contenu',
      metadata: { error: err.message },
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[api] Serveur démarré sur le port ${PORT}.`);
    void logEvent({
      type: 'server.listen',
      message: 'Serveur démarré',
      metadata: { port: PORT, environment: process.env.NODE_ENV || 'development' },
    });
  });
}

async function shutdown(signal) {
  console.log(`[api] Arrêt demandé (${signal}).`);
  await mongoose.connection.close();
  process.exit(0);
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

start().catch((err) => {
  console.error('[api] Démarrage impossible:', err.message);
  process.exit(1);
});
