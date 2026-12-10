import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  FiArrowLeft,
  FiArrowRight,
  FiClock,
  FiInfo,
  FiList,
  FiRefreshCw,
} from 'react-icons/fi';
import api from '../api';
import PageLoader from '../components/PageLoader';
import ErrorState from '../components/ErrorState';
import { scoreTone } from '../utils/format';

export default function Chapter() {
  const { slug } = useParams();
  const [chapter, setChapter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/api/chapters/${slug}`);
      setChapter(data.chapter);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Impossible de charger ce chapitre. Vérifiez votre connexion puis réessayez.'
      );
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <PageLoader label="Chargement du chapitre" />
        </div>
      </div>
    );
  }

  if (error || !chapter) {
    return (
      <div className="page">
        <div className="container">
          <ErrorState message={error || 'Chapitre introuvable.'} onRetry={load} />
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        <nav className="breadcrumb" aria-label="Fil d'Ariane">
          <Link to="/tableau-de-bord">
            <FiArrowLeft aria-hidden="true" />
            Tableau de bord
          </Link>
          <span aria-hidden="true">/</span>
          <span>Chapitre {chapter.number}</span>
        </nav>

        <div className="page-head chapter-header">
          <div>
            <p className="eyebrow">Chapitre {chapter.number}</p>
            <h1>{chapter.title}</h1>
            <p className="page-subtitle">{chapter.description}</p>
          </div>

          <div className="chapter-summary">
            <div>
              <strong>{chapter.quizCount}</strong>
              <span>épreuves</span>
            </div>
            <div>
              <strong>{chapter.questionCount}</strong>
              <span>questions</span>
            </div>
            <div>
              <strong>
                {chapter.bestScore !== null ? `${chapter.bestScore} %` : 'Non évalué'}
              </strong>
              <span>moyenne</span>
            </div>
          </div>
        </div>

        <div className="quiz-grid">
          {chapter.quizzes.map((quiz) => (
            <article className="quiz-card" key={quiz.id}>
              <div className="quiz-card-head">
                <span className="quiz-code">{quiz.code}</span>
                {quiz.bestScore !== null ? (
                  <span className={`score-pill ${scoreTone(quiz.bestScore)}`}>
                    {quiz.bestScore} %
                  </span>
                ) : (
                  <span className="status-idle">Non commencée</span>
                )}
              </div>

              <h2>{quiz.title}</h2>
              <p>
                Vingt questions à choix unique, avec une correction détaillée et une justification
                pour chaque réponse.
              </p>

              <div className="quiz-meta">
                <span>
                  <FiList aria-hidden="true" />
                  {quiz.questionCount} questions
                </span>
                <span>
                  <FiClock aria-hidden="true" />
                  Environ 15 min
                </span>
                <span>
                  <FiRefreshCw aria-hidden="true" />
                  {quiz.attemptCount} tentative{quiz.attemptCount > 1 ? 's' : ''}
                </span>
              </div>

              <div className="quiz-card-foot">
                <span className="best-score">
                  {quiz.bestScore !== null ? (
                    <>
                      Meilleur score : <strong>{quiz.bestScore} %</strong>
                    </>
                  ) : (
                    'Aucune tentative enregistrée'
                  )}
                </span>
                <Link to={`/epreuves/${quiz.id}`} className="btn btn-primary">
                  {quiz.bestScore !== null ? "Refaire l'épreuve" : "Commencer l'épreuve"}
                  <FiArrowRight aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div className="note-panel">
          <FiInfo aria-hidden="true" />
          <div>
            <strong>Comment se déroule une épreuve</strong>
            <p>
              Vingt questions à choix unique. Vous pouvez naviguer librement avant de valider. La
              correction et les justifications s'affichent immédiatement après.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
