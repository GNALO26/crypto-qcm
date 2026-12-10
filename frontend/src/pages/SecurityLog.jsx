import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FiActivity,
  FiAlertTriangle,
  FiCheckCircle,
  FiClipboard,
  FiKey,
  FiLock,
  FiRefreshCw,
  FiShield,
  FiTrash2,
  FiXCircle,
} from 'react-icons/fi';
import api from '../api';
import { formatDateTime } from '../utils/format';

const KEY_STORAGE = 'cryptoqcm_admin_key';

const FILTERS = [
  { id: 'all', label: 'Tous' },
  { id: 'auth', label: 'Authentification' },
  { id: 'rate', label: 'Blocages' },
  { id: 'quiz', label: 'Épreuves' },
  { id: 'http', label: 'Requêtes' },
  { id: 'error', label: 'Erreurs' },
];

const TYPE_LABELS = {
  'auth.register.success': 'Inscription réussie',
  'auth.register.failure': 'Inscription refusée',
  'auth.login.success': 'Connexion réussie',
  'auth.login.failure': 'Connexion refusée',
  'auth.login.error': 'Erreur de connexion',
  'auth.rate_limit': 'Blocage',
  'quiz.submit': 'Épreuve soumise',
  'http.request': 'Requête',
  'http.rate_limit': 'Limite atteinte',
  'http.error': 'Erreur HTTP',
  'server.start': 'Démarrage',
  'server.seed': 'Contenu',
  'server.listen': 'Serveur',
  'server.error': 'Erreur serveur',
};

const REASON_LABELS = {
  validation: 'validation des champs',
  email_existe: 'email déjà utilisé',
  identifiants_invalides: 'identifiants invalides',
  champs_manquants: 'champs manquants',
};

function typeLabel(type) {
  return TYPE_LABELS[type] || type;
}

function typeClass(type) {
  if (type === 'auth.rate_limit' || type === 'http.rate_limit') return 'rate';
  if (type.startsWith('auth.')) return 'auth';
  if (type === 'quiz.submit') return 'quiz';
  if (type.startsWith('server.')) return 'server';
  if (type.includes('error')) return 'error';
  return 'http';
}

function statusClass(status) {
  if (!status) return 'neutral';
  if (status >= 500) return 'error';
  if (status >= 400) return 'warn';
  return 'ok';
}

