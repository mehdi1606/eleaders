import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LuxuryDashboardLayout from '../../../components/LuxuryDashboardLayout';
import { conferenceService } from '../../../services/api';
import { Conference, ConferenceStatus } from '../../../services/api/types';
import { all_routes } from '../../router/all_routes';
import ConferenceStatusBadge from '../components/ConferenceStatusBadge';
import { formatDateTime, formatDuration, CONF_COLORS } from '../components/conferenceUtils';

const FILTERS: { key: 'ALL' | ConferenceStatus; i18nKey: string; fallback: string }[] = [
  { key: 'ALL',      i18nKey: 'conferences.filter.all',      fallback: 'Toutes' },
  { key: 'LIVE',     i18nKey: 'conferences.status.live',     fallback: 'En direct' },
  { key: 'UPCOMING', i18nKey: 'conferences.status.upcoming', fallback: 'À venir' },
  { key: 'FINISHED', i18nKey: 'conferences.status.finished', fallback: 'Terminées' },
];

const ConferenceManageList: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [conferences, setConferences] = useState<Conference[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | ConferenceStatus>('ALL');
  const [search, setSearch] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await conferenceService.getConferences();
      setConferences(res.content);
    } catch (e) {
      console.error('Failed to load conferences', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const rows = useMemo(() => {
    let items = [...conferences];
    if (filter !== 'ALL') items = items.filter((c) => (filter === 'FINISHED' ? c.status === 'FINISHED' || c.status === 'CANCELLED' : c.status === filter));
    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter((c) => c.title.toLowerCase().includes(q) || c.courseName?.toLowerCase().includes(q));
    }
    return items.sort((a, b) => +new Date(b.startDateTime) - +new Date(a.startDateTime));
  }, [conferences, filter, search]);

  const handleDelete = async (id: string) => {
    // TODO(backend): confirm dialog + real delete
    if (!window.confirm(t('conferences.manage.confirmDelete', 'Supprimer cette conférence ?'))) return;
    setDeletingId(id);
    try {
      await conferenceService.deleteConference(id);
      setConferences((prev) => prev.filter((c) => c.id !== id));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <LuxuryDashboardLayout>
      {/* Header */}
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-4">
        <div>
          <h5 style={{ fontWeight: 700, color: 'var(--lx-text)', margin: 0 }}>
            {t('conferences.manage.title', 'Conférences Live')}
            {!loading && <span style={{ color: 'var(--lx-text-muted)', fontSize: 14, fontWeight: 400, marginLeft: 8 }}>({conferences.length})</span>}
          </h5>
          <p style={{ margin: '4px 0 0', color: 'var(--lx-text-muted)', fontSize: 13 }}>
            {t('conferences.manage.subtitle', 'Planifiez et gérez vos sessions en direct.')}
          </p>
        </div>
        <button className="lx-btn lx-btn-gold" onClick={() => navigate(all_routes.conferenceCreate)}>
          <i className="isax isax-add-circle" style={{ marginRight: 6 }} />
          {t('conferences.manage.create', 'Nouvelle conférence')}
        </button>
      </div>

      {/* Toolbar */}
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`lx-btn lx-btn-sm ${filter === f.key ? 'lx-btn-gold' : 'lx-btn-outline'}`}
            >
              {t(f.i18nKey, f.fallback)}
            </button>
          ))}
        </div>
        <div style={{ position: 'relative', minWidth: 220 }}>
          <i className="isax isax-search-normal-1" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--lx-text-muted)', fontSize: 15 }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('conferences.manage.search', 'Rechercher une conférence…')}
            style={{ width: '100%', padding: '9px 12px 9px 34px', borderRadius: 10, border: '1px solid var(--lx-border)', fontSize: 13, background: 'var(--lx-card)', color: 'var(--lx-text)' }}
          />
        </div>
      </div>

      {loading ? (
        <div className="d-flex justify-content-center py-5">
          <div style={{ width: 32, height: 32, borderRadius: '50%', border: '3px solid var(--lx-primary)', borderTopColor: 'transparent', animation: 'spin 1s linear infinite' }} />
        </div>
      ) : rows.length === 0 ? (
        <div className="lx-card"><div className="lx-card-body">
          <div className="lx-empty-state">
            <div className="empty-icon"><i className="isax isax-video" /></div>
            <h6>{t('conferences.manage.emptyTitle', 'Aucune conférence')}</h6>
            <p>{t('conferences.manage.emptyDesc', 'Créez votre première conférence en direct.')}</p>
          </div>
        </div></div>
      ) : (
        <div className="lx-card">
          <div className="lx-card-body" style={{ padding: 0 }}>
            <div className="table-responsive">
              <table className="lx-table">
                <thead>
                  <tr>
                    <th>{t('conferences.form.title', 'Titre')}</th>
                    <th>{t('conferences.form.course', 'Formation')}</th>
                    <th>{t('conferences.form.startDate', 'Début')}</th>
                    <th>{t('conferences.form.duration', 'Durée')}</th>
                    <th>{t('conferences.form.status', 'Statut')}</th>
                    <th style={{ width: 130 }} />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <button
                          type="button"
                          onClick={() => navigate(all_routes.conferenceManageDetails.replace(':id', c.id))}
                          style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontWeight: 600, color: 'var(--lx-primary)', fontSize: 13.5, textAlign: 'left' }}
                        >
                          {c.title}
                        </button>
                      </td>
                      <td style={{ color: 'var(--lx-text-muted)', fontSize: 13 }}>{c.courseName || '—'}</td>
                      <td style={{ color: 'var(--lx-text-muted)', fontSize: 13 }}>{formatDateTime(c.startDateTime, i18n.language === 'ar' ? 'ar-MA' : 'fr-FR')}</td>
                      <td style={{ color: 'var(--lx-text-muted)', fontSize: 13 }}>{formatDuration(c.durationMinutes)}</td>
                      <td><ConferenceStatusBadge status={c.status} size="sm" /></td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          {c.status === 'LIVE' && (
                            <button className="lx-btn lx-btn-sm" style={{ background: CONF_COLORS.live, color: '#fff', border: 'none' }}
                              title={t('conferences.join', 'Rejoindre')}
                              onClick={() => navigate(all_routes.conferenceRoom.replace(':id', c.id))}>
                              <i className="isax isax-video" />
                            </button>
                          )}
                          <button className="lx-btn lx-btn-outline lx-btn-sm" title={t('common.edit', 'Modifier')}
                            onClick={() => navigate(all_routes.conferenceEdit.replace(':id', c.id))}>
                            <i className="isax isax-edit-2" />
                          </button>
                          <button className="lx-btn lx-btn-outline lx-btn-sm" title={t('common.delete', 'Supprimer')}
                            onClick={() => handleDelete(c.id)} disabled={deletingId === c.id}>
                            {deletingId === c.id
                              ? <div style={{ width: 13, height: 13, borderRadius: '50%', border: '2px solid currentColor', borderTopColor: 'transparent', animation: 'spin 1s linear infinite' }} />
                              : <i className="isax isax-trash" />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </LuxuryDashboardLayout>
  );
};

export default ConferenceManageList;
