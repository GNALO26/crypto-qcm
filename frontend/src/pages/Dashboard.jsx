import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiArrowRight,
  FiAward,
  FiBarChart2,
  FiBookOpen,
  FiCheckSquare,
  FiRefreshCw,
  FiTrendingUp,
} from 'react-icons/fi';
import api from '../api';
import PageLoader from '../components/PageLoader';
import ErrorState from '../components/ErrorState';
import { useAuth } from '../context/AuthContext';
import { firstName, formatDate, scoreTone } from '../utils/format';

export default function Dashboard() {
  const { user } = useAuth();
  const [chapters, setChapters] = useState([]);
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [chapterResponse, statsResponse] = await Promise.all([
        api.get('/api/chapters'),
        api.get('/api/attempts/stats'),
      ]);
      setChapters(chapterResponse.data.chapters || []);
      setStats(statsResponse.data.stats || null);
      setRecent(statsResponse.data.recentAttempts || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Impossible de charger votre progression. Vérifiez votre connexion puis réessayez.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <PageLoader label="Chargement de votre progression" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <div className="container">
          <ErrorState message={error} onRetry={load} />
        </div>
      </div>
    );
  }

  const statCards = [
    {
      icon: FiCheckSquare,
      label: 'Épreuves terminées',
      value: `${stats?.quizzesCompleted ?? 0} / ${stats?.totalQuizzes ?? 16}`,
      note: 'sur les seize épreuves',
    },
    {
      icon: FiTrendingUp,
      label: 'Moyenne générale',
      value: `${stats?.averageScore ?? 0} %`,
      note: 'toutes tentatives confondues',
    },
    {
      icon: FiAward,
      label: 'Meilleur score',
      value: `${stats?.bestScore ?? 0} %`,
      note: 'votre record personnel',
    },
    {
      icon: FiRefreshCw,
      label: 'Tentatives',
      value: `${stats?.totalAttempts ?? 0}`,
      note: 'depuis votre inscription',
    },
  ];

  return (
    <div className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <p className="eyebrow">Tableau de bord</p>
            <h1>Bonjour, {firstName(user.name)}.</h1>
            <p className="page-subtitle">
              Voici votre progression sur les huit chapitres du cours.
            </p>
          </div>
          <Link to="/mes-notes" className="btn btn-secondary">
            <FiBarChart2 aria-hidden="true" />
            Mes notes
          </Link>
        </div>

        <div className="stat-grid">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <article className="stat-card" key={card.label}>
                <div className="stat-card-top">
                  <span className="stat-icon">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <span className="stat-label">{card.label}</span>
                </div>
                <strong className="stat-value">{card.value}</strong>
                <span className="stat-note">{card.note}</span>
              </article>
            );
          })}
        </div>

        <section className="dashboard-section" id="chapitres">
          <div className="section-head section-head-compact">
            <div>
              <p className="eyebrow">Programme</p>
              <h2>Vos chapitres</h2>
            </div>
            <span className="section-meta">{chapters.length} chapitres</span>
          </div>

          <div className="chapter-grid">
            {chapters.map((chapter) => {
              const completion = chapter.quizCount
                ? (chapter.completedQuizzes / chapter.quizCount) * 100
                : 0;

              return (
                <Link
                  to={`/chapitres/${chapter.slug}`}
                  className="chapter-card"
                  key={chapter.slug}
                >
                  <div className="chapter-card-top">
                    <span className="chapter-tag">Chapitre {chapter.number}</span>
                    {chapter.bestScore !== null ? (
                      <span className={`score-pill ${scoreTone(chapter.bestScore)}`}>
                        {chapter.bestScore} %
                      </span>
                    ) : (
                      <span className="status-idle">Non commencé</span>
                    )}
                  </div>

                  <h3>{chapter.title}</h3>
                  <p>{chapter.description}</p>

                  <div className="chapter-progress">
                    <div className="progress-meta">
                      <span>
                        {chapter.completedQuizzes} / {chapter.quizCount} épreuves
                      </span>
                      <span>{chapter.questionCount} questions</span>
                    </div>
                    <div className="progress">
                      <span
                        className={`progress-fill ${scoreTone(chapter.bestScore)}`}
                        style={{ width: `${completion}%` }}
                      />
                    </div>
                  </div>

                  <div className="chapter-card-foot">
                    <span>Ouvrir le chapitre</span>
                    <FiArrowRight aria-hidden="true" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="dashboard-section">
          <div className="panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Historique</p>
                <h2>Dernières tentatives</h2>
              </div>
              <Link to="/mes-notes" className="text-link">
                Tout voir
                <FiArrowRight aria-hidden="true" />
              </Link>
            </div>

            {recent.length === 0 ? (
              <div className="empty-state">
                <FiBookOpen size={34} aria-hidden="true" />
                <h3>Aucune épreuve pour le moment</h3>
                <p>Choisissez un chapitre ci-dessus pour commencer votre première épreuve.</p>
                <a href="#chapitres" className="btn btn-primary">
                  Choisir un chapitre
                </a>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Épreuve</th>
                      <th>Chapitre</th>
                      <th>Date</th>
                      <th>Score</th>
                      <th aria-label="Actions" />
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map((attempt) => (
                      <tr key={attempt.id}>
                        <td>
                          <span className="table-primary">
                            {attempt.quiz?.code || 'Épreuve'}
                          </span>
                          <span className="table-secondary">{attempt.quiz?.title}</span>
                        </td>
                        <td>
                          <span className="table-primary">
                            {attempt.chapter ? `Chapitre ${attempt.chapter.number}` : 'Chapitre'}
                          </span>
                          <span className="table-secondary">{attempt.chapter?.title}</span>
                        </td>
                        <td>{formatDate(attempt.createdAt)}</td>
                        <td>
                          <span className={`score-text ${scoreTone(attempt.percentage)}`}>
                            {attempt.percentage} %
                          </span>
                          <span className="table-secondary">
                            {attempt.score} / {attempt.total}
                          </span>
                        </td>
                        <td className="table-action">
                          <Link
                            to={`/resultats/${attempt.id}`}
                            className="icon-link"
                            aria-label={`Voir le résultat de l'épreuve ${attempt.quiz?.code || ''}`}
                          >
                            <FiArrowRight aria-hidden="true" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
