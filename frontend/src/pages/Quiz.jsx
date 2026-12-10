import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  FiAlertCircle,
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
  FiCheckCircle,
  FiClock,
} from 'react-icons/fi';
import api from '../api';
import PageLoader from '../components/PageLoader';
import ErrorState from '../components/ErrorState';
import { useAuth } from '../context/AuthContext';
import { OPTION_LETTERS, formatClock } from '../utils/format';

export default function Quiz() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const storageKey = `cryptoqcm_draft_${user?.id || 'anonyme'}_${id}`;

  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const startedAtRef = useRef(Date.now());

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/api/quizzes/${id}`);
      const quizData = data.quiz;
      const total = quizData.questions.length;

      let draft = null;
      try {
        draft = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
      } catch {
        draft = null;
      }

      const restoredAnswers = Array(total).fill(null);
      if (Array.isArray(draft?.answers) && draft.answers.length === total) {
        draft.answers.forEach((value, index) => {
          if (
            Number.isInteger(value) &&
            value >= 0 &&
            value < quizData.questions[index].options.length
          ) {
            restoredAnswers[index] = value;
          }
        });
      }

      const restoredIndex =
        Number.isInteger(draft?.current) && draft.current >= 0 && draft.current < total
          ? draft.current
          : 0;

      const candidateStart = typeof draft?.startedAt === 'number' ? draft.startedAt : null;
      const age = candidateStart ? Date.now() - candidateStart : Number.POSITIVE_INFINITY;
      startedAtRef.current =
        candidateStart && age >= 0 && age < 3 * 60 * 60 * 1000 ? candidateStart : Date.now();

      setQuiz(quizData);
      setAnswers(restoredAnswers);
      setCurrent(restoredIndex);
      setElapsed(Math.max(0, Math.floor((Date.now() - startedAtRef.current) / 1000)));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Impossible de charger cette épreuve. Vérifiez votre connexion puis réessayez."
      );
    } finally {
      setLoading(false);
    }
  }, [id, storageKey]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!quiz) return undefined;
    const timer = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAtRef.current) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [quiz]);

  useEffect(() => {
    if (!quiz || answers.length === 0) return;
    try {
      sessionStorage.setItem(
        storageKey,
        JSON.stringify({ answers, current, startedAt: startedAtRef.current })
      );
    } catch {
      // Le brouillon reste optionnel si le stockage du navigateur est indisponible.
    }
  }, [answers, current, quiz, storageKey]);

  useEffect(() => {
    if (!confirmOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !submitting) {
        setConfirmOpen(false);
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [confirmOpen, submitting]);

  function selectAnswer(index) {
    setAnswers((previous) => {
      const next = [...previous];
      next[current] = index;
      return next;
    });
  }

  async function submitQuiz() {
    if (!quiz || submitting) return;
    setSubmitting(true);
    setSubmitError('');

    try {
      const { data } = await api.post(`/api/quizzes/${quiz.id}/submit`, {
        answers,
        durationSeconds: elapsed,
      });
      sessionStorage.removeItem(storageKey);
      navigate(`/resultats/${data.attemptId}`, {
        replace: true,
        state: { result: data },
      });
    } catch (err) {
      setSubmitError(
        err.response?.data?.message ||
          "La validation a échoué. Vérifiez votre connexion puis réessayez."
      );
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <PageLoader label="Chargement de l'épreuve" />
        </div>
      </div>
    );
  }

  if (error || !quiz) {
    return (
      <div className="page">
        <div className="container">
          <ErrorState message={error || 'Épreuve introuvable.'} onRetry={load} />
        </div>
      </div>
    );
  }

  const total = quiz.questions.length;
  const question = quiz.questions[current];
  const answeredCount = answers.filter(
    (value) => value !== null && value !== undefined
  ).length;
  const unansweredCount = total - answeredCount;
  const progress = total ? (answeredCount / total) * 100 : 0;
  const isLast = current === total - 1;

  return (
    <div className="page quiz-page">
      <div className="container">
        <div className="quiz-topbar">
          <Link
            to={quiz.chapter ? `/chapitres/${quiz.chapter.slug}` : '/tableau-de-bord'}
            className="back-link"
          >
            <FiArrowLeft aria-hidden="true" />
            Quitter
          </Link>

          <div className="quiz-title">
            <span>{quiz.chapter ? `Chapitre ${quiz.chapter.number}` : 'Épreuve'}</span>
            <strong>{quiz.title}</strong>
          </div>

          <div className="quiz-timer" title="Temps écoulé">
            <FiClock aria-hidden="true" />
            {formatClock(elapsed)}
          </div>
        </div>

        <div className="quiz-progress">
          <div className="progress-meta">
            <span>
              Question {current + 1} sur {total}
            </span>
            <span>
              {answeredCount} réponse{answeredCount > 1 ? 's' : ''} enregistrée
              {answeredCount > 1 ? 's' : ''}
            </span>
          </div>
          <div className="progress">
            <span style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="quiz-layout">
          <div>
            <article className="question-card">
              <div className="question-head">
                <span className="question-number">Question {current + 1}</span>
                <span
                  className={`question-status ${
                    answers[current] !== null && answers[current] !== undefined
                      ? 'is-answered'
                      : ''
                  }`}
                >
                  {answers[current] !== null && answers[current] !== undefined ? (
                    <>
                      <FiCheckCircle aria-hidden="true" />
                      Réponse enregistrée
                    </>
                  ) : (
                    'Sans réponse'
                  )}
                </span>
              </div>

              <h1>{question.prompt}</h1>

              <div className="option-list" role="group" aria-label="Choix de réponse">
                {question.options.map((option, index) => {
                  const selected = answers[current] === index;
                  return (
                    <button
                      type="button"
                      key={`${current}-${index}`}
                      className={`option ${selected ? 'is-selected' : ''}`}
                      onClick={() => selectAnswer(index)}
                      aria-pressed={selected}
                    >
                      <span className="option-letter">{OPTION_LETTERS[index]}</span>
                      <span className="option-text">{option}</span>
                      {selected ? (
                        <FiCheckCircle className="option-check" aria-hidden="true" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </article>

            <div className="quiz-nav">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setCurrent((index) => Math.max(0, index - 1))}
                disabled={current === 0}
              >
                <FiArrowLeft aria-hidden="true" />
                Précédent
              </button>

              {isLast ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setConfirmOpen(true)}
                >
                  Terminer l'épreuve
                  <FiCheck aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setCurrent((index) => Math.min(total - 1, index + 1))}
                >
                  Question suivante
                  <FiArrowRight aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <aside className="quiz-panel">
            <h2>Navigation</h2>
            <div className="question-grid">
              {quiz.questions.map((item, index) => (
                <button
                  key={index}
                  type="button"
                  className={`${answers[index] !== null ? 'is-answered' : ''} ${
                    current === index ? 'is-current' : ''
                  }`}
                  onClick={() => setCurrent(index)}
                  aria-label={`Aller à la question ${index + 1}`}
                  aria-current={current === index ? 'step' : undefined}
                >
                  {index + 1}
                </button>
              ))}
            </div>

            <div className="legend">
              <span>
                <i className="legend-dot is-answered" />
                Répondue
              </span>
              <span>
                <i className="legend-dot" />
                Sans réponse
              </span>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={() => setConfirmOpen(true)}
            >
              Terminer l'épreuve
            </button>

            <p className="quiz-note">
              {unansweredCount > 0
                ? `${unansweredCount} question${unansweredCount > 1 ? 's' : ''} sans réponse pour le moment.`
                : 'Toutes les questions ont une réponse.'}
            </p>
          </aside>
        </div>
      </div>

      {confirmOpen ? (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !submitting) {
              setConfirmOpen(false);
            }
          }}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby="confirm-text"
          >
            <span className={`modal-icon ${unansweredCount > 0 ? 'is-warning' : ''}`}>
              {unansweredCount > 0 ? (
                <FiAlertCircle aria-hidden="true" />
              ) : (
                <FiCheckCircle aria-hidden="true" />
              )}
            </span>
            <h2 id="confirm-title">Terminer l'épreuve ?</h2>
            <p id="confirm-text">
              {unansweredCount > 0
                ? `Il reste ${unansweredCount} question${
                    unansweredCount > 1 ? 's' : ''
                  } sans réponse. Les réponses vides seront comptées comme incorrectes.`
                : 'Toutes les questions ont une réponse. La correction sera affichée immédiatement.'}
            </p>

            {submitError ? (
              <div className="alert alert-error" role="alert">
                <FiAlertCircle aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            ) : null}

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setConfirmOpen(false)}
                disabled={submitting}
              >
                Continuer l'épreuve
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={submitQuiz}
                disabled={submitting}
                autoFocus
              >
                {submitting ? 'Validation en cours...' : 'Confirmer et terminer'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
