import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { all_routes } from '../../router/all_routes';
import { CONF_COLORS } from './conferenceUtils';

export type ConferenceNotificationType = 'STARTING_SOON' | 'LIVE' | 'CANCELLED';

export interface ConferenceNotification {
  id: string;
  type: ConferenceNotificationType;
  conferenceId: string;
  conferenceTitle: string;
  /** e.g. "dans 10 min" for STARTING_SOON */
  timeLabel?: string;
  createdAt?: string;
  read?: boolean;
}

const meta: Record<ConferenceNotificationType, { icon: string; color: string; bg: string; titleKey: string; titleFb: string }> = {
  STARTING_SOON: { icon: 'isax isax-timer-1',    color: CONF_COLORS.gold,  bg: 'rgba(201,168,76,0.12)', titleKey: 'conferences.notif.startingSoon', titleFb: 'Conférence bientôt' },
  LIVE:          { icon: 'isax isax-radar-2',     color: CONF_COLORS.live,  bg: 'rgba(226,55,68,0.12)',  titleKey: 'conferences.notif.live',         titleFb: 'Conférence en direct' },
  CANCELLED:     { icon: 'isax isax-close-circle', color: '#6C727F',        bg: 'rgba(108,114,127,0.12)',titleKey: 'conferences.notif.cancelled',    titleFb: 'Conférence annulée' },
};

/**
 * Reusable notification row for the "Live Conferences" module.
 * Drop into the existing notifications list/dropdown.
 * TODO(backend): feed these from the notifications feed once the API emits
 * conference events (starting-soon / live / cancelled).
 */
export const ConferenceNotificationItem: React.FC<{ notification: ConferenceNotification; onClick?: () => void }> = ({ notification: n, onClick }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const m = meta[n.type];

  const message = () => {
    switch (n.type) {
      case 'STARTING_SOON': return t('conferences.notif.startingSoonMsg', '« {{title}} » démarre {{time}}.', { title: n.conferenceTitle, time: n.timeLabel ?? t('conferences.notif.soon', 'bientôt') });
      case 'LIVE':          return t('conferences.notif.liveMsg', '« {{title}} » est maintenant en direct.', { title: n.conferenceTitle });
      case 'CANCELLED':     return t('conferences.notif.cancelledMsg', '« {{title}} » a été annulée.', { title: n.conferenceTitle });
    }
  };

  const handle = () => {
    onClick?.();
    if (n.type !== 'CANCELLED') navigate(all_routes.conferenceRoom.replace(':id', n.conferenceId));
  };

  return (
    <button
      onClick={handle}
      style={{
        width: '100%', display: 'flex', alignItems: 'flex-start', gap: 12,
        padding: '12px 14px', border: 'none', cursor: 'pointer', textAlign: 'left',
        background: n.read ? 'transparent' : 'rgba(78,125,44,0.04)',
        borderBottom: '1px solid var(--lx-border, rgba(0,0,0,0.06))',
      }}
    >
      <span style={{ width: 38, height: 38, borderRadius: 10, background: m.bg, color: m.color, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <i className={m.icon} style={{ fontSize: 18 }} />
      </span>
      <span style={{ minWidth: 0, flex: 1 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--lx-text)' }}>{t(m.titleKey, m.titleFb)}</span>
          {!n.read && <span style={{ width: 7, height: 7, borderRadius: '50%', background: m.color }} />}
        </span>
        <span style={{ display: 'block', fontSize: 12.5, color: 'var(--lx-text-muted)', lineHeight: 1.5, marginTop: 2 }}>{message()}</span>
      </span>
    </button>
  );
};

/**
 * Floating toast for real-time "now live" alerts.
 * TODO(backend): trigger from a WebSocket/push event when a conference goes live.
 */
export const ConferenceLiveToast: React.FC<{ notification: ConferenceNotification; onClose: () => void }> = ({ notification: n, onClose }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const m = meta[n.type];

  return (
    <div style={{
      position: 'fixed', bottom: 24, right: 24, zIndex: 3000, maxWidth: 340,
      background: 'var(--lx-card, #fff)', borderRadius: 14, overflow: 'hidden',
      boxShadow: '0 16px 48px rgba(17,24,32,0.22)', border: `1px solid ${m.color}33`,
      animation: 'confToastIn .3s ease',
    }}>
      <div style={{ height: 3, background: m.color }} />
      <div style={{ display: 'flex', gap: 12, padding: 14 }}>
        <span style={{ width: 40, height: 40, borderRadius: 10, background: m.bg, color: m.color, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <i className={m.icon} style={{ fontSize: 20 }} />
        </span>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--lx-text)' }}>{t(m.titleKey, m.titleFb)}</div>
          <div style={{ fontSize: 12.5, color: 'var(--lx-text-muted)', margin: '2px 0 8px', lineHeight: 1.45 }}>
            {t('conferences.notif.liveMsg', '« {{title}} » est maintenant en direct.', { title: n.conferenceTitle })}
          </div>
          {n.type !== 'CANCELLED' && (
            <button className="lx-btn lx-btn-sm" style={{ background: m.color, color: '#fff', border: 'none' }}
              onClick={() => { navigate(all_routes.conferenceRoom.replace(':id', n.conferenceId)); onClose(); }}>
              {t('conferences.join', 'Rejoindre')}
            </button>
          )}
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--lx-text-muted)', fontSize: 18, alignSelf: 'flex-start' }}>
          <i className="isax isax-close-circle" />
        </button>
      </div>
      <style>{`@keyframes confToastIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </div>
  );
};
