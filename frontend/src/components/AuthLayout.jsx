import { Link } from 'react-router-dom';
import { FiArrowLeft, FiCheck } from 'react-icons/fi';
import Logo from './Logo';

export default function AuthLayout({ title, subtitle, asideTitle, asideText, points, children }) {
  return (
    <div className="auth-page">
      <aside className="auth-panel">
        <Link to="/" className="auth-brand" aria-label="Retour à l'accueil">
          <Logo light />
        </Link>

        <div className="auth-panel-content">
          <p className="eyebrow eyebrow-light">Plateforme de révision</p>
          <h2>{asideTitle}</h2>
          <p className="auth-panel-text">{asideText}</p>
          <ul className="auth-points">
            {points.map((point) => (
              <li key={point}>
                <span className="auth-point-icon">
                  <FiCheck aria-hidden="true" />
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="auth-panel-foot">
            Cryptographie et sécurité informatique
            <br />
            ENEAM, Université d'Abomey-Calavi
          </p>
          <a
            className="auth-maker"
            href="/nao-dev-animation.html"
            target="_blank"
            rel="noreferrer"
            title="Voir l'animation du logo NAO DEV"
          >
            <img
              src="/nao-dev-logo-white.png"
              alt=""
              width="24"
              height="24"
              aria-hidden="true"
            />
            <span>Conception NAO DEV</span>
          </a>
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <Link to="/" className="auth-mobile-brand" aria-label="Retour à l'accueil">
            <Logo compact />
          </Link>

          <Link to="/" className="back-link">
            <FiArrowLeft aria-hidden="true" />
            Retour à l'accueil
          </Link>

          <div className="auth-heading">
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>

          {children}
        </div>
      </main>
    </div>
  );
}
