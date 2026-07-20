import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { conferenceService } from '../../services/api';
import { Conference, ConferenceStatus } from '../../services/api/types';
import ConferenceCard from './components/ConferenceCard';
import { CONF_COLORS } from './components/conferenceUtils';

type TabKey = 'LIVE' | 'UPCOMING' | 'FINISHED';

const TABS: { key: TabKey; i18nKey: string; fallback: string; icon: string }[] = [
  { key: 'LIVE',     i18nKey: 'conferences.tabs.live',     fallback: 'En direct', icon: 'isax isax-radar-2' },
  { key: 'UPCOMING', i18nKey: 'conferences.tabs.upcoming', fallback: 'À venir',   icon: 'isax isax-calendar-1' },
  { key: 'FINISHED', i18nKey: 'conferences.tabs.finished', fallback: 'Terminées', icon: 'isax isax-tick-circle' },
];

/** Student-facing conferences browser (public layout: header + footer). */
const ConferencesList: React.FC = () => {
  const { t } = useTranslation();
  const [conferences, setConferences] = useState<Conference[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<TabKey>('LIVE');

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const res = await conferenceService.getConferences();
        if (mounted) setConferences(res.content);
      } catch (e) {
        console.error('Failed to load conferences', e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const grouped = useMemo(() => {
    const by = (s: ConferenceStatus | 'FINISHED') =>
      conferences.filter((c) => (s === 'FINISHED' ? c.status === 'FINISHED' || c.status === 'CANCELLED' : c.status === s));
    return { LIVE: by('LIVE'), UPCOMING: by('UPCOMING'), FINISHED: by('FINISHED') };
  }, [conferences]);

  // Default to the first non-empty tab once loaded
  useEffect(() => {
    if (loading) return;
    if (grouped.LIVE.length) setActive('LIVE');
    else if (grouped.UPCOMING.length) setActive('UPCOMING');
    else setActive('FINISHED');
  }, [loading]); // eslint-disable-line react-hooks/exhaustive-deps

  const current = grouped[active];

  return (
    <div style={{ background: '#F7F9F4', minHeight: '80vh', paddingTop: 92, paddingBottom: 64 }}>
      <div className="container">

        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <span style={{
            fontSize: 12, fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase',
            color: CONF_COLORS.green2, display: 'inline-flex', alignItems: 'center', gap: 8,
          }}>
            <i className="isax isax-video" /> {t('conferences.eyebrow', 'Sessions en direct')}
          </span>
          <h2 style={{
            margin: '10px 0 6px', fontWeight: 800, color: CONF_COLORS.ink,
            fontFamily: 'var(--sl-font-display, Georgia, serif)', fontSize: 'clamp(1.6rem, 3.5vw, 2.3rem)',
          }}>
            {t('conferences.title', 'Conférences Live')}
          </h2>
          <p style={{ color: '#6C727F', margin: 0, maxWidth: 560, fontSize: 14.5, lineHeight: 1.6 }}>
            {t('conferences.subtitle', 'Suivez les sessions en direct, rejoignez les conférences en cours et rattrapez les précédentes.')}
          </p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
          {TABS.map((tab) => {
            const count = grouped[tab.key].length;
            const isActive = active === tab.key;
            const isLiveTab = tab.key === 'LIVE';
            return (
              <button
                key={tab.key}
                onClick={() => setActive(tab.key)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8,
                  padding: '9px 16px', borderRadius: 50, cursor: 'pointer',
                  border: `1px solid ${isActive ? CONF_COLORS.green : 'rgba(17,24,32,0.12)'}`,
                  background: isActive ? CONF_COLORS.green : '#fff',
                  color: isActive ? '#fff' : '#33373D',
                  fontSize: 13.5, fontWeight: 600, transition: 'all .2s ease',
                }}
              >
                <i className={tab.icon} style={{ fontSize: 15, color: isLiveTab && !isActive ? CONF_COLORS.live : undefined }} />
                {t(tab.i18nKey, tab.fallback)}
                <span style={{
                  minWidth: 20, padding: '1px 6px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                  background: isActive ? 'rgba(255,255,255,0.22)' : 'rgba(17,24,32,0.06)',
                  color: isActive ? '#fff' : '#6C727F',
                }}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Content */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '64px 0' }}>
            <div style={{
              width: 34, height: 34, borderRadius: '50%',
              border: `3px solid ${CONF_COLORS.green}`, borderTopColor: 'transparent',
              animation: 'spin 1s linear infinite',
            }} />
          </div>
        ) : current.length === 0 ? (
          <div style={{
            background: '#fff', borderRadius: 16, border: '1px dashed rgba(17,24,32,0.14)',
            padding: '56px 24px', textAlign: 'center',
          }}>
            <div style={{
              width: 60, height: 60, borderRadius: '50%', margin: '0 auto 14px',
              background: 'rgba(78,125,44,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <i className="isax isax-video-slash" style={{ fontSize: 26, color: CONF_COLORS.green2 }} />
            </div>
            <h6 style={{ margin: '0 0 6px', color: CONF_COLORS.ink, fontWeight: 700 }}>
              {t('conferences.empty.title', 'Aucune conférence')}
            </h6>
            <p style={{ margin: 0, color: '#6C727F', fontSize: 13.5 }}>
              {active === 'LIVE'
                ? t('conferences.empty.live', 'Aucune conférence en direct pour le moment.')
                : active === 'UPCOMING'
                  ? t('conferences.empty.upcoming', 'Aucune conférence programmée pour l’instant.')
                  : t('conferences.empty.finished', 'Aucune conférence passée.')}
            </p>
          </div>
        ) : (
          <div style={{
            display: 'grid', gap: 20,
            gridTemplateColumns: 'repeat(auto-fill, minmax(288px, 1fr))',
          }}>
            {current.map((c) => (
              <ConferenceCard key={c.id} conference={c} />
            ))}
          </div>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default ConferencesList;
