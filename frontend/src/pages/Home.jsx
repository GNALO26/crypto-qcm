import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiArrowRight,
  FiArrowUpRight,
  FiBarChart2,
  FiBookOpen,
  FiCheckCircle,
  FiEdit3,
  FiKey,
  FiLock,
  FiShield,
  FiUserCheck,
} from 'react-icons/fi';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { chapterFallback } from '../data/chapters';

const STATS = [
  { value: '08', label: 'chapitres du cours' },
  { value: '16', label: 'épreuves de 20 questions' },
  { value: '320', label: 'questions corrigées' },
  { value: '100 %', label: 'justifications fournies' },
];

const METHOD = [
  {
    icon: FiBookOpen,
    title: 'Choisissez une épreuve',
    text: "Huit chapitres, deux épreuves de vingt questions chacun, dans l'ordre du cours.",
  },
  {
    icon: FiEdit3,
    title: 'Répondez à votre rythme',
    text: 'Une question à la fois, avec une navigation libre et un chronomètre indicatif.',
  },
  {
    icon: FiCheckCircle,
    title: 'Lisez la justification',
    text: 'Chaque réponse est corrigée et expliquée pour consolider le raisonnement.',
  },
  {
    icon: FiBarChart2,
    title: 'Suivez vos notes',
    text: 'Vos scores par épreuve, vos moyennes et vos progrès restent dans votre espace.',
  },
];

const SECURITY = [
  {
    icon: FiLock,
    title: 'Hachage avec Bcrypt',
    text: "Chaque mot de passe est transformé par Bcrypt avec un sel unique. La base ne contient jamais le mot de passe en clair.",
  },
  {
    icon: FiKey,
    title: 'Jetons JWT signés',
    text: 'Les sessions reposent sur un jeton signé et daté. Les routes privées vérifient sa validité à chaque requête.',
  },
  {
    icon: FiShield,
    title: 'Limitation des tentatives',
    text: 'Cinq tentatives échouées sur quinze minutes déclenchent un blocage temporaire, selon le principe du rate limiting.',
  },
  {
    icon: FiUserCheck,
    title: 'Validation côté serveur',
    text: "Les données sont contrôlées avant enregistrement. Le score est calculé par l'API, jamais par le navigateur.",
  },
];

