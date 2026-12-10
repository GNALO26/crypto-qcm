import { Link } from 'react-router-dom';
import { FiArrowLeft, FiCompass } from 'react-icons/fi';

export default function NotFound() {
  return (
    <div className="page">
      <div className="container">
        <div className="empty-state notfound">
          <FiCompass size={44} aria-hidden="true" />
          <p className="eyebrow">Erreur 404</p>
          <h1>Page introuvable</h1>
          <p>La page demandée n'existe pas ou a été déplacée.</p>
          <Link to="/" className="btn btn-primary">
            <FiArrowLeft aria-hidden="true" />
            Retour à l'accueil
          </Link>
        </div>
      </div>
    </div>
  );
}
