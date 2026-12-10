const router = require('express').Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { signToken, requireAuth } = require('../middleware/auth');
const { logEvent, maskEmail } = require('../services/audit');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const HASH_ROUNDS = (() => {
  const value = Number.parseInt(process.env.BCRYPT_ROUNDS, 10);
  if (!Number.isInteger(value)) return 10;
  return Math.min(Math.max(value, 8), 14);
})();

const DUMMY_HASH = bcrypt.hashSync('comparaison-de-securite', HASH_ROUNDS);

function cleanName(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim();
}

function cleanEmail(value) {
  if (typeof value !== 'string') return '';
  return value.trim().toLowerCase();
}

router.post('/register', async (req, res) => {
  const name = cleanName(req.body.name);
  const email = cleanEmail(req.body.email);
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  const errors = [];
  if (name.length < 2 || name.length > 60) {
    errors.push('Le nom doit contenir entre 2 et 60 caractères.');
  }
  if (email.length > 120 || !EMAIL_RE.test(email)) {
    errors.push('Adresse email invalide.');
  }
  if (password.length < 8) {
    errors.push('Le mot de passe doit contenir au moins 8 caractères.');
  }
  if (password.length > 72) {
    errors.push('Le mot de passe ne peut pas dépasser 72 caractères.');
  }

  if (errors.length > 0) {
    await logEvent({
      type: 'auth.register.failure',
      level: 'warn',
      message: 'Inscription refusée: validation',
      req,
      email,
      status: 400,
      metadata: { reason: 'validation', errors },
    });
    return res.status(400).json({ message: errors[0], errors });
  }

  try {
    const existing = await User.findOne({ email }).lean();
    if (existing) {
      await logEvent({
        type: 'auth.register.failure',
        level: 'warn',
        message: 'Inscription refusée: email déjà utilisé',
        req,
        email,
        status: 409,
        metadata: { reason: 'email_existe' },
      });
      return res.status(409).json({
        message: 'Un compte existe déjà avec cette adresse email.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, HASH_ROUNDS);
    const user = await User.create({ name, email, password: hashedPassword });

    await logEvent({
      type: 'auth.register.success',
      level: 'info',
      message: `Compte créé: ${maskEmail(email)}`,
      req,
      userId: user._id,
      email,
      status: 201,
      metadata: { name: user.name },
    });

    return res.status(201).json({
      message: 'Compte créé avec succès.',
      user: user.toPublicJSON(),
    });
  } catch (err) {
    if (err && err.code === 11000) {
      await logEvent({
        type: 'auth.register.failure',
        level: 'warn',
        message: 'Inscription refusée: email déjà utilisé',
        req,
        email,
        status: 409,
        metadata: { reason: 'email_existe' },
      });
      return res.status(409).json({
        message: 'Un compte existe déjà avec cette adresse email.',
      });
    }
    throw err;
  }
});

router.post('/login', async (req, res) => {
  const email = cleanEmail(req.body.email);
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (!email || !password) {
    await logEvent({
      type: 'auth.login.failure',
      level: 'warn',
      message: 'Connexion refusée: champs manquants',
      req,
      email,
      status: 400,
      metadata: { reason: 'champs_manquants' },
    });
    return res.status(400).json({
      message: 'Adresse email et mot de passe requis.',
    });
  }

  const user = await User.findOne({ email }).select('+password');
  const storedHash = user ? user.password : DUMMY_HASH;
  const validPassword = await bcrypt.compare(password, storedHash);

  if (!user || !validPassword) {
    await logEvent({
      type: 'auth.login.failure',
      level: 'warn',
      message: 'Connexion refusée: identifiants invalides',
      req,
      email,
      status: 401,
      metadata: { reason: 'identifiants_invalides', emailKnown: Boolean(user) },
    });
    return res.status(401).json({ message: 'Identifiants invalides.' });
  }

  await User.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } });

  let token;
  try {
    token = signToken(user);
  } catch (err) {
    await logEvent({
      type: 'auth.login.error',
      level: 'error',
      message: 'Signature du jeton impossible',
      req,
      userId: user._id,
      email,
      status: 500,
      metadata: { error: err.message },
    });
    throw err;
  }

  await logEvent({
    type: 'auth.login.success',
    level: 'info',
    message: `Connexion réussie: ${maskEmail(email)}`,
    req,
    userId: user._id,
    email,
    status: 200,
    metadata: { name: user.name },
  });

  return res.json({
    message: 'Connexion réussie.',
    token,
    user: user.toPublicJSON(),
  });
});

router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.userId).lean();
  if (!user) {
    return res.status(404).json({ message: 'Utilisateur introuvable.' });
  }
  return res.json({
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    },
  });
});

module.exports = router;
