// Shared helpers for the Live Conferences module.
import { ConferenceStatus } from '../../../services/api/types';

export const CONF_COLORS = {
  green: '#4E7D2C',
  green2: '#7CB342',
  gold: '#C9A84C',
  live: '#E23744',      // red LIVE accent
  liveDark: '#B71C2B',
  ink: '#111820',
  muted: '#6C727F',
};

/** Visual tokens per status — colour + label i18n key + icon */
export const statusMeta: Record<ConferenceStatus, { color: string; bg: string; icon: string; i18nKey: string; fallback: string }> = {
  LIVE:      { color: '#E23744', bg: 'rgba(226,55,68,0.10)',  icon: 'isax isax-radar-2',    i18nKey: 'conferences.status.live',      fallback: 'En direct' },
  UPCOMING:  { color: '#4E7D2C', bg: 'rgba(78,125,44,0.10)',  icon: 'isax isax-calendar-1', i18nKey: 'conferences.status.upcoming',  fallback: 'À venir' },
  FINISHED:  { color: '#6C727F', bg: 'rgba(108,114,127,0.10)',icon: 'isax isax-tick-circle',i18nKey: 'conferences.status.finished',  fallback: 'Terminée' },
  CANCELLED: { color: '#B71C2B', bg: 'rgba(183,28,43,0.08)',  icon: 'isax isax-close-circle',i18nKey: 'conferences.status.cancelled', fallback: 'Annulée' },
};

/** Format an ISO date-time to a localised, readable date + time */
export const formatDateTime = (iso: string, locale = 'fr-FR'): string => {
  const d = new Date(iso);
  return d.toLocaleDateString(locale, { day: '2-digit', month: 'short', year: 'numeric' })
    + ' · '
    + d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
};

/** Format a duration in minutes to "1h30" / "45 min" */
export const formatDuration = (minutes: number): string => {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h${m.toString().padStart(2, '0')}`;
};

/** Difference to start in a compact human form (e.g. "dans 2h", "démarré") */
export const timeUntil = (iso: string): { ms: number; label: string } => {
  const ms = +new Date(iso) - Date.now();
  if (ms <= 0) return { ms, label: '' };
  const mins = Math.floor(ms / 60000);
  if (mins < 60) return { ms, label: `${mins} min` };
  const hours = Math.floor(mins / 60);
  if (hours < 24) return { ms, label: `${hours}h${(mins % 60).toString().padStart(2, '0')}` };
  const days = Math.floor(hours / 24);
  return { ms, label: `${days} j` };
};

/** Countdown parts for the "Next conference" widget */
export const countdownParts = (iso: string): { d: number; h: number; m: number; s: number; done: boolean } => {
  const ms = +new Date(iso) - Date.now();
  if (ms <= 0) return { d: 0, h: 0, m: 0, s: 0, done: true };
  const s = Math.floor(ms / 1000);
  return {
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
    done: false,
  };
};
