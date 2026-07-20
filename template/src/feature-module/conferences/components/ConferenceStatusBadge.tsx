import React from 'react';
import { useTranslation } from 'react-i18next';
import { ConferenceStatus } from '../../../services/api/types';
import { statusMeta } from './conferenceUtils';

interface Props {
  status: ConferenceStatus;
  size?: 'sm' | 'md';
  /** Pulsing red dot for the LIVE state */
  animated?: boolean;
}

/** Small status pill reused across cards, lists, room and dashboard widgets. */
const ConferenceStatusBadge: React.FC<Props> = ({ status, size = 'md', animated = true }) => {
  const { t } = useTranslation();
  const meta = statusMeta[status];
  const isLive = status === 'LIVE';
  const pad = size === 'sm' ? '3px 8px' : '4px 11px';
  const font = size === 'sm' ? 10 : 11;

  return (
    <span
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: pad, borderRadius: 50,
        background: meta.bg, color: meta.color,
        fontSize: font, fontWeight: 700, letterSpacing: '0.04em',
        textTransform: 'uppercase', lineHeight: 1, whiteSpace: 'nowrap',
      }}
    >
      {isLive ? (
        <span
          style={{
            width: 7, height: 7, borderRadius: '50%', background: meta.color,
            boxShadow: `0 0 0 0 ${meta.color}`,
            animation: animated ? 'confLivePulse 1.4s ease-out infinite' : undefined,
          }}
        />
      ) : (
        <i className={meta.icon} style={{ fontSize: font + 2 }} />
      )}
      {t(meta.i18nKey, meta.fallback)}

      <style>{`
        @keyframes confLivePulse {
          0%   { box-shadow: 0 0 0 0 rgba(226,55,68,0.55); }
          70%  { box-shadow: 0 0 0 6px rgba(226,55,68,0); }
          100% { box-shadow: 0 0 0 0 rgba(226,55,68,0); }
        }
      `}</style>
    </span>
  );
};

export default ConferenceStatusBadge;
