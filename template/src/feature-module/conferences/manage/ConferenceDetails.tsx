import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LuxuryDashboardLayout from '../../../components/LuxuryDashboardLayout';
import { conferenceService } from '../../../services/api';
import { ConferenceDetail } from '../../../services/api/types';
import { all_routes } from '../../router/all_routes';
import ConferenceStatusBadge from '../components/ConferenceStatusBadge';
import { formatDateTime, formatDuration, CONF_COLORS } from '../components/conferenceUtils';

const ConferenceDetails: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [conf, setConf] = useState<ConferenceDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!id) return;
      try {
        const data = await conferenceService.getConferenceById(id);
        if (mounted) setConf(data);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [id]);

  const locale = i18n.language === 'ar' ? 'ar-MA' : 'fr-FR';

  if (loading) {
    return (
      <LuxuryDashboardLayout>
        <div className="d-flex justify-content-center py-5">
          <div style={{ width: 32, height: 32, borderRadius: '50%', border: '3px solid var(--lx-primary)', borderTopColor: 'transparent', animation: 'spin 1s linear infinite' }} />
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </LuxuryDashboardLayout>
    );
  }

  if (!conf) {
    return (
      <LuxuryDashboardLayout>
        <div className="lx-card"><div className="lx-card-body">
          <div className="lx-empty-state">
            <div className="empty-icon"><i className="isax isax-video-slash" /></div>
            <h6>{t('conferences.room.notFound', 'Conférence introuvable')}</h6>
          </div>
        </div></div>
      </LuxuryDashboardLayout>
    );
  }

  return (
    <LuxuryDashboardLayout>
      {/* Header */}
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-4">
        <div className="d-flex align-items-center gap-2">
          <button className="lx-btn lx-btn-outline lx-btn-sm" onClick={() => navigate(all_routes.conferenceManage)} title={t('common.back', 'Retour')}>
            <i className="isax isax-arrow-left-2" />
          </button>
          <h5 style={{ fontWeight: 700, color: 'var(--lx-text)', margin: 0 }}>{t('conferences.details.title', 'Détails de la conférence')}</h5>
        </div>
        <div className="d-flex gap-2">
          {conf.status === 'LIVE' && (
            <button className="lx-btn" style={{ background: CONF_COLORS.live, color: '#fff', border: 'none' }}
              onClick={() => navigate(all_routes.conferenceRoom.replace(':id', conf.id))}>
              <i className="isax isax-video" style={{ marginRight: 6 }} />{t('conferences.join', 'Rejoindre')}
            </button>
          )}
          <button className="lx-btn lx-btn-outline" onClick={() => navigate(all_routes.conferenceEdit.replace(':id', conf.id))}>
            <i className="isax isax-edit-2" style={{ marginRight: 6 }} />{t('common.edit', 'Modifier')}
          </button>
        </div>
      </div>

      <div className="row g-3">
        {/* Main */}
        <div className="col-lg-8">
          <div className="lx-card">
            {conf.thumbnailUrl && (
              <div style={{ aspectRatio: '16/6', overflow: 'hidden', background: '#0C1A0E' }}>
                <img src={conf.thumbnailUrl} alt={conf.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            )}
            <div className="lx-card-body">
              <div className="d-flex align-items-center gap-2 mb-2">
                <ConferenceStatusBadge status={conf.status} />
                {conf.courseName && <span style={{ fontSize: 12, color: 'var(--lx-text-muted)' }}><i className="isax isax-book-1" style={{ marginRight: 4 }} />{conf.courseName}</span>}
              </div>
              <h4 style={{ fontWeight: 700, color: 'var(--lx-text)', margin: '0 0 10px' }}>{conf.title}</h4>
              <p style={{ color: 'var(--lx-text-muted)', fontSize: 14, lineHeight: 1.7, margin: 0 }}>{conf.description}</p>

              <div className="row g-3 mt-2">
                <StatBox icon="isax isax-calendar-1" label={t('conferences.form.startDate', 'Début')} value={formatDateTime(conf.startDateTime, locale)} />
                <StatBox icon="isax isax-clock" label={t('conferences.form.duration', 'Durée')} value={formatDuration(conf.durationMinutes)} />
                <StatBox icon="isax isax-user" label={t('conferences.form.instructor', 'Formateur')} value={conf.instructorName} />
                <StatBox icon="isax isax-eye" label={t('conferences.form.visibility', 'Visibilité')} value={t(`conferences.visibility.${conf.visibility.toLowerCase()}`, conf.visibility)} />
              </div>
            </div>
          </div>
        </div>

        {/* Participants */}
        <div className="col-lg-4">
          <div className="lx-card"><div className="lx-card-body">
            <h6 style={{ fontWeight: 700, color: 'var(--lx-text)', margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <i className="isax isax-profile-2user" style={{ color: CONF_COLORS.green2 }} />
              {t('conferences.details.participants', 'Participants')}
              <span style={{ marginLeft: 'auto', fontSize: 12, fontWeight: 400, color: 'var(--lx-text-muted)' }}>
                {conf.participants.length}
              </span>
            </h6>
            {conf.participants.length === 0 ? (
              <p style={{ color: 'var(--lx-text-muted)', fontSize: 13, margin: 0 }}>{t('conferences.details.noParticipants', 'Aucun participant enregistré.')}</p>
            ) : conf.participants.map((p) => (
              <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0' }}>
                <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(124,179,66,0.15)', color: CONF_COLORS.green, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13 }}>
                  {p.fullName.charAt(0)}
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--lx-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.fullName}</div>
                  {p.isHost && <span style={{ fontSize: 10, fontWeight: 700, color: CONF_COLORS.gold }}>{t('conferences.room.host', 'ANIMATEUR')}</span>}
                </div>
              </div>
            ))}
          </div></div>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </LuxuryDashboardLayout>
  );
};

const StatBox: React.FC<{ icon: string; label: string; value: string }> = ({ icon, label, value }) => (
  <div className="col-sm-6">
    <div style={{ display: 'flex', gap: 10, padding: '12px 14px', borderRadius: 12, background: 'var(--lx-cream, rgba(78,125,44,0.04))', border: '1px solid var(--lx-border)' }}>
      <i className={icon} style={{ fontSize: 18, color: CONF_COLORS.green2, marginTop: 2 }} />
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 11, color: 'var(--lx-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
        <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--lx-text)' }}>{value}</div>
      </div>
    </div>
  </div>
);

export default ConferenceDetails;
