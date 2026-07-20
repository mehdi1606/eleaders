import React, { useEffect, useState, useCallback } from 'react';
import { Spin, Modal, message, Switch } from 'antd';
import LuxuryDashboardLayout from '../../../components/LuxuryDashboardLayout';
import { useAppDispatch, useAppSelector } from '../../../core/redux/hooks';
import { fetchAdminDashboard } from '../../../core/redux/adminSlice';
import prefectureService, { CreatePrefecturePayload, RequiredDocumentPayload } from '../../../services/api/prefecture.service';
import { Prefecture } from '../../../services/api/types';

const emptyDoc = (): RequiredDocumentPayload => ({ label: '', labelAr: '', copies: 1, requiresLegalization: false });

const emptyForm = (): CreatePrefecturePayload => ({
  name: '', nameAr: '', code: '', region: '', orderIndex: 0,
});

const AdminPrefectures: React.FC = () => {
  const dispatch = useAppDispatch();
  const { dashboard, isLoading } = useAppSelector((s) => s.admin);

  const [prefectures, setPrefectures] = useState<Prefecture[]>([]);
  const [prefLoading, setPrefLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Prefecture | null>(null);
  const [form, setForm] = useState<CreatePrefecturePayload>(emptyForm());
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Prefecture | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [docsTarget, setDocsTarget] = useState<Prefecture | null>(null);
  const [docs, setDocs] = useState<RequiredDocumentPayload[]>([]);
  const [savingDocs, setSavingDocs] = useState(false);

  const load = useCallback(async () => {
    setPrefLoading(true);
    try {
      const data = await prefectureService.getAllPrefectures();
      setPrefectures(data);
    } catch {
      message.error('Erreur lors du chargement des préfectures');
    } finally {
      setPrefLoading(false);
    }
  }, []);

  useEffect(() => {
    dispatch(fetchAdminDashboard());
    load();
  }, [dispatch, load]);

  const openCreate = () => {
    setEditTarget(null);
    setForm(emptyForm());
    setModalOpen(true);
  };

  const openEdit = (p: Prefecture) => {
    setEditTarget(p);
    setForm({
      name: p.name,
      nameAr: p.nameAr ?? '',
      code: p.code,
      region: p.region ?? '',
      orderIndex: p.orderIndex ?? 0,
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.code.trim()) {
      message.warning('Nom et code sont obligatoires');
      return;
    }
    setSaving(true);
    try {
      if (editTarget) {
        const updated = await prefectureService.updatePrefecture(editTarget.id, form);
        setPrefectures(prev => prev.map(p => p.id === updated.id ? updated : p));
        message.success(`"${updated.name}" mise à jour`);
      } else {
        const created = await prefectureService.createPrefecture(form);
        setPrefectures(prev => [...prev, created]);
        message.success(`"${created.name}" créée avec succès`);
      }
      setModalOpen(false);
    } catch (e: any) {
      message.error(e?.response?.data?.message ?? 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (p: Prefecture) => {
    try {
      const updated = await prefectureService.togglePrefecture(p.id);
      setPrefectures(prev => prev.map(x => x.id === updated.id ? updated : x));
      message.success(updated.isActive ? `"${updated.name}" activée` : `"${updated.name}" désactivée`);
    } catch {
      message.error('Erreur lors du changement de statut');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await prefectureService.deletePrefecture(deleteTarget.id);
      setPrefectures(prev => prev.filter(p => p.id !== deleteTarget.id));
      message.success(`"${deleteTarget.name}" supprimée`);
      setDeleteTarget(null);
    } catch (e: any) {
      message.error(e?.response?.data?.message ?? 'Impossible de supprimer (des étudiants y sont rattachés)');
    } finally {
      setDeleting(false);
    }
  };

  const openDocs = async (p: Prefecture) => {
    setDocsTarget(p);
    try {
      const full = await prefectureService.getPrefecture(p.id);
      setDocs((full.requiredDocuments ?? []).map(d => ({
        label: d.label,
        labelAr: d.labelAr ?? '',
        copies: d.copies ?? 1,
        requiresLegalization: d.requiresLegalization ?? false,
      })));
    } catch {
      setDocs([]);
    }
  };

  const handleSaveDocs = async () => {
    if (!docsTarget) return;
    if (docs.some(d => !d.label.trim())) {
      message.warning('Chaque document doit avoir un nom (français)');
      return;
    }
    setSavingDocs(true);
    try {
      await prefectureService.setDocuments(docsTarget.id, docs);
      message.success('Documents mis à jour');
      setDocsTarget(null);
    } catch {
      message.error('Erreur lors de la sauvegarde');
    } finally {
      setSavingDocs(false);
    }
  };

  const updateDoc = (i: number, field: keyof RequiredDocumentPayload, value: unknown) =>
    setDocs(prev => prev.map((d, idx) => idx === i ? { ...d, [field]: value } : d));

  const active = prefectures.filter(p => p.isActive !== false);
  const totalStudents = dashboard?.prefectureStats?.reduce((sum, p) => sum + (p.studentCount ?? 0), 0) ?? 0;

  const getStudentCount = (prefId: string) =>
    dashboard?.prefectureStats?.find((p) => p.prefectureId === prefId)?.studentCount ?? 0;

  const field = (label: string, key: keyof CreatePrefecturePayload, placeholder?: string, required?: boolean) => (
    <div className="mb-3">
      <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--lx-text)', marginBottom: 6, display: 'block' }}>
        {label}{required && <span style={{ color: '#D63A43' }}> *</span>}
      </label>
      <input
        className="form-control"
        placeholder={placeholder}
        value={String(form[key] ?? '')}
        onChange={e => setForm(prev => ({ ...prev, [key]: key === 'orderIndex' ? Number(e.target.value) : e.target.value }))}
        type={key === 'orderIndex' ? 'number' : 'text'}
      />
    </div>
  );

  return (
    <LuxuryDashboardLayout>
      {/* Summary Cards */}
      <div className="row g-4 mb-4">
        {[
          { label: 'Préfectures actives', value: active.length, icon: 'isax isax-location', color: 'gold' },
          { label: 'Total apprenants',    value: totalStudents,  icon: 'isax isax-people',   color: 'sage' },
          { label: 'Moy. apprenants / préfecture',
            value: active.length > 0 ? Math.round(totalStudents / active.length) : 0,
            icon: 'isax isax-chart-2', color: 'rose' },
        ].map((s, i) => (
          <div key={i} className="col-md-4">
            <div className="lx-stat-card">
              <div className={`stat-icon ${s.color}`}><i className={s.icon} /></div>
              <div className="stat-info">
                <p className="stat-label">{s.label}</p>
                <h3 className="stat-value">{s.value}</h3>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="lx-card">
        <div className="lx-card-header">
          <h6>Liste des préfectures</h6>
          <button className="lx-btn lx-btn-gold lx-btn-sm" onClick={openCreate}>
            <i className="isax isax-add-circle me-1" />
            Nouvelle préfecture
          </button>
        </div>
        <div className="lx-card-body" style={{ padding: 0 }}>
          {isLoading || prefLoading ? (
            <div className="d-flex justify-content-center py-5"><Spin size="large" /></div>
          ) : prefectures.length === 0 ? (
            <div className="lx-empty-state">
              <div className="empty-icon"><i className="isax isax-location" /></div>
              <h6>Aucune préfecture configurée</h6>
              <p>Cliquez sur "Nouvelle préfecture" pour commencer.</p>
              <button className="lx-btn lx-btn-gold mt-3" onClick={openCreate}>
                <i className="isax isax-add-circle me-1" />Créer la première préfecture
              </button>
            </div>
          ) : (
            <table className="lx-table">
              <thead>
                <tr>
                  <th>Préfecture</th>
                  <th>Code</th>
                  <th>Région</th>
                  <th>Nom arabe</th>
                  <th style={{ textAlign: 'center' }}>Apprenants</th>
                  <th style={{ textAlign: 'center' }}>Statut</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {prefectures.map((pref) => {
                  const isActive = pref.isActive !== false;
                  const count = getStudentCount(pref.id);
                  return (
                    <tr key={pref.id} style={{ opacity: isActive ? 1 : 0.55 }}>
                      <td>
                        <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--lx-brown)' }}>
                          {pref.name}
                        </span>
                      </td>
                      <td>
                        <span className="lx-badge badge-info" style={{ fontFamily: 'monospace', fontSize: 12 }}>
                          {pref.code}
                        </span>
                      </td>
                      <td style={{ fontSize: 13, color: 'var(--lx-text-muted)' }}>{pref.region || '—'}</td>
                      <td style={{ fontSize: 13, direction: 'rtl', fontFamily: 'serif' }}>{pref.nameAr || '—'}</td>
                      <td style={{ textAlign: 'center' }}>
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: 4,
                          fontWeight: 700, fontSize: 14,
                          color: count > 0 ? '#7CB342' : 'var(--lx-text-muted)',
                        }}>
                          <i className="isax isax-people" style={{ fontSize: 13 }} />{count}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          onClick={() => handleToggle(pref)}
                          style={{
                            background: 'none', border: 'none', cursor: 'pointer',
                            padding: '4px 10px', borderRadius: 20,
                          }}
                          title={isActive ? 'Désactiver' : 'Activer'}
                        >
                          <span className={`lx-badge ${isActive ? 'badge-success' : 'badge-warning'}`}>
                            {isActive ? 'Actif' : 'Inactif'}
                          </span>
                        </button>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <div className="d-flex justify-content-center gap-2">
                          <button
                            className="lx-btn lx-btn-outline lx-btn-sm"
                            onClick={() => openEdit(pref)}
                            title="Modifier"
                          >
                            <i className="isax isax-edit-2" />
                          </button>
                          <button
                            className="lx-btn lx-btn-sm"
                            style={{ background: 'rgba(78,125,44,0.08)', color: '#4E7D2C', border: 'none', borderRadius: 8, padding: '5px 10px' }}
                            onClick={() => openDocs(pref)}
                            title="Documents requis"
                          >
                            <i className="isax isax-document-text" />
                          </button>
                          <button
                            className="lx-btn lx-btn-sm"
                            style={{ background: 'rgba(214,58,67,0.08)', color: '#D63A43', border: 'none', borderRadius: 8 }}
                            onClick={() => setDeleteTarget(pref)}
                            title="Supprimer"
                          >
                            <i className="isax isax-trash" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSave}
        okText={editTarget ? 'Enregistrer' : 'Créer'}
        cancelText="Annuler"
        okButtonProps={{ loading: saving }}
        title={editTarget ? `Modifier : ${editTarget.name}` : 'Nouvelle préfecture'}
        width={500}
      >
        {field('Nom (français)', 'name', 'Ex : Aïn Chock', true)}
        {field('Nom (arabe)', 'nameAr', 'مثال : عين الشق')}
        {field('Code', 'code', 'Ex : AIN_CHOCK', true)}
        {field('Région', 'region', 'Ex : Casablanca-Settat')}
        <div className="mb-3">
          <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--lx-text)', marginBottom: 6, display: 'block' }}>
            Ordre d'affichage
          </label>
          <input
            className="form-control"
            type="number"
            min={0}
            value={form.orderIndex ?? 0}
            onChange={e => setForm(prev => ({ ...prev, orderIndex: Number(e.target.value) }))}
            style={{ width: 100 }}
          />
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={!!deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onOk={handleDelete}
        okText="Supprimer"
        cancelText="Annuler"
        okButtonProps={{ danger: true, loading: deleting }}
        title="Supprimer la préfecture"
      >
        <p>
          Voulez-vous vraiment supprimer <strong>{deleteTarget?.name}</strong> ?
          Cette action est irréversible. La suppression échouera si des étudiants sont rattachés à cette préfecture.
        </p>
      </Modal>

      {/* Required Documents Modal */}
      <Modal
        open={!!docsTarget}
        onCancel={() => setDocsTarget(null)}
        onOk={handleSaveDocs}
        okText="Enregistrer"
        cancelText="Annuler"
        okButtonProps={{ loading: savingDocs }}
        title={`Documents requis — ${docsTarget?.name ?? ''}`}
        width={640}
      >
        <p style={{ fontSize: 13, color: '#6C727F', marginBottom: 16 }}>
          Ces documents seront affichés aux étudiants de cette préfecture lors de l'inscription.
        </p>

        {docs.map((doc, i) => (
          <div key={i} style={{
            background: '#F8F9FB', borderRadius: 10, padding: '12px 14px',
            marginBottom: 10, border: '1px solid #E8EAED',
          }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' }}>
              <input
                className="form-control"
                placeholder="Nom du document (FR) *"
                value={doc.label}
                onChange={e => updateDoc(i, 'label', e.target.value)}
                style={{ flex: 2, fontSize: 13 }}
              />
              <input
                className="form-control"
                placeholder="Nom (AR)"
                value={doc.labelAr ?? ''}
                onChange={e => updateDoc(i, 'labelAr', e.target.value)}
                style={{ flex: 1, fontSize: 13, direction: 'rtl' }}
              />
              <button
                onClick={() => setDocs(prev => prev.filter((_, idx) => idx !== i))}
                style={{ background: 'none', border: 'none', color: '#D63A43', cursor: 'pointer', fontSize: 18, flexShrink: 0 }}
                title="Supprimer"
              >×</button>
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#4A5568' }}>
                Copies :&nbsp;
                <input
                  type="number" min={1} max={10}
                  value={doc.copies}
                  onChange={e => updateDoc(i, 'copies', Math.max(1, Number(e.target.value)))}
                  style={{ width: 60, padding: '2px 6px', borderRadius: 6, border: '1px solid #ddd', fontSize: 13 }}
                />
              </label>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#4A5568', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Switch
                  size="small"
                  checked={doc.requiresLegalization}
                  onChange={v => updateDoc(i, 'requiresLegalization', v)}
                />
                Légalisée(s)
              </label>
            </div>
          </div>
        ))}

        <button
          onClick={() => setDocs(prev => [...prev, emptyDoc()])}
          style={{
            marginTop: 4, background: 'rgba(78,125,44,0.07)', border: '1px dashed rgba(78,125,44,0.4)',
            borderRadius: 8, padding: '8px 16px', color: '#4E7D2C', fontWeight: 600,
            fontSize: 13, cursor: 'pointer', width: '100%',
          }}
        >
          <i className="isax isax-add-circle me-2" />Ajouter un document
        </button>
      </Modal>
    </LuxuryDashboardLayout>
  );
};

export default AdminPrefectures;
