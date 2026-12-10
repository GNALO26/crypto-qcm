import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  FiAlertCircle,
  FiArrowLeft,
  FiCheckCircle,
  FiClock,
  FiInfo,
  FiMinusCircle,
  FiRefreshCw,
  FiXCircle,
} from 'react-icons/fi';
import api from '../api';
import PageLoader from '../components/PageLoader';
import ErrorState from '../components/ErrorState';
import ScoreRing from '../components/ScoreRing';
import {
  OPTION_LETTERS,
  formatDuration,
  scoreLabel,
  scoreTone,
} from '../utils/format';

function normalizeResult(payload) {
  if (!payload) return null;

  if (payload.attempt) {
    return {
      id: payload.attempt.id,
      quiz: payload.attempt.quiz,
      chapter: payload.attempt.chapter,
      score: payload.attempt.score,
      total: payload.attempt.total,
      percentage: payload.attempt.percentage,
      durationSeconds: payload.attempt.durationSeconds,
      createdAt: payload.attempt.createdAt,
      results: Array.isArray(payload.results) ? payload.results : [],
    };
  }

  return {
    id: payload.attemptId,
    quiz: payload.quiz,
    chapter: payload.quiz?.chapter || null,
    score: payload.score,
    total: payload.total,
    percentage: payload.percentage,
    durationSeconds: payload.durationSeconds ?? null,
    createdAt: payload.createdAt || null,
    results: Array.isArray(payload.results) ? payload.results : [],
  };
}

function feedbackFor(percentage) {
  if (percentage >= 80) {
    return "Très bonne maîtrise de ce chapitre. Vous pouvez passer à l'épreuve suivante ou consolider un autre chapitre.";
  }
  if (percentage >= 60) {
    return 'Les bases sont solides. Relisez les justifications des questions manquées pour viser la mention supérieure.';
  }
  if (percentage >= 50) {
    return "Le résultat est passable. Reprenez les notions signalées dans la correction avant de refaire l'épreuve.";
  }
  return 'Ce chapitre mérite une nouvelle lecture. Les justifications ci-dessous indiquent les points à consolider.';
}

function ReviewCard({ result }) {
  const isUnanswered = result.selectedIndex === null || result.selectedIndex === undefined;
  const status = result.isCorrect ? 'correct' : isUnanswered ? 'unanswered' : 'wrong';
  const StatusIcon =
    status === 'correct' ? FiCheckCircle : status === 'unanswered' ? FiMinusCircle : FiXCircle;
  const statusLabel =
    status === 'correct' ? 'Correcte' : status === 'unanswered' ? 'Sans réponse' : 'À revoir';

  return (
    <article className={`review-card is-${status}`}>
      <div className="review-head">
        <span className="review-number">Question {result.index + 1}</span>
        <span className={`review-status is-${status}`}>
          <StatusIcon aria-hidden="true" />
          {statusLabel}
        </span>
      </div>

      <h3>{result.prompt}</h3>

      <ul className="review-options">
        {result.options.map((option, index) => {
          const isCorrectOption = index === result.correctIndex;
          const isSelected = index === result.selectedIndex;
          return (
            <li
              key={index}
              className={`${isCorrectOption ? 'is-correct' : ''} ${
                isSelected && !isCorrectOption ? 'is-selected-wrong' : ''
              }`}
            >
              <span className="option-letter">{OPTION_LETTERS[index]}</span>
              <span className="review-option-text">{option}</span>
              {isCorrectOption ? <span className="option-tag">Bonne réponse</span> : null}
              {isSelected && !isCorrectOption ? (
                <span className="option-tag is-wrong">Votre choix</span>
              ) : null}
            </li>
          );
        })}
      </ul>

      <div className="explanation">
        <FiInfo aria-hidden="true" />
        <div>
          <strong>Justification</strong>
          <p>{result.explanation}</p>
        </div>
      </div>
    </article>
  );
}

