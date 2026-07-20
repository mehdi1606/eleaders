import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LuxuryDashboardLayout from '../../../components/LuxuryDashboardLayout';
import { conferenceService } from '../../../services/api';
import { ConferenceStatus, ConferenceVisibility, CreateConferenceRequest } from '../../../services/api/types';
import { all_routes } from '../../router/all_routes';
import { CONF_COLORS } from '../components/conferenceUtils';

interface Props { mode: 'create' | 'edit'; }

// TODO(backend): replace these static options with courseService / instructorService fetches.
const COURSE_OPTIONS = [
  { id: 'course-01', name: 'Automatisation & IA' },
  { id: 'course-02', name: 'Vente & Stocks' },
  { id: 'course-03', name: 'Employabilité' },
  { id: 'course-04', name: 'Sécurité au travail' },
];
const INSTRUCTOR_OPTIONS = [
  { id: 'inst-01', name: 'Yassine El Amrani' },
  { id: 'inst-02', name: 'Salma Bennani' },
  { id: 'inst-03', name: 'Karim Idrissi' },
];

const emptyForm: CreateConferenceRequest = {
  title: '', description: '', courseId: '', instructorId: '',
  startDate: '', startTime: '', durationMinutes: 60,
  visibility: 'ENROLLED', thumbnailUrl: '', status: 'UPCOMING',
};

