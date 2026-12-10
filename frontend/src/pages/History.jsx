import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiArrowRight,
  FiAward,
  FiBarChart2,
  FiCheckSquare,
  FiFilter,
  FiRefreshCw,
  FiTrendingUp,
} from 'react-icons/fi';
import api from '../api';
import PageLoader from '../components/PageLoader';
import ErrorState from '../components/ErrorState';
import { formatDate, scoreTone } from '../utils/format';

export default function History() {
  const [attempts, setAttempts] = useState([]);
  const [stats, setStats] = useState(null);
  const [chapterFilter, setChapterFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [attemptsResponse, statsResponse] = await Promise.all([
        api.get('/api/attempts?limit=200'),
        api.get('/api/attempts/stats'),
      ]);
      setAttempts(attemptsResponse.data.attempts || []);
      setStats(statsResponse.data.stats || null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Impossible de charger vos notes. Vérifiez votre connexion puis réessayez.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const chapterOptions = useMemo(() => {
    const map = new Map();
    attempts.forEach((attempt) => {
      if (attempt.chapter) {
        map.set(attempt.chapter.slug, attempt.chapter);
      }
    });
    return [...map.values()].sort((a, b) => a.number.localeCompare(b.number));
  }, [attempts]);

  const bestByQuiz = useMemo(() => {
    const map = new Map();
    attempts.forEach((attempt) => {
      if (!attempt.quiz) return;
      const current = map.get(attempt.quiz.id) ?? -1;
      if (attempt.percentage > current) {
        map.set(attempt.quiz.id, attempt.percentage);
      }
    });
    return map;
  }, [attempts]);

  const filteredAttempts = useMemo(() => {
    if (chapterFilter === 'all') return attempts;
    return attempts.filter((attempt) => attempt.chapter?.slug === chapterFilter);
  }, [attempts, chapterFilter]);

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <PageLoader label="Chargement de vos notes" />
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
    },
    {
      icon: FiTrendingUp,
      label: 'Moyenne générale',
      value: `${stats?.averageScore ?? 0} %`,
    },
    {
      icon: FiAward,
      label: 'Meilleur score',
      value: `${stats?.bestScore ?? 0} %`,
    },
    {
      icon: FiRefreshCw,
      label: 'Tentatives',
      value: `${stats?.totalAttempts ?? 0}`,
    },
  ];

  return (
    <div className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <p className="eyebrow">Mon espace</p>
            <h1>Mes notes</h1>
            <p className="page-subtitle">
              Historique de vos tentatives et meilleurs scores par épreuve.
            </p>
          </div>
          <Link to="/tableau-de-bord" className="btn btn-secondary">
            <FiBarChart2 aria-hidden="true" />
            Tableau de bord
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
              </article>
            );
          })}
        </div>

        <section className="dashboard-section">
          <div className="panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Historique</p>
                <h2>Toutes vos tentatives</h2>
              </div>
              <span className="section-meta">
                {filteredAttempts.length} résultat{filteredAttempts.length > 1 ? 's' : ''}
              </span>
            </div>

            {attempts.length === 0 ? (
              <div className="empty-state">
                <FiBarChart2 size={34} aria-hidden="true" />
                <h3>Aucune note disponible</h3>
                <p>Passez une première épreuve pour voir apparaître vos résultats ici.</p>
                <Link to="/tableau-de-bord" className="btn btn-primary">
                  Choisir un chapitre
                </Link>
              </div>
            ) : (
              <>
                <div className="history-toolbar">
                  <label className="select-wrap">
                    <FiFilter aria-hidden="true" />
                    <span className="sr-only">Filtrer par chapitre</span>
                    <select
                      value={chapterFilter}
                      onChange={(event) => setChapterFilter(event.target.value)}
                    >
                      <option value="all">Tous les chapitres</option>
                      {chapterOptions.map((chapter) => (
                        <option key={chapter.slug} value={chapter.slug}>
                          Chapitre {chapter.number}, {chapter.title}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {filteredAttempts.length === 0 ? (
                  <div className="empty-state">
                    <FiFilter size={30} aria-hidden="true" />
                    <h3>Aucune tentative pour ce chapitre</h3>
                    <p>Choisissez un autre chapitre ou commencez une épreuve.</p>
                  </div>
                ) : (
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Chapitre</th>
                          <th>Épreuve</th>
                          <th>Score</th>
                          <th>Taux</th>
                          <th aria-label="Actions" />
                        </tr>
                      </thead>
                      <tbody>
                        {filteredAttempts.map((attempt) => {
                          const isRecord =
                            attempt.quiz && bestByQuiz.get(attempt.quiz.id) === attempt.percentage;

                          return (
                            <tr key={attempt.id}>
                              <td>{formatDate(attempt.createdAt)}</td>
                              <td>
                                <span className="table-primary">
                                  {attempt.chapter
                                    ? `Chapitre ${attempt.chapter.number}`
                                    : 'Chapitre'}
                                </span>
                                <span className="table-secondary">
                                  {attempt.chapter?.title}
                                </span>
                              </td>
                              <td>
                                <span className="table-primary">
                                  {attempt.quiz?.code || 'Épreuve'}
                                  {isRecord ? <span className="record-badge">Record</span> : null}
                                </span>
                                <span className="table-secondary">{attempt.quiz?.title}</span>
                              </td>
                              <td>
                                {attempt.score} / {attempt.total}
                              </td>
                              <td>
                                <span className={`score-text ${scoreTone(attempt.percentage)}`}>
                                  {attempt.percentage} %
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
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
