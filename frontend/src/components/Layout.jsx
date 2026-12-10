import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { FiArrowUpRight, FiLogOut, FiMenu, FiX } from 'react-icons/fi';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { initials } from '../utils/format';

export default function Layout() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  function handleLogout() {
    logout();
    setMenuOpen(false);
    navigate('/');
  }

  return (
    <div className="app-shell">
      <a href="#contenu" className="skip-link">
        Aller au contenu
      </a>

      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand-link" aria-label="CryptoQCM, retour à l'accueil">
            <Logo compact />
          </Link>

          <nav
            id="navigation-principale"
            className={`main-nav ${menuOpen ? 'is-open' : ''}`}
            aria-label="Navigation principale"
          >
            <NavLink to="/" end>
              Accueil
            </NavLink>

            {user ? (
              <>
                <NavLink to="/tableau-de-bord">Tableau de bord</NavLink>
                <NavLink to="/mes-notes">Mes notes</NavLink>
              </>
            ) : (
              <>
                <Link to="/#programme">Programme</Link>
                <Link to="/#securite">Sécurité</Link>
              </>
            )}

            <div className="mobile-auth">
              {user ? (
                <>
                  <div className="mobile-user">
                    <span className="avatar">{initials(user.name)}</span>
                    <div>
                      <strong>{user.name}</strong>
                      <small>{user.email}</small>
                    </div>
                  </div>
                  <button type="button" className="btn btn-secondary btn-block" onClick={handleLogout}>
                    <FiLogOut aria-hidden="true" />
                    Se déconnecter
                  </button>
                </>
              ) : (
                <>
                  <Link to="/connexion" className="btn btn-secondary btn-block">
                    Connexion
                  </Link>
                  <Link to="/inscription" className="btn btn-primary btn-block">
                    Créer un compte
                  </Link>
                </>
              )}
            </div>
          </nav>

          <div className="header-actions">
            <div className="header-auth">
              {user ? (
                <>
                  <Link to="/tableau-de-bord" className="user-chip">
                    <span className="avatar">{initials(user.name)}</span>
                    <span className="user-chip-name">{user.name}</span>
                  </Link>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
                    <FiLogOut aria-hidden="true" />
                    Déconnexion
                  </button>
                </>
              ) : (
                <>
                  <Link to="/connexion" className="btn btn-ghost btn-sm btn-header-login">
                    Connexion
                  </Link>
                  <Link to="/inscription" className="btn btn-primary btn-sm">
                    Créer un compte
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              className="menu-toggle"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="navigation-principale"
              aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            >
              {menuOpen ? <FiX size={22} aria-hidden="true" /> : <FiMenu size={22} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <main id="contenu" className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <Logo light />
            <p>
              Une plateforme d'entraînement pour réviser la cryptographie et la sécurité
              informatique en L3 Informatique de gestion.
            </p>

            <div className="footer-maker">
              <img
                src="/nao-dev-logo-white.png"
                alt=""
                className="footer-maker-mark"
                width="32"
                height="32"
                aria-hidden="true"
              />
              <div>
                <span>Conception et développement</span>
                <strong>NAO DEV</strong>
                <a
                  href="/nao-dev-animation.html"
                  className="footer-maker-link"
                  target="_blank"
                  rel="noreferrer"
                >
                  Voir l'animation
                  <FiArrowUpRight size={12} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <div className="footer-col">
            <h4>Plateforme</h4>
            <Link to="/">Accueil</Link>
            <Link to="/#programme">Programme</Link>
            {user ? (
              <Link to="/tableau-de-bord">Tableau de bord</Link>
            ) : (
              <Link to="/inscription">Créer un compte</Link>
            )}
          </div>

          <div className="footer-col">
            <h4>Mon espace</h4>
            {user ? (
              <>
                <Link to="/tableau-de-bord">Mes chapitres</Link>
                <Link to="/mes-notes">Mes notes</Link>
              </>
            ) : (
              <>
                <Link to="/connexion">Connexion</Link>
                <Link to="/inscription">Inscription</Link>
              </>
            )}
          </div>

          <div className="footer-col">
            <h4>Repères</h4>
            <span className="footer-text">8 chapitres</span>
            <span className="footer-text">16 épreuves</span>
            <span className="footer-text">320 questions</span>
          </div>
        </div>

        <div className="container footer-bottom">
          <p>CryptoQCM {new Date().getFullYear()}. Plateforme pédagogique de l'ENEAM.</p>
          <p>Université d'Abomey-Calavi, Bénin</p>
        </div>
      </footer>
    </div>
  );
}
