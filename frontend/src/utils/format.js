const DATE_FORMATTER = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

export function formatDate(value) {
  if (!value) return 'Date inconnue';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date inconnue';
  return DATE_FORMATTER.format(date);
}

export function formatDateTime(value) {
  if (!value) return 'Date inconnue';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date inconnue';
  return DATE_TIME_FORMATTER.format(date);
}

export function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return 'Non mesurée';
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;
  if (minutes === 0) return `${remaining} s`;
  return `${minutes} min ${String(remaining).padStart(2, '0')} s`;
}

export function formatClock(seconds) {
  const safe = Math.max(0, Number(seconds) || 0);
  const minutes = Math.floor(safe / 60);
  const remaining = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`;
}

export function scoreTone(percentage) {
  if (percentage === null || percentage === undefined) return 'none';
  if (percentage >= 70) return 'good';
  if (percentage >= 50) return 'mid';
  return 'low';
}

export function scoreLabel(percentage) {
  if (percentage === null || percentage === undefined) return 'Non évalué';
  if (percentage >= 80) return 'Excellent';
  if (percentage >= 60) return 'Bien';
  if (percentage >= 50) return 'Passable';
  return 'À consolider';
}

export function initials(name) {
  if (!name) return 'ET';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ET';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function firstName(name) {
  if (!name) return 'Étudiant';
  return name.trim().split(/\s+/)[0];
}

export const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