export default function Result() {
  const { id } = useParams();
  const location = useLocation();
  const initialResult = location.state?.result || null;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (initialResult) {
        setData(normalizeResult(initialResult));
        return;
      }
      const { data: payload } = await api.get(`/api/attempts/${id}`);
      setData(normalizeResult(payload));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Impossible de charger ce résultat. Vérifiez votre connexion puis réessayez.'
      );
    } finally {
      setLoading(false);
    }
  }, [id, initialResult]);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => {
    const results = data?.results || [];
    const correct = results.filter((result) => result.isCorrect).length;
    const unanswered = results.filter(
      (result) => result.selectedIndex === null || result.selectedIndex === undefined
    ).length;
    const wrong = results.filter(
      (result) =>
        !result.isCorrect &&
        result.selectedIndex !== null &&
        result.selectedIndex !== undefined
    ).length;
    return { correct, wrong, unanswered };
  }, [data]);

  const filteredResults = useMemo(() => {
    const results = data?.results || [];
    if (filter === 'correct') return results.filter((result) => result.isCorrect);
    if (filter === 'wrong') return results.filter((result) => !result.isCorrect);
    return results;
  }, [data, filter]);

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <PageLoader label="Chargement de la correction" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="page">
        <div className="container">
          <ErrorState message={error || 'Résultat introuvable.'} onRetry={load} />
        </div>
      </div>
    );
  }

  const percentage = Number(data.percentage) || 0;

  return (
    <div className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <p className="eyebrow">Résultat</p>
            <h1>Votre copie est corrigée.</h1>
            <p className="page-subtitle">
              {data.quiz?.code}, {data.quiz?.title}
              {data.chapter ? `, chapitre ${data.chapter.number}` : ''}
            </p>
          </div>
          <Link to="/mes-notes" className="btn btn-secondary">
            <FiArrowLeft aria-hidden="true" />
            Mes notes
          </Link>
        </div>

        <section className={`result-hero tone-${scoreTone(percentage)}`}>
          <ScoreRing value={percentage} label={scoreLabel(percentage)} />

          <div className="result-summary">
            <p className="result-kicker">
              {data.chapter ? `Chapitre ${data.chapter.number}` : 'Épreuve'} / {data.quiz?.code}
            </p>
            <h2>
              {counts.correct} bonnes réponses sur {data.total}
            </h2>
            <p>{feedbackFor(percentage)}</p>

            <div className="result-stats">
              <div className="result-stat is-good">
                <FiCheckCircle aria-hidden="true" />
                <div>
                  <strong>{counts.correct}</strong>
                  <span>Correctes</span>
                </div>
              </div>
              <div className="result-stat is-low">
                <FiXCircle aria-hidden="true" />
                <div>
                  <strong>{counts.wrong}</strong>
                  <span>Incorrectes</span>
                </div>
              </div>
              <div className="result-stat is-neutral">
                <FiMinusCircle aria-hidden="true" />
                <div>
                  <strong>{counts.unanswered}</strong>
                  <span>Sans réponse</span>
                </div>
              </div>
              <div className="result-stat is-neutral">
                <FiClock aria-hidden="true" />
                <div>
                  <strong>{formatDuration(data.durationSeconds)}</strong>
                  <span>Durée</span>
                </div>
              </div>
            </div>

            <div className="result-actions">
              <Link to={`/epreuves/${data.quiz.id}`} className="btn btn-primary">
                <FiRefreshCw aria-hidden="true" />
                Refaire l'épreuve
              </Link>
              {data.chapter ? (
                <Link to={`/chapitres/${data.chapter.slug}`} className="btn btn-secondary">
                  Retour au chapitre
                </Link>
              ) : (
                <Link to="/tableau-de-bord" className="btn btn-secondary">
                  Tableau de bord
                </Link>
              )}
              <Link to="/mes-notes" className="btn btn-ghost">
                Mes notes
              </Link>
            </div>
          </div>
        </section>

        <section className="correction-section">
          <div className="correction-head">
            <div>
              <p className="eyebrow">Correction</p>
              <h2>Justification de chaque réponse</h2>
            </div>

            <div className="filter-bar" role="group" aria-label="Filtrer les questions">
              <button
                type="button"
                className={filter === 'all' ? 'is-active' : ''}
                onClick={() => setFilter('all')}
              >
                Toutes ({data.results.length})
              </button>
              <button
                type="button"
                className={filter === 'correct' ? 'is-active' : ''}
                onClick={() => setFilter('correct')}
              >
                Correctes ({counts.correct})
              </button>
              <button
                type="button"
                className={filter === 'wrong' ? 'is-active' : ''}
                onClick={() => setFilter('wrong')}
              >
                À revoir ({counts.wrong + counts.unanswered})
              </button>
            </div>
          </div>

          {filteredResults.length === 0 ? (
            <div className="empty-state compact">
              <FiCheckCircle size={30} aria-hidden="true" />
              <h3>Aucune question dans cette catégorie</h3>
              <p>Utilisez le filtre Toutes pour revoir l'ensemble de la copie.</p>
            </div>
          ) : (
            <div className="review-list">
              {filteredResults.map((result) => (
                <ReviewCard key={result.index} result={result} />
              ))}
            </div>
          )}
        </section>

        <div className="note-panel">
          <FiAlertCircle aria-hidden="true" />
          <div>
            <strong>À retenir</strong>
            <p>
              Une réponse incorrecte n'efface pas la tentative. Votre meilleur score reste
              enregistré et vous pouvez reprendre l'épreuve autant de fois que nécessaire.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