function readStoredKey() {
  try {
    return sessionStorage.getItem(KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export default function SecurityLog() {
  const [key, setKey] = useState(readStoredKey);
  const [draftKey, setDraftKey] = useState('');
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [total, setTotal] = useState(0);
  const [generatedAt, setGeneratedAt] = useState(null);
  const [filter, setFilter] = useState('all');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const loadingRef = useRef(false);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Journal de sécurité | CryptoQCM';
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex';
    document.head.appendChild(meta);
    return () => {
      document.title = previousTitle;
      meta.remove();
    };
  }, []);

  const loadLogs = useCallback(async (activeKey, activeFilter) => {
    if (!activeKey || loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/api/admin/logs', {
        headers: { 'X-Admin-Key': activeKey },
        params: { limit: 250, filter: activeFilter },
      });
      setLogs(data.logs || []);
      setStats(data.stats || null);
      setTotal(data.total || 0);
      setGeneratedAt(data.generatedAt || null);
    } catch (err) {
      const status = err.response?.status;
      const message =
        err.response?.data?.message ||
        'Impossible de charger le journal. Vérifiez la connexion au service Render.';
      setError(message);
      if (status === 403 || status === 503) {
        setAutoRefresh(false);
      }
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (key) loadLogs(key, filter);
  }, [key, filter, loadLogs]);

  useEffect(() => {
    if (!key || !autoRefresh) return undefined;
    const timer = window.setInterval(() => loadLogs(key, filter), 5000);
    return () => window.clearInterval(timer);
  }, [key, filter, autoRefresh, loadLogs]);

  function handleKeySubmit(event) {
    event.preventDefault();
    const value = draftKey.trim();
    if (!value) return;
    try {
      sessionStorage.setItem(KEY_STORAGE, value);
    } catch {
      // La clé reste utilisable pour la session courante.
    }
    setKey(value);
    setDraftKey('');
    setAutoRefresh(true);
  }

  function clearKey() {
    try {
      sessionStorage.removeItem(KEY_STORAGE);
    } catch {
      // Le stockage du navigateur peut être indisponible.
    }
    setKey('');
    setLogs([]);
    setStats(null);
    setTotal(0);
    setError('');
  }

  async function clearLogs() {
    if (!window.confirm('Vider tout le journal ? Cette action est irréversible.')) return;
    setLoading(true);
    setError('');
    try {
      await api.delete('/api/admin/logs', {
        headers: { 'X-Admin-Key': key },
      });
      setLogs([]);
      setStats(null);
      setTotal(0);
      setGeneratedAt(null);
      await loadLogs(key, filter);
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de vider le journal.');
    } finally {
      setLoading(false);
    }
  }

  async function copyLogs() {
    try {
      const payload = { total, stats, generatedAt, logs };
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('La copie automatique a échoué. Sélectionnez les lignes manuellement.');
    }
  }

  if (!key) {
    return (
      <div className="page">
        <div className="container">
          <div className="log-key-panel">
            <span className="log-key-icon">
              <FiLock size={24} aria-hidden="true" />
            </span>
            <p className="eyebrow">Accès protégé</p>
            <h1>Journal de sécurité</h1>
            <p>
              Cette page affiche les inscriptions, les connexions, les blocages et les soumissions
              d'épreuves. Les emails sont masqués. Les mots de passe et les jetons ne sont jamais
              enregistrés.
            </p>

            {error ? (
              <div className="alert alert-error" role="alert">
                <FiAlertTriangle aria-hidden="true" />
                <span>{error}</span>
              </div>
            ) : null}

            <form onSubmit={handleKeySubmit}>
              <label className="field">
                <span className="field-label">Clé du journal</span>
                <span className="field-control">
                  <FiKey className="field-icon" aria-hidden="true" />
                  <input
                    type="password"
                    value={draftKey}
                    onChange={(event) => setDraftKey(event.target.value)}
                    placeholder="Clé définie dans ADMIN_LOGS_KEY"
                    autoComplete="off"
                    required
                  />
                </span>
              </label>
              <button type="submit" className="btn btn-primary btn-block">
                Ouvrir le journal
              </button>
            </form>

            <p className="form-note">
              <FiShield aria-hidden="true" />
              La clé correspond à la variable ADMIN_LOGS_KEY du service Render. Elle n'est jamais
              enregistrée sur le serveur.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const statCards = [
    { icon: FiActivity, label: 'Événements', value: total },
    { icon: FiCheckCircle, label: 'Connexions réussies', value: stats?.loginSuccess ?? 0 },
    { icon: FiXCircle, label: 'Échecs de connexion', value: stats?.loginFailure ?? 0 },
    { icon: FiShield, label: 'Blocages 429', value: stats?.rateLimited ?? 0 },
    { icon: FiClipboard, label: 'Épreuves soumises', value: stats?.quizSubmits ?? 0 },
  ];

  return (
    <div className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <p className="eyebrow">Journal de sécurité</p>
            <h1>Traçabilité des événements</h1>
            <p className="page-subtitle">
              Preuves d'inscription, de connexion, de blocage et de soumission d'épreuve. Les
              données sensibles sont masquées ou absentes.
            </p>
          </div>

          <div className="log-head-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => loadLogs(key, filter)}
              disabled={loading}
            >
              <FiRefreshCw aria-hidden="true" className={loading ? 'spin' : undefined} />
              Actualiser
            </button>
            <button type="button" className="btn btn-ghost" onClick={copyLogs}>
              <FiClipboard aria-hidden="true" />
              {copied ? 'Copié' : 'Copier'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={clearKey}>
              Changer de clé
            </button>
            <button type="button" className="btn btn-ghost log-clear" onClick={clearLogs}>
              <FiTrash2 aria-hidden="true" />
              Vider
            </button>
          </div>
        </div>

        {error ? (
          <div className="alert alert-error" role="alert">
            <FiAlertTriangle aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}

        <div className="log-stat-grid">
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

        <div className="log-toolbar">
          <div className="filter-bar" role="group" aria-label="Filtrer le journal">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={filter === item.id ? 'is-active' : ''}
                onClick={() => setFilter(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="log-toolbar-right">
            {generatedAt ? (
              <span className="log-updated">Mise à jour : {formatDateTime(generatedAt)}</span>
            ) : null}
            <label className="log-toggle">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(event) => setAutoRefresh(event.target.checked)}
              />
              Actualisation automatique
            </label>
          </div>
        </div>

        <div className="panel log-panel">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Événements</p>
              <h2>{filter === 'all' ? 'Derniers événements' : 'Événements filtrés'}</h2>
            </div>
            <span className="section-meta">{logs.length} ligne(s)</span>
          </div>

          {logs.length === 0 && !loading ? (
            <div className="empty-state">
              <FiActivity size={30} aria-hidden="true" />
              <h3>Aucun événement pour ce filtre</h3>
              <p>Lancez une inscription, une connexion ou une épreuve pour voir les traces.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table log-table">
                <thead>
                  <tr>
                    <th>Heure</th>
                    <th>Type</th>
                    <th>Message</th>
                    <th>Utilisateur</th>
                    <th>IP</th>
                    <th>Statut</th>
                    <th>Durée</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id}>
                      <td className="log-time">{formatDateTime(log.createdAt)}</td>
                      <td>
                        <span className={`log-badge ${typeClass(log.type)}`}>
                          {typeLabel(log.type)}
                        </span>
                      </td>
                      <td>
                        <span className="log-message">{log.message}</span>
                        {log.metadata?.reason ? (
                          <span className="log-sub">
                            Raison : {REASON_LABELS[log.metadata.reason] || log.metadata.reason}
                          </span>
                        ) : null}
                        {log.metadata?.database ? (
                          <span className="log-sub">Base : {log.metadata.database}</span>
                        ) : null}
                        {log.metadata?.code ? (
                          <span className="log-sub">Épreuve : {log.metadata.code}</span>
                        ) : null}
                        {log.metadata?.quizzes ? (
                          <span className="log-sub">Épreuves : {log.metadata.quizzes}</span>
                        ) : null}
                      </td>
                      <td>
                        {log.emailMasked ? (
                          <span className="log-user">{log.emailMasked}</span>
                        ) : log.userId ? (
                          <span className="log-user">{log.userId.slice(0, 8)}...</span>
                        ) : (
                          <span className="log-muted">-</span>
                        )}
                      </td>
                      <td>
                        <span className="log-ip" title={log.userAgent || ''}>
                          {log.ip || '-'}
                        </span>
                      </td>
                      <td>
                        {log.status ? (
                          <span className={`log-status ${statusClass(log.status)}`}>
                            {log.status}
                          </span>
                        ) : (
                          <span className="log-muted">-</span>
                        )}
                      </td>
                      <td className="log-duration">
                        {log.durationMs !== null && log.durationMs !== undefined
                          ? `${log.durationMs} ms`
                          : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="note-panel">
          <FiLock aria-hidden="true" />
          <div>
            <strong>Journal de démonstration</strong>
            <p>
              Les journaux sont conservés trente jours. Cette page est protégée par une clé et
              n'est pas indexée. Ne partagez pas la clé en dehors de la démonstration.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
