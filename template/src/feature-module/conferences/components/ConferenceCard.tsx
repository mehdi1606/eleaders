import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Conference } from '../../../services/api/types';
import { all_routes } from '../../router/all_routes';
import ConferenceStatusBadge from './ConferenceStatusBadge';
import { formatDateTime, formatDuration, timeUntil, CONF_COLORS } from './conferenceUtils';

interface Props {
  conference: Conference;
  /** compact = smaller card used inside dashboard widgets */
  compact?: boolean;
}

/** Reusable conference card — student list + dashboard widgets. */
const ConferenceCard: React.FC<Props> = ({ conference: c, compact = false }) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const isLive = c.status === 'LIVE';
  const isFinished = c.status === 'FINISHED' || c.status === 'CANCELLED';
  const until = timeUntil(c.startDateTime);

  const goToRoom = () => navigate(all_routes.conferenceRoom.replace(':id', c.id));

  return (
    <div
      className="lx-card conf-card"
      style={{
        overflow: 'hidden', height: '100%',
        display: 'flex', flexDirection: 'column',
        border: isLive ? '1px solid rgba(226,55,68,0.35)' : undefined,
      }}
    >
      {/* Thumbnail */}
      <div style={{ position: 'relative', aspectRatio: compact ? '16 / 7' : '16 / 9', background: '#0C1A0E', overflow: 'hidden' }}>
        {c.thumbnailUrl ? (
          <img
            src={c.thumbnailUrl}
            alt={c.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: isFinished ? 0.6 : 1 }}
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        ) : (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: CONF_COLORS.green2 }}>
            <i className="isax isax-video" style={{ fontSize: 34 }} />
          </div>
        )}

        {/* Status badge overlay */}
        <div style={{ position: 'absolute', top: 10, left: 10 }}>
          <ConferenceStatusBadge status={c.status} />
        </div>

        {/* Live viewers */}
        {isLive && !!c.participantsCount && (
          <div style={{
            position: 'absolute', bottom: 10, right: 10,
            display: 'inline-flex', alignItems: 'center', gap: 5,
            padding: '3px 9px', borderRadius: 50,
            background: 'rgba(17,24,32,0.72)', color: '#fff',
            fontSize: 11, fontWeight: 600, backdropFilter: 'blur(6px)',
          }}>
            <i className="isax isax-eye" style={{ fontSize: 13 }} />
            {c.participantsCount}
          </div>
        )}
      </div>

      {/* Body */}
      <div style={{ padding: compact ? '12px 14px' : '16px 18px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        {/* Course tag */}
        {c.courseName && (
          <span style={{
            fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
            color: CONF_COLORS.green, marginBottom: 6,
          }}>
            <i className="isax isax-book-1" style={{ fontSize: 12, marginRight: 5 }} />{c.courseName}
          </span>
        )}

        {/* Title */}
        <h6 style={{
          margin: 0, fontWeight: 700, color: 'var(--lx-text)',
          fontSize: compact ? 14 : 15.5, lineHeight: 1.35,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {c.title}
        </h6>

        {/* Description */}
        {!compact && (
          <p style={{
            margin: '8px 0 0', fontSize: 13, color: 'var(--lx-text-muted)', lineHeight: 1.6,
            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
          }}>
            {c.description}
          </p>
        )}

        {/* Meta rows */}
        <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: 'var(--lx-text-muted)' }}>
            <i className="isax isax-user" style={{ fontSize: 14, color: CONF_COLORS.green2 }} />
            {c.instructorName}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: 'var(--lx-text-muted)' }}>
            <i className="isax isax-calendar-1" style={{ fontSize: 14, color: CONF_COLORS.green2 }} />
            {formatDateTime(c.startDateTime, i18n.language === 'ar' ? 'ar-MA' : 'fr-FR')}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: 'var(--lx-text-muted)' }}>
            <i className="isax isax-clock" style={{ fontSize: 14, color: CONF_COLORS.green2 }} />
            {formatDuration(c.durationMinutes)}
            {c.status === 'UPCOMING' && until.label && (
              <span style={{ color: CONF_COLORS.gold, fontWeight: 600 }}>
                · {t('conferences.startsIn', 'Débute dans')} {until.label}
              </span>
            )}
          </div>
        </div>

        {/* Action */}
        <div style={{ marginTop: 'auto', paddingTop: 14 }}>
          {isLive ? (
            <button
              onClick={goToRoom}
              className="conf-join-btn"
              style={{
                width: '100%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                padding: '11px 18px', borderRadius: 10, border: 'none', cursor: 'pointer',
                background: `linear-gradient(135deg, ${CONF_COLORS.live} 0%, ${CONF_COLORS.liveDark} 100%)`,
                color: '#fff', fontWeight: 700, fontSize: 13.5,
                boxShadow: '0 4px 16px rgba(226,55,68,0.35)',
              }}
            >
              <i className="isax isax-video" style={{ fontSize: 16 }} />
              {t('conferences.join', 'Rejoindre la conférence')}
            </button>
          ) : c.status === 'UPCOMING' ? (
            <button
              onClick={goToRoom}
              className="lx-btn lx-btn-outline"
              style={{ width: '100%', justifyContent: 'center' }}
            >
              <i className="isax isax-eye" style={{ marginRight: 6 }} />
              {t('conferences.viewDetails', 'Voir les détails')}
            </button>
          ) : (
            <button
              onClick={goToRoom}
              className="lx-btn lx-btn-outline"
              style={{ width: '100%', justifyContent: 'center', opacity: 0.85 }}
            >
              <i className="isax isax-tick-circle" style={{ marginRight: 6 }} />
              {t('conferences.finishedCta', 'Voir le résumé')}
            </button>
          )}
        </div>
      </div>

      <style>{`
        .conf-card { transition: transform .2s ease, box-shadow .2s ease; }
        .conf-card:hover { transform: translateY(-3px); }
        .conf-join-btn { transition: opacity .2s ease, transform .2s ease; }
        .conf-join-btn:hover { opacity: .92; transform: translateY(-1px); }
      `}</style>
    </div>
  );
};

export default ConferenceCard;