export default function Home() {
  const { user } = useAuth();
  const [chapters, setChapters] = useState(chapterFallback);

  useEffect(() => {
    let active = true;

    api
      .get('/api/chapters')
      .then(({ data }) => {
        if (active && Array.isArray(data.chapters) && data.chapters.length > 0) {
          setChapters(data.chapters);
        }
      })
      .catch(() => {
        // Le programme local reste affiché si l'API est indisponible.
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Cryptographie et sécurité informatique</p>
            <h1>La cryptographie se révise par la pratique.</h1>
            <p className="hero-lead">
              Une plateforme d'entraînement pour les étudiants de L3 Informatique de gestion de
              l'ENEAM. Huit chapitres, seize épreuves et trois cent vingt questions corrigées avec
              des justifications.
            </p>

            <div className="hero-actions">
              <Link
                to={user ? '/tableau-de-bord' : '/inscription'}
                className="btn btn-primary btn-lg"
              >
                {user ? 'Ouvrir mon tableau de bord' : 'Créer mon compte'}
                <FiArrowRight aria-hidden="true" />
              </Link>
              <Link to="/#programme" className="btn btn-secondary btn-lg">
                Explorer le programme
              </Link>
            </div>

            <p className="hero-note">
              <FiCheckCircle aria-hidden="true" />
              Inscription en moins d'une minute. Aucune donnée superflue.
            </p>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="preview-card">
              <div className="preview-card-top">
                <span className="preview-label">Chapitre 04</span>
                <span className="preview-badge">Aperçu</span>
              </div>
              <h2>Fonctions de hachage et authentification</h2>
              <div className="preview-score">
                <span>Meilleur score</span>
                <strong>85 %</strong>
              </div>
              <div className="progress progress-good">
                <span style={{ width: '85%' }} />
              </div>
              <div className="preview-rows">
                <div className="preview-row">
                  <span>Épreuve A</span>
                  <span className="score-pill good">17 / 20</span>
                </div>
                <div className="preview-row">
                  <span>Épreuve B</span>
                  <span className="score-pill none">À commencer</span>
                </div>
              </div>
              <p className="preview-foot">Chaque réponse est corrigée et justifiée.</p>
            </div>
            <div className="preview-note">
              <FiCheckCircle aria-hidden="true" />
              <span>320 questions au programme</span>
            </div>
          </div>
        </div>

        <div className="hero-stats">
          <div className="container hero-stats-grid">
            {STATS.map((stat) => (
              <div className="hero-stat" key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Méthode</p>
              <h2>Quatre étapes, un chapitre à la fois.</h2>
              <p className="section-intro">
                La plateforme reprend la logique du cours : comprendre, s'entraîner, corriger,
                mesurer. Chaque épreuve peut être reprise autant de fois que nécessaire.
              </p>
            </div>
          </div>

          <div className="steps-grid">
            {METHOD.map((step, index) => {
              const Icon = step.icon;
              return (
                <article className="step-card" key={step.title}>
                  <span className="step-index">{String(index + 1).padStart(2, '0')}</span>
                  <span className="step-icon">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section-alt" id="programme">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Programme</p>
              <h2>Huit chapitres, dans l'ordre du cours.</h2>
              <p className="section-intro">
                Chaque chapitre comporte deux épreuves de vingt questions. Les justifications
                rappellent les définitions et les raisonnements étudiés.
              </p>
            </div>
            <span className="section-meta">16 épreuves</span>
          </div>

          <div className="programme-list">
            {chapters.map((chapter) => (
              <Link
                key={chapter.slug}
                to={user ? `/chapitres/${chapter.slug}` : '/connexion'}
                className="chapter-row"
              >
                <span className="chapter-number">{chapter.number}</span>
                <div className="chapter-row-copy">
                  <h3>{chapter.title}</h3>
                  <p>{chapter.description}</p>
                </div>
                <span className="chapter-row-meta">
                  {chapter.quizCount ?? 2} épreuves
                  <small>{chapter.questionCount ?? 40} questions</small>
                </span>
                <FiArrowUpRight className="chapter-row-arrow" aria-hidden="true" />
              </Link>
            ))}
          </div>

          {!user ? (
            <p className="programme-note">
              La création d'un compte est nécessaire pour passer une épreuve et enregistrer vos
              notes.
            </p>
          ) : null}
        </div>
      </section>

      <section className="security-band" id="securite">
        <div className="container">
          <div className="section-head section-head-light">
            <div>
              <p className="eyebrow eyebrow-light">Sécurité</p>
              <h2>Une plateforme qui applique le cours.</h2>
              <p className="section-intro section-intro-light">
                Les mesures préventives étudiées en cours sont mises en oeuvre dans l'application
                elle-même.
              </p>
            </div>
          </div>

          <div className="security-grid">
            {SECURITY.map((item) => {
              const Icon = item.icon;
              return (
                <article className="security-card" key={item.title}>
                  <span className="security-icon">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="maker-strip" aria-label="Conception de la plateforme">
        <div className="container maker-strip-inner">
          <div className="maker-strip-brand">
            <img
              src="/nao-dev-logo.png"
              alt=""
              className="maker-strip-mark"
              width="42"
              height="42"
              aria-hidden="true"
            />
            <div>
              <span>Conception et développement</span>
              <strong>NAO DEV</strong>
            </div>
          </div>
          <div className="maker-strip-side">
            <p>Une plateforme pensée pour la révision de la cryptographie à l'ENEAM.</p>
            <a
              href="/nao-dev-animation.html"
              className="text-link"
              target="_blank"
              rel="noreferrer"
            >
              Voir l'animation du logo
              <FiArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <div>
              <p className="eyebrow">Prêt à commencer ?</p>
              <h2>Testez vos connaissances dès maintenant.</h2>
              <p>
                Un compte suffit pour accéder aux seize épreuves et suivre vos notes chapitre par
                chapitre.
              </p>
            </div>
            <div className="cta-actions">
              {user ? (
                <Link to="/tableau-de-bord" className="btn btn-primary btn-lg">
                  Continuer la révision
                  <FiArrowRight aria-hidden="true" />
                </Link>
              ) : (
                <>
                  <Link to="/inscription" className="btn btn-primary btn-lg">
                    Créer mon compte
                    <FiArrowRight aria-hidden="true" />
                  </Link>
                  <Link to="/connexion" className="btn btn-secondary btn-lg">
                    Se connecter
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
