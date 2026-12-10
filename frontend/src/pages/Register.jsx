import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiAlertCircle,
  FiCheckCircle,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
  FiUser,
} from 'react-icons/fi';
import AuthLayout from '../components/AuthLayout';
import api from '../api';

const POINTS = [
  'Huit chapitres et seize épreuves',
  'Trois cent vingt questions justifiées',
  'Un suivi personnel de vos notes',
];

const STRENGTH_LABELS = ['', 'Faible', 'Moyenne', 'Bonne', 'Forte'];

function passwordStrength(value) {
  if (!value) return 0;
  let score = 0;
  if (value.length >= 8) score += 1;
  if (value.length >= 12) score += 1;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;
  return Math.min(score, 4);
}

export default function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState(false);

  const strength = passwordStrength(password);

  useEffect(() => {
    if (!created) return undefined;
    const timer = window.setTimeout(() => {
      navigate('/connexion', {
        replace: true,
        state: { notice: 'Votre compte a été créé. Connectez-vous pour commencer.' },
      });
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [created, navigate]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Le nom doit contenir au moins deux caractères.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError('Saisissez une adresse email valide.');
      return;
    }
    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins huit caractères.');
      return;
    }
    if (password !== confirmation) {
      setError('Les deux mots de passe ne correspondent pas.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/api/auth/register', {
        name: name.trim(),
        email: email.trim(),
        password,
      });
      setCreated(true);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "L'inscription a échoué. Vérifiez votre connexion réseau puis réessayez.";
      setError(message);
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Créer un compte"
      subtitle="Votre espace de révision, en quelques secondes."
      asideTitle="Un compte, tout le programme."
      asideText="Inscrivez-vous avec votre nom, votre adresse email et un mot de passe. Vous accédez immédiatement aux épreuves."
      points={POINTS}
    >
      {created ? (
        <div className="success-panel" role="status">
          <FiCheckCircle size={44} aria-hidden="true" />
          <h2>Compte créé avec succès</h2>
          <p>Redirection vers la page de connexion...</p>
          <Link
            to="/connexion"
            state={{ notice: 'Votre compte a été créé. Connectez-vous pour commencer.' }}
            className="btn btn-primary"
          >
            Aller à la connexion
          </Link>
        </div>
      ) : (
        <>
          {error ? (
            <div className="alert alert-error" role="alert">
              <FiAlertCircle aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate>
            <label className="field">
              <span className="field-label">Nom complet</span>
              <span className="field-control">
                <FiUser className="field-icon" aria-hidden="true" />
                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Prénom et nom"
                  autoComplete="name"
                  minLength={2}
                  maxLength={60}
                  required
                />
              </span>
            </label>

            <label className="field">
              <span className="field-label">Adresse email</span>
              <span className="field-control">
                <FiMail className="field-icon" aria-hidden="true" />
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="prenom.nom@gmail.com"
                  autoComplete="email"
                  required
                />
              </span>
            </label>

            <label className="field">
              <span className="field-label">Mot de passe</span>
              <span className="field-control has-action">
                <FiLock className="field-icon" aria-hidden="true" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Huit caractères minimum"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  required
                />
                <button
                  type="button"
                  className="field-action"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={
                    showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'
                  }
                >
                  {showPassword ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}
                </button>
              </span>
            </label>

            {password ? (
              <div className="password-meter" aria-live="polite">
                <div className="password-meter-bars" aria-hidden="true">
                  {[1, 2, 3, 4].map((level) => (
                    <span
                      key={level}
                      className={level <= strength ? `level-${strength}` : ''}
                    />
                  ))}
                </div>
                <span className="password-meter-label">
                  Robustesse : {STRENGTH_LABELS[strength] || 'Faible'}
                </span>
              </div>
            ) : null}

            <label className="field">
              <span className="field-label">Confirmer le mot de passe</span>
              <span className="field-control">
                <FiLock className="field-icon" aria-hidden="true" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmation}
                  onChange={(event) => setConfirmation(event.target.value)}
                  placeholder="Répétez le mot de passe"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  required
                />
              </span>
            </label>

            <button
              type="submit"
              className="btn btn-primary btn-block btn-lg"
              disabled={submitting}
            >
              {submitting ? 'Création du compte...' : "S'inscrire"}
            </button>
          </form>

          <p className="auth-switch">
            Déjà un compte ? <Link to="/connexion">Se connecter</Link>
          </p>
        </>
      )}
    </AuthLayout>
  );
}
