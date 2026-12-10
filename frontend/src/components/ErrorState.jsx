import { FiAlertTriangle, FiRefreshCw } from 'react-icons/fi';

export default function ErrorState({
  title = 'Impossible de charger les données',
  message = 'Vérifiez votre connexion puis réessayez.',
  onRetry,
}) {
  return (
    <div className="empty-state error-state" role="alert">
      <FiAlertTriangle size={34} aria-hidden="true" />
      <h2>{title}</h2>
      <p>{message}</p>
      {onRetry ? (
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          <FiRefreshCw aria-hidden="true" />
          Réessayer
        </button>
      ) : null}
    </div>
  );
}
