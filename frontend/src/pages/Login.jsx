import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  FiAlertCircle,
  FiCheckCircle,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
  FiShield,
} from 'react-icons/fi';
import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';

const POINTS = [
  'Retrouvez vos scores par épreuve',
  'Reprenez une épreuve à tout moment',
  'Consultez les corrections détaillées',
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const notice = location.state?.notice || '';
  const target = location.state?.from || '/tableau-de-bord';

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login(email.trim(), password);
      navigate(target, { replace: true });
    } catch (err) {
      const message =
        err.response?.data?.message ||
        'Connexion impossible. Vérifiez votre connexion réseau puis réessayez.';
      setError(message);
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Connexion"
      subtitle="Accédez à vos chapitres et à vos notes."
      asideTitle="Reprendre là où vous vous êtes arrêté."
      asideText="Vos tentatives, vos meilleurs scores et les corrections restent disponibles dans votre espace personnel."
      points={POINTS}
    >
      {notice ? (
        <div className="alert alert-success" role="status">
          <FiCheckCircle aria-hidden="true" />
          <span>{notice}</span>
        </div>
      ) : null}

      {error ? (
        <div className="alert alert-error" role="alert">
          <FiAlertCircle aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate>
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
              placeholder="Votre mot de passe"
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="field-action"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            >
              {showPassword ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}
            </button>
          </span>
        </label>

        <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={submitting}>
          {submitting ? 'Connexion en cours...' : 'Se connecter'}
        </button>
      </form>

      <p className="form-note">
        <FiShield aria-hidden="true" />
        Les tentatives de connexion sont limitées à cinq par quart d'heure.
      </p>

      <p className="auth-switch">
        Pas encore de compte ? <Link to="/inscription">Créer un compte</Link>
      </p>
    </AuthLayout>
  );
}
