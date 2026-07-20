import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Spin, message } from 'antd';
import { useTranslation } from 'react-i18next';
import LuxuryDashboardLayout from '../../../components/LuxuryDashboardLayout';
import { all_routes } from '../../router/all_routes';
import { useAppSelector } from '../../../core/redux/hooks';
import { instructorService } from '../../../services/api/instructor.service';
import { InstructorDashboard as InstructorDashboardType, Course } from '../../../services/api/types';

const InstructorDashboard = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<InstructorDashboardType | null>(null);
  const [recentCourses, setRecentCourses] = useState<Course[]>([]);
  const { user } = useAppSelector((s) => s.auth);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const [dashboard, coursesRes] = await Promise.all([
          instructorService.getDashboard(),
          instructorService.getMyCourses(0, 5),
        ]);
        setDashboardData(dashboard);
        setRecentCourses(coursesRes.content);
      } catch {
        message.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const firstName = user?.fullName?.split(' ')[0] || 'Instructor';

  const stats = [
    { label: t('instructor.dashboard.totalStudents', 'Total Students'),          value: dashboardData?.totalStudents,                          icon: 'isax isax-people',   color: 'gold'  },
    { label: t('instructor.dashboard.totalCourses', 'Total Courses'),            value: dashboardData?.totalCourses,                           icon: 'isax isax-book',     color: 'rose'  },
    { label: t('common.rating', 'Average Rating'),                               value: dashboardData?.averageRating?.toFixed(1) ?? '0.0',     icon: 'isax isax-star',     color: 'sage'  },
    { label: t('instructor.dashboard.recentEnrollments', 'Recent Enrollments'),  value: dashboardData?.recentEnrollments?.length ?? 0,         icon: 'isax isax-user-add', color: 'amber' },
  ];

  return (
    <LuxuryDashboardLayout>
      {/* ── Welcome Banner ── */}
      <div className="lx-dashboard-welcome">
        <div className="welcome-text">
          <p className="welcome-greeting">{t('common.instructor', 'Instructor')} {t('nav.dashboard', 'Panel')}</p>
          <h4>{t('instructor.dashboard.welcome', 'Welcome back')}, {firstName}! 🎓</h4>
          <p>{t('instructor.dashboard.welcomeSubtitle', 'Manage your courses, track student progress, and grow your impact.')}</p>
        </div>
        <div className="welcome-actions">
          <Link to={all_routes.addNewCourse} className="lx-btn lx-btn-gold">
            <i className="isax isax-add-circle" />
            {t('instructor.courses.addNew', 'Add New Course')}
          </Link>
          <Link to={all_routes.instructorCourse} className="lx-btn lx-btn-outline">
            <i className="isax isax-book" />
            {t('instructor.courses.title', 'My Courses')}
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: 400 }}>
          <Spin size="large" tip="Loading dashboard…" />
        </div>
      ) : (
        <>
          {/* ── Stats Cards ── */}
          <div className="row g-4 mb-4">
            {stats.map((s, i) => (
              <div key={i} className="col-md-6 col-xl-3">
                <div className="lx-stat-card">
                  <div className={`stat-icon ${s.color}`}>
                    <i className={s.icon} />
                  </div>
                  <div className="stat-info">
                    <p className="stat-label">{s.label}</p>
                    <h3 className="stat-value">{s.value ?? 0}</h3>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ── Recent Courses Table ── */}
          <div className="lx-card">
            <div className="lx-card-header">
              <h6>{t('instructor.dashboard.coursePerformance', 'Recently Created Courses')}</h6>
              <Link to={all_routes.instructorCourse} className="lx-view-all">
                {t('common.viewAll', 'View All')}
              </Link>
            </div>
            <div className="lx-card-body" style={{ padding: 0 }}>
              <div className="table-responsive">
                <table className="lx-table">
                  <thead>
                    <tr>
                      <th>{t('instructor.courses.courseTitle', 'Course')}</th>
                      <th>{t('common.enrolled', 'Enrolled')}</th>
                      <th>{t('common.status', 'Status')}</th>
                      <th>{t('common.actions', 'Action')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentCourses.length === 0 ? (
                      <tr>
                        <td colSpan={4}>
                          <div className="lx-empty-state">
                            <div className="empty-icon"><i className="isax isax-book" /></div>
                            <h6>{t('instructor.courses.noCourses', 'No courses yet')}</h6>
                            <Link to={all_routes.addNewCourse} className="lx-btn lx-btn-gold lx-btn-sm">
                              {t('instructor.courses.createFirst', 'Create your first course')}
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      recentCourses.map((course) => (
                        <tr key={course.id}>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <div
                                style={{
                                  width: 44, height: 44, borderRadius: 8,
                                  overflow: 'hidden', flexShrink: 0,
                                  background: 'rgba(24, 24, 24, 0.06)',
                                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                                }}
                              >
                                {course.thumbnailUrl ? (
                                  <img src={course.thumbnailUrl} alt={course.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                  <i className="isax isax-book" style={{ color: '#4E7D2C', fontSize: 18 }} />
                                )}
                              </div>
                              <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--lx-brown)' }}>
                                {course.title}
                              </span>
                            </div>
                          </td>
                          <td>{course.enrolledCount}</td>
                          <td>
                            <span className={`lx-badge ${
                              course.status === 'PUBLISHED'      ? 'badge-success' :
                              course.status === 'DRAFT'          ? 'badge-warning' :
                              course.status === 'PENDING_REVIEW' ? 'badge-info'    :
                              course.status === 'REJECTED'       ? 'badge-danger'  : 'badge-pending'
                            }`}>
                              {course.status.replace('_', ' ')}
                            </span>
                          </td>
                          <td>
                            <Link
                              to={`${all_routes.instructorCourseManage}/${course.id}`}
                              className="lx-btn lx-btn-outline lx-btn-sm"
                            >
                              {t('instructor.courses.manage', 'Manage')}
                            </Link>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </LuxuryDashboardLayout>
  );
};

export default InstructorDashboard;
