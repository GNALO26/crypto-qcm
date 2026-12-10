import { FiLoader } from 'react-icons/fi';

export default function PageLoader({ label = 'Chargement en cours' }) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <FiLoader size={26} className="spin" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