const ConferenceForm: React.FC<Props> = ({ mode }) => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [form, setForm] = useState<CreateConferenceRequest>(emptyForm);
  const [loading, setLoading] = useState(mode === 'edit');
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (mode !== 'edit' || !id) return;
    let mounted = true;
    (async () => {
      try {
        const c = await conferenceService.getConferenceById(id);
        if (!mounted) return;
        const d = new Date(c.startDateTime);
        setForm({
          title: c.title, description: c.description, courseId: c.courseId || '',
          instructorId: c.instructorId, durationMinutes: c.durationMinutes,
          visibility: c.visibility, thumbnailUrl: c.thumbnailUrl || '', status: c.status,
          startDate: d.toISOString().slice(0, 10),
          startTime: d.toTimeString().slice(0, 5),
        });
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [mode, id]);

  const set = <K extends keyof CreateConferenceRequest>(key: K, value: CreateConferenceRequest[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = t('conferences.form.errTitle', 'Le titre est requis.');
    if (!form.instructorId) e.instructorId = t('conferences.form.errInstructor', 'Le formateur est requis.');
    if (!form.startDate) e.startDate = t('conferences.form.errDate', 'La date est requise.');
    if (!form.startTime) e.startTime = t('conferences.form.errTime', 'L’heure est requise.');
    if (!form.durationMinutes || form.durationMinutes < 5) e.durationMinutes = t('conferences.form.errDuration', 'Durée invalide.');
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      if (mode === 'edit' && id) {
        await conferenceService.updateConference(id, form);
      } else {
        await conferenceService.createConference(form);
      }
      navigate(all_routes.conferenceManage);
    } catch (err) {
      console.error('Failed to save conference', err);
    } finally {
      setSaving(false);
    }
  };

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

  return (
    <LuxuryDashboardLayout>
      {/* Header */}
      <div className="d-flex align-items-center gap-2 mb-4">
        <button className="lx-btn lx-btn-outline lx-btn-sm" onClick={() => navigate(all_routes.conferenceManage)} title={t('common.back', 'Retour')}>
          <i className="isax isax-arrow-left-2" />
        </button>
        <h5 style={{ fontWeight: 700, color: 'var(--lx-text)', margin: 0 }}>
          {mode === 'edit' ? t('conferences.form.editTitle', 'Modifier la conférence') : t('conferences.form.createTitle', 'Nouvelle conférence')}
        </h5>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="row g-3">
          {/* Left column — main fields */}
          <div className="col-lg-8">
            <div className="lx-card"><div className="lx-card-body">
              <Field label={t('conferences.form.title', 'Titre')} required error={errors.title}>
                <input className="conf-input" value={form.title} onChange={(e) => set('title', e.target.value)}
                  placeholder={t('conferences.form.titlePh', 'Titre de la conférence')} />
              </Field>

              <Field label={t('conferences.form.description', 'Description')}>
                <textarea className="conf-input" rows={4} value={form.description} onChange={(e) => set('description', e.target.value)}
                  placeholder={t('conferences.form.descPh', 'Décrivez le contenu de la session…')} style={{ resize: 'vertical' }} />
              </Field>

              <div className="row g-3">
                <div className="col-md-6">
                  <Field label={t('conferences.form.course', 'Formation')}>
                    <select className="conf-input" value={form.courseId} onChange={(e) => set('courseId', e.target.value)}>
                      <option value="">{t('conferences.form.selectCourse', '— Sélectionner —')}</option>
                      {COURSE_OPTIONS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </Field>
                </div>
                <div className="col-md-6">
                  <Field label={t('conferences.form.instructor', 'Formateur')} required error={errors.instructorId}>
                    <select className="conf-input" value={form.instructorId} onChange={(e) => set('instructorId', e.target.value)}>
                      <option value="">{t('conferences.form.selectInstructor', '— Sélectionner —')}</option>
                      {INSTRUCTOR_OPTIONS.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
                    </select>
                  </Field>
                </div>
              </div>

              <div className="row g-3">
                <div className="col-md-4">
                  <Field label={t('conferences.form.startDate', 'Date')} required error={errors.startDate}>
                    <input type="date" className="conf-input" value={form.startDate} onChange={(e) => set('startDate', e.target.value)} />
                  </Field>
                </div>
                <div className="col-md-4">
                  <Field label={t('conferences.form.startTime', 'Heure')} required error={errors.startTime}>
                    <input type="time" className="conf-input" value={form.startTime} onChange={(e) => set('startTime', e.target.value)} />
                  </Field>
                </div>
                <div className="col-md-4">
                  <Field label={t('conferences.form.duration', 'Durée (min)')} required error={errors.durationMinutes}>
                    <input type="number" min={5} step={5} className="conf-input" value={form.durationMinutes}
                      onChange={(e) => set('durationMinutes', Number(e.target.value))} />
                  </Field>
                </div>
              </div>
            </div></div>
          </div>

          {/* Right column — settings */}
          <div className="col-lg-4">
            <div className="lx-card"><div className="lx-card-body">
              <Field label={t('conferences.form.visibility', 'Visibilité')}>
                <select className="conf-input" value={form.visibility} onChange={(e) => set('visibility', e.target.value as ConferenceVisibility)}>
                  <option value="PUBLIC">{t('conferences.visibility.public', 'Public')}</option>
                  <option value="ENROLLED">{t('conferences.visibility.enrolled', 'Inscrits à la formation')}</option>
                  <option value="PRIVATE">{t('conferences.visibility.private', 'Privé')}</option>
                </select>
              </Field>

              <Field label={t('conferences.form.status', 'Statut')}>
                <select className="conf-input" value={form.status} onChange={(e) => set('status', e.target.value as ConferenceStatus)}>
                  <option value="UPCOMING">{t('conferences.status.upcoming', 'À venir')}</option>
                  <option value="LIVE">{t('conferences.status.live', 'En direct')}</option>
                  <option value="FINISHED">{t('conferences.status.finished', 'Terminée')}</option>
                  <option value="CANCELLED">{t('conferences.status.cancelled', 'Annulée')}</option>
                </select>
              </Field>

              <Field label={t('conferences.form.thumbnail', 'Miniature (URL)')}>
                <input className="conf-input" value={form.thumbnailUrl} onChange={(e) => set('thumbnailUrl', e.target.value)}
                  placeholder="https://…" />
                {/* TODO(backend): swap URL input for a real file upload once storage is ready */}
              </Field>

              {form.thumbnailUrl ? (
                <div style={{ marginTop: 4, borderRadius: 12, overflow: 'hidden', aspectRatio: '16/9', background: '#0C1A0E' }}>
                  <img src={form.thumbnailUrl} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => { (e.target as HTMLImageElement).style.opacity = '0'; }} />
                </div>
              ) : (
                <div style={{ marginTop: 4, borderRadius: 12, aspectRatio: '16/9', background: 'rgba(78,125,44,0.06)', border: '1px dashed var(--lx-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: CONF_COLORS.green2 }}>
                  <i className="isax isax-gallery" style={{ fontSize: 26 }} />
                </div>
              )}
            </div></div>

            <div className="d-flex gap-2 mt-3">
              <button type="button" className="lx-btn lx-btn-outline" style={{ flex: 1, justifyContent: 'center' }} onClick={() => navigate(all_routes.conferenceManage)}>
                {t('common.cancel', 'Annuler')}
              </button>
              <button type="submit" className="lx-btn lx-btn-gold" style={{ flex: 1, justifyContent: 'center' }} disabled={saving}>
                {saving
                  ? <div style={{ width: 15, height: 15, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.5)', borderTopColor: '#fff', animation: 'spin 1s linear infinite' }} />
                  : <><i className="isax isax-save-2" style={{ marginRight: 6 }} />{t('common.save', 'Enregistrer')}</>}
              </button>
            </div>
          </div>
        </div>
      </form>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .conf-input {
          width: 100%; padding: 10px 12px; border-radius: 10px;
          border: 1px solid var(--lx-border); background: var(--lx-card);
          color: var(--lx-text); font-size: 13.5px; outline: none; transition: border-color .2s;
        }
        .conf-input:focus { border-color: var(--lx-primary); }
      `}</style>
    </LuxuryDashboardLayout>
  );
};

/* Reusable labelled field */
const Field: React.FC<{ label: string; required?: boolean; error?: string; children: React.ReactNode }> = ({ label, required, error, children }) => (
  <div style={{ marginBottom: 16 }}>
    <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--lx-text)', marginBottom: 6 }}>
      {label} {required && <span style={{ color: '#E23744' }}>*</span>}
    </label>
    {children}
    {error && <span style={{ display: 'block', marginTop: 4, fontSize: 11.5, color: '#E23744' }}>{error}</span>}
  </div>
);

export default ConferenceForm;
