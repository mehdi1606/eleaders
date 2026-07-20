import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { conferenceService } from '../../../services/api';
import { Conference } from '../../../services/api/types';
import { all_routes } from '../../router/all_routes';
import ConferenceStatusBadge from './ConferenceStatusBadge';
import { formatDateTime, formatDuration, countdownParts, CONF_COLORS } from './conferenceUtils';

/* ── Live Now ───────────────────────────────────────────────────────────── */
export const LiveNowWidget: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [items, setItems] = useState<Conference[] | null>(null);

  useEffect(() => { conferenceService.getLiveConferences().then(setItems).catch(() => setItems([])); }, []);
  if (items && items.length === 0) return null; // hide when nothing is live

  return (
    <div className="lx-card" style={{ border: '1px solid rgba(226,55,68,0.28)' }}>
      <div className="lx-card-body">
        <div className="d-flex align-items-center gap-2 mb-3">
          <span style={{ width: 9, height: 9, borderRadius: '50%', background: CONF_COLORS.live, animation: 'confLivePulse 1.4s ease-out infinite' }} />
          <h6 style={{ margin: 0, fontWeight: 700, color: 'var(--lx-text)' }}>{t('conferences.widget.liveNow', 'En direct maintenant')}</h6>
        </div>

        {items === null ? (
          <WidgetSkeleton rows={1} />
        ) : items.map((c) => (
          <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderTop: '1px solid var(--lx-border)' }}>
            <div style={{ width: 46, height: 46, borderRadius: 10, overflow: 'hidden', flexShrink: 0, background: '#0C1A0E' }}>
              {c.thumbnailUrl && <img src={c.thumbnailUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--lx-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.title}</div>
              <div style={{ fontSize: 12, color: 'var(--lx-text-muted)' }}>{c.instructorName}{!!c.participantsCount && ` · ${c.participantsCount} 👤`}</div>
            </div>
            <button className="lx-btn lx-btn-sm" style={{ background: CONF_COLORS.live, color: '#fff', border: 'none', flexShrink: 0 }}
              onClick={() => navigate(all_routes.conferenceRoom.replace(':id', c.id))}>
              <i className="isax isax-video" style={{ marginRight: 5 }} />{t('conferences.join', 'Rejoindre')}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ── Next-conference countdown ──────────────────────────────────────────── */
export const NextConferenceCountdown: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [next, setNext] = useState<Conference | null | undefined>(undefined);
  const [parts, setParts] = useState({ d: 0, h: 0, m: 0, s: 0, done: false });

  useEffect(() => {
    conferenceService.getUpcomingConferences().then((list) => setNext(list[0] ?? null)).catch(() => setNext(null));
  }, []);

  useEffect(() => {
    if (!next) return;
    const tick = () => setParts(countdownParts(next.startDateTime));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [next]);

  if (next === undefined) return <div className="lx-card"><div className="lx-card-body"><WidgetSkeleton rows={1} /></div></div>;
  if (next === null) return null;

  const unit = (v: number, label: string) => (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--lx-text)', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{String(v).padStart(2, '0')}</div>
      <div style={{ fontSize: 10, color: 'var(--lx-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 4 }}>{label}</div>
    </div>
  );

  return (
    <div className="lx-card" style={{ background: 'linear-gradient(135deg, rgba(78,125,44,0.06), rgba(201,168,76,0.05))' }}>
      <div className="lx-card-body">
        <div className="d-flex align-items-center gap-2 mb-2">
          <i className="isax isax-timer-1" style={{ color: CONF_COLORS.gold }} />
          <h6 style={{ margin: 0, fontWeight: 700, color: 'var(--lx-text)' }}>{t('conferences.widget.nextConference', 'Prochaine conférence')}</h6>
        </div>
        <button onClick={() => navigate(all_routes.conferenceRoom.replace(':id', next.id))}
          style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', textAlign: 'left', color: 'var(--lx-primary)', fontWeight: 600, fontSize: 14 }}>
          {next.title}
        </button>
        <div style={{ display: 'flex', gap: 18, marginTop: 14, alignItems: 'flex-start' }}>
          {/* Countdown placeholder — recomputes client-side every second */}
          {parts.d > 0 && unit(parts.d, t('conferences.room.days', 'j'))}
          {unit(parts.h, t('conferences.room.hours', 'h'))}
          {unit(parts.m, t('conferences.room.minutes', 'min'))}
          {unit(parts.s, t('conferences.room.seconds', 'sec'))}
        </div>
      </div>
    </div>
  );
};

/* ── Upcoming list ──────────────────────────────────────────────────────── */
export const UpcomingConferencesWidget: React.FC<{ limit?: number }> = ({ limit = 3 }) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [items, setItems] = useState<Conference[] | null>(null);

  useEffect(() => { conferenceService.getUpcomingConferences().then(setItems).catch(() => setItems([])); }, []);

  return (
    <div className="lx-card">
      <div className="lx-card-body">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h6 style={{ margin: 0, fontWeight: 700, color: 'var(--lx-text)' }}>
            <i className="isax isax-calendar-1" style={{ color: CONF_COLORS.green2, marginRight: 6 }} />
            {t('conferences.widget.upcoming', 'Conférences à venir')}
          </h6>
          <Link to={all_routes.conferences} style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--lx-primary)' }}>
            {t('common.viewAll', 'Voir tout')}
          </Link>
        </div>

        {items === null ? (
          <WidgetSkeleton rows={limit} />
        ) : items.length === 0 ? (
          <p style={{ color: 'var(--lx-text-muted)', fontSize: 13, margin: 0, padding: '8px 0' }}>
            {t('conferences.widget.noUpcoming', 'Aucune conférence programmée.')}
          </p>
        ) : items.slice(0, limit).map((c) => (
          <div key={c.id} onClick={() => navigate(all_routes.conferenceRoom.replace(':id', c.id))}
            style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderTop: '1px solid var(--lx-border)', cursor: 'pointer' }}>
            <div style={{ width: 42, height: 42, borderRadius: 10, flexShrink: 0, background: 'rgba(78,125,44,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: CONF_COLORS.green }}>
              <i className="isax isax-video" style={{ fontSize: 18 }} />
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--lx-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.title}</div>
              <div style={{ fontSize: 12, color: 'var(--lx-text-muted)' }}>{formatDateTime(c.startDateTime, i18n.language === 'ar' ? 'ar-MA' : 'fr-FR')} · {formatDuration(c.durationMinutes)}</div>
            </div>
            <ConferenceStatusBadge status={c.status} size="sm" />
          </div>
        ))}
      </div>
    </div>
  );
};

/* ── Combined dashboard section (drop-in for any dashboard) ──────────────── */
export const ConferenceDashboardSection: React.FC = () => (
  <div className="row g-3 mb-3">
    <div className="col-lg-4"><NextConferenceCountdown /></div>
    <div className="col-lg-4"><LiveNowWidget /></div>
    <div className="col-lg-4"><UpcomingConferencesWidget limit={3} /></div>
  </div>
);

const WidgetSkeleton: React.FC<{ rows: number }> = ({ rows }) => (
  <>
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} style={{ height: 44, borderRadius: 10, background: 'linear-gradient(90deg, rgba(0,0,0,0.04), rgba(0,0,0,0.07), rgba(0,0,0,0.04))', backgroundSize: '200% 100%', animation: 'confShimmer 1.3s ease-in-out infinite', marginBottom: 8 }} />
    ))}
    <style>{`@keyframes confShimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }`}</style>
  </>
);
