import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import LuxuryDashboardLayout from '../../components/LuxuryDashboardLayout';
import { message, Modal, Spin } from 'antd';
import { getFileUrl } from '../../environment';
import api from '../../services/api/axios.config';
import { extractApiError } from '../../services/api/error.utils';

interface PendingCourse {
  id: string;
  title: string;
  thumbnailUrl?: string;
  level?: string;
  language?: string;
  instructor?: { fullName: string; email: string };
  category?: { name: string };
  createdAt?: string;
}

const levelColor: Record<string, string> = {
  BEGINNER:     '#4E7D2C',
  INTERMEDIATE: '#F2A626',
  ADVANCED:     '#D63A43',
  ALL_LEVELS:   '#2F6F8F',
};

const ChefPendingCourses: React.FC = () => {
  const { t } = useTranslation();

  const [courses, setCourses] = useState<PendingCourse[]>([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(0);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);

  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse]   = useState<PendingCourse | null>(null);
  const [rejectReason, setRejectReason]       = useState('');
  const [busy, setBusy]                       = useState(false);

  const getLevelLabel = useCallback((level?: string) => {
    switch (level) {
      case 'BEGINNER':     return t('courses.list.beginner');
      case 'INTERMEDIATE': return t('courses.list.intermediate');
      case 'ADVANCED':     return t('courses.list.advanced');
      case 'ALL_LEVELS':   return t('courses.list.allLevels');
      default:             return level ?? '—';
    }
  }, [t]);

  const load = useCallback(async (p: number) => {
    setLoading(true);
    try {
      const res = await api.get('/chef/courses/pending', { params: { page: p, size: 20 } });
      const data = res.data;
      setCourses(prev => p === 0 ? (data.content ?? []) : [...prev, ...(data.content ?? [])]);
      setTotal(data.totalElements ?? 0);
      setHasMore((data.page ?? p) < (data.totalPages ?? 1) - 1);
    } catch (e) {
      message.error(extractApiError(e, t('chef.pending.errorLoad')));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => { load(page); }, [load, page]);

  const handleApprove = async (course: PendingCourse) => {
    setBusy(true);
    try {
      await api.post(`/chef/courses/${course.id}/approve`);
      message.success(t('chef.pending.approveSuccess', { title: course.title }));
      setPage(0);
      load(0);
    } catch (e) {
      message.error(extractApiError(e, t('chef.pending.errorApprove')));
    } finally {
      setBusy(false);
    }
  };

  const openReject = (course: PendingCourse) => {
    setSelectedCourse(course);
    setRejectReason('');
    setRejectModalOpen(true);
  };

  const handleReject = async () => {
    if (!selectedCourse) return;
    setBusy(true);
    try {
      await api.post(`/chef/courses/${selectedCourse.id}/reject`, null, {
        params: { reason: rejectReason || undefined },
      });
      message.success(t('chef.pending.rejectSuccess', { title: selectedCourse.title }));
      setRejectModalOpen(false);
      setPage(0);
      load(0);
    } catch (e) {
      message.error(extractApiError(e, t('chef.pending.errorReject')));
    } finally {
      setBusy(false);
    }
  };

  const uniqueInstructors = new Set(courses.map(c => c.instructor?.email).filter(Boolean)).size;

  return (
    <LuxuryDashboardLayout>
      {/* Page Header */}
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h5 style={{ fontWeight: 700, color: 'var(--lx-text)', marginBottom: 4 }}>
            {t('chef.pending.title')}
          </h5>
          <p style={{ color: 'var(--lx-text-muted)', margin: 0, fontSize: 13 }}>
            {t('chef.pending.subtitle')}
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="row g-4 mb-4">
        <div className="col-md-4">
          <div className="lx-stat-card">
            <div className="stat-icon gold"><i className="isax isax-clock" /></div>
            <div className="stat-info">
              <p className="stat-label">{t('chef.pending.statPending')}</p>
              <h3 className="stat-value">{total}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="lx-stat-card">
            <div className="stat-icon sage"><i className="isax isax-book" /></div>
            <div className="stat-info">
              <p className="stat-label">{t('chef.pending.statLoaded')}</p>
              <h3 className="stat-value">{courses.length}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="lx-stat-card">
            <div className="stat-icon rose"><i className="isax isax-user" /></div>
            <div className="stat-info">
              <p className="stat-label">{t('chef.pending.statInstructors')}</p>
              <h3 className="stat-value">{uniqueInstructors}</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Courses Grid */}
      {loading && courses.length === 0 ? (
        <div className="d-flex justify-content-center align-items-center py-5">
          <Spin size="large" />
        </div>
      ) : courses.length === 0 ? (
        <div className="lx-card">
          <div className="lx-card-body">
            <div className="lx-empty-state">
              <div className="empty-icon"><i className="isax isax-clock" /></div>
              <h6>{t('chef.pending.noPending')}</h6>
              <p>{t('chef.pending.noPendingDesc')}</p>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="row g-4">
            {courses.map((course) => (
              <div key={course.id} className="col-md-6 col-lg-4">
                <div className="lx-card h-100" style={{ overflow: 'hidden' }}>
                  <div
                    className="d-flex align-items-center justify-content-center"
                    style={{ height: 150, overflow: 'hidden', background: 'rgba(107,29,42,0.03)' }}
                  >
                    {course.thumbnailUrl ? (
                      <img
                        src={getFileUrl(course.thumbnailUrl)}
                        alt={course.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <i className="isax isax-video-square" style={{ fontSize: 48, color: 'var(--lx-gold)' }} />
                    )}
                  </div>

                  <div className="lx-card-body">
                    <h5 style={{ fontSize: 15, fontWeight: 700, color: 'var(--lx-text)', marginBottom: 4, lineHeight: 1.4 }}>
                      {course.title}
                    </h5>
                    <p style={{ fontSize: 12, color: 'var(--lx-text-muted)', marginBottom: 4 }}>
                      <i className="isax isax-user me-1" />
                      {course.instructor?.fullName ?? '—'}
                    </p>
                    {course.category && (
                      <p style={{ fontSize: 12, color: 'var(--lx-text-muted)', marginBottom: 12 }}>
                        <i className="isax isax-folder-2 me-1" />
                        {course.category.name}
                      </p>
                    )}

                    <div className="d-flex align-items-center justify-content-between mt-auto">
                      <span
                        className="lx-badge"
                        style={{
                          background: `${levelColor[course.level ?? ''] ?? '#6C727F'}18`,
                          color: levelColor[course.level ?? ''] ?? '#6C727F',
                          fontSize: 11,
                          fontWeight: 600,
                        }}
                      >
                        {getLevelLabel(course.level)}
                      </span>

                      <div className="d-flex gap-2">
                        <button
                          className="lx-btn lx-btn-sm"
                          style={{
                            background: '#4E7D2C', color: '#fff', border: 'none',
                            borderRadius: 8, padding: '6px 14px', fontWeight: 600, fontSize: 12,
                          }}
                          disabled={busy}
                          onClick={() => handleApprove(course)}
                        >
                          <i className="isax isax-tick-circle me-1" />{t('chef.pending.approve')}
                        </button>
                        <button
                          className="lx-btn lx-btn-sm"
                          style={{
                            background: 'rgba(139,35,53,0.08)', color: '#8B2335',
                            border: '1.5px solid rgba(139,35,53,0.15)',
                            borderRadius: 8, padding: '6px 12px', fontWeight: 600, fontSize: 12,
                          }}
                          disabled={busy}
                          onClick={() => openReject(course)}
                        >
                          {t('chef.pending.reject')}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {hasMore && (
            <div className="d-flex justify-content-center mt-4">
              <button
                className="lx-btn lx-btn-outline"
                onClick={() => setPage(p => p + 1)}
                disabled={loading}
              >
                {loading ? <Spin size="small" /> : t('chef.pending.loadMore')}
              </button>
            </div>
          )}
        </>
      )}

      <Modal
        open={rejectModalOpen}
        onCancel={() => setRejectModalOpen(false)}
        onOk={handleReject}
        okText={t('chef.pending.reject')}
        cancelText={t('common.cancel')}
        okButtonProps={{ danger: true, loading: busy }}
        title={t('chef.pending.rejectTitle', { title: selectedCourse?.title ?? '' })}
      >
        <p style={{ color: 'var(--lx-text-muted)', fontSize: 13, marginBottom: 12 }}>
          {t('chef.pending.rejectReason')}
        </p>
        <textarea
          className="form-control"
          rows={3}
          placeholder={t('chef.pending.rejectPlaceholder')}
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
        />
      </Modal>
    </LuxuryDashboardLayout>
  );
};

export default ChefPendingCourses;
