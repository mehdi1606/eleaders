import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import ReactApexChart from 'react-apexcharts';
import { ApexOptions } from 'apexcharts';
import { Spin } from 'antd';
import LuxuryDashboardLayout from '../../../components/LuxuryDashboardLayout';
import { useAppDispatch, useAppSelector } from '../../../core/redux/hooks';
import { fetchAdminDashboard } from '../../../core/redux/adminSlice';
import { adminService } from '../../../services/api/admin.service';

type Period = 'week' | 'month' | 'quarter' | 'year';

const AdminAnalytics: React.FC = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { dashboard, isLoading } = useAppSelector((s) => s.admin);
  const [period, setPeriod] = useState<Period>('month');
  const [analytics, setAnalytics] = useState<any>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  useEffect(() => { dispatch(fetchAdminDashboard()); }, [dispatch]);

  useEffect(() => {
    (async () => {
      setAnalyticsLoading(true);
      try {
        const res = await adminService.getAnalytics(period.toUpperCase() as any);
        setAnalytics(res);
      } catch {
        /* ignore */
      } finally {
        setAnalyticsLoading(false);
      }
    })();
  }, [period]);

  /* ── Prefecture bar chart ── */
  const prefLabels  = dashboard?.prefectureStats?.map((p) => p.prefectureName) || [];
  const prefCounts  = dashboard?.prefectureStats?.map((p) => p.studentCount)   || [];

  const prefectureOptions: ApexOptions = {
    chart:       { type: 'bar', height: 280, toolbar: { show: false }, background: 'transparent' },
    colors:      ['#7CB342'],
    plotOptions: { bar: { borderRadius: 5, columnWidth: '55%' } },
    dataLabels:  { enabled: false },
    xaxis: { categories: prefLabels, labels: { style: { colors: '#8B6D75', fontSize: '12px' }, rotate: -35 } },
    yaxis: { labels: { style: { colors: '#8B6D75', fontSize: '12px' } } },
    grid:  { borderColor: 'rgba(24,24,24,0.08)', strokeDashArray: 4 },
    tooltip: { y: { formatter: (v: number) => `${v} apprenants` } },
  };
  const prefectureSeries = [{ name: 'Apprenants', data: prefCounts }];

  /* ── Enrollment trends area chart (from revenueHistory used for enrollment counts) ── */
  const enrollMonths  = dashboard?.revenueHistory?.map((r) => r.month)                   || [];
  const enrollCounts  = dashboard?.revenueHistory?.map((r) => r.enrollments ?? 0)        || [];

  const enrollOptions: ApexOptions = {
    chart:      { type: 'area', height: 240, toolbar: { show: false }, background: 'transparent' },
    colors:     ['#F2A626'],
    dataLabels: { enabled: false },
    stroke:     { curve: 'smooth', width: 2 },
    fill: {
      type: 'gradient',
      gradient: { shadeIntensity: 1, opacityFrom: 0.35, opacityTo: 0.05, stops: [0, 90, 100] },
    },
    xaxis: { categories: enrollMonths, labels: { style: { colors: '#8B6D75', fontSize: '11px' } } },
    yaxis: { labels: { style: { colors: '#8B6D75', fontSize: '11px' } } },
    grid:  { borderColor: 'rgba(24,24,24,0.08)', strokeDashArray: 4 },
    tooltip: { y: { formatter: (v: number) => `${v} inscriptions` } },
  };
  const enrollSeries = [{ name: 'Inscriptions', data: enrollCounts }];

  /* ── Users by role donut chart ── */
  const roleLabels = ['Apprenants', 'Formateurs', 'Coordinateurs', 'Chefs Projet', 'Admins'];
  const roleSeries = [
    analytics?.totalStudents    ?? 0,
    analytics?.totalInstructors ?? 0,
    analytics?.totalCoordinators ?? 0,
    analytics?.totalChefsProjets ?? 0,
    analytics?.totalAdmins       ?? 0,
  ];
  const roleOptions: ApexOptions = {
    chart:  { type: 'donut', height: 240, background: 'transparent' },
    labels: roleLabels,
    colors: ['#7CB342', '#2F6F8F', '#7B4F9E', '#C0392B', '#181818'],
    legend: { position: 'bottom', fontSize: '12px' },
    dataLabels: { enabled: true, formatter: (v: number) => `${v.toFixed(0)}%` },
    plotOptions: { pie: { donut: { size: '65%' } } },
    tooltip: { y: { formatter: (v: number) => `${v} utilisateurs` } },
  };

  const periodLabels: Record<Period, string> = {
    week: 'Semaine',
    month: 'Mois',
    quarter: 'Trimestre',
    year: 'Année',
  };

  const statCards = [
    { label: 'Apprenants',              value: analytics?.totalStudents ?? dashboard?.totalUsers ?? 0,       icon: 'isax-user',         color: '#7CB342' },
    { label: 'Nouvelles inscriptions',  value: analytics?.newEnrollments ?? 0,                               icon: 'isax-book-1',       color: '#F2A626' },
    { label: 'Formateurs actifs',       value: analytics?.totalInstructors ?? 0,                             icon: 'isax-teacher',      color: '#2F6F8F' },
    { label: 'Formations publiées',     value: analytics?.publishedCourses ?? dashboard?.totalCourses ?? 0,  icon: 'isax-award',        color: '#7B4F9E' },
  ];

  return (
    <LuxuryDashboardLayout>
      {/* ── Header ── */}
      <div className="lx-dashboard-welcome">
        <div className="welcome-text">
          <p className="welcome-greeting">E-Leaders</p>
          <h4>Analytique de la plateforme</h4>
          <p>Vue d'ensemble des données de formation et d'inscription.</p>
        </div>
        <div className="btn-group">
          {(['week', 'month', 'quarter', 'year'] as Period[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`lx-btn lx-btn-sm ${period === p ? 'lx-btn-gold' : 'lx-btn-outline'}`}
              style={{ minWidth: 90 }}
            >
              {periodLabels[p]}
            </button>
          ))}
        </div>
      </div>

      {isLoading || analyticsLoading ? (
        <div className="d-flex justify-content-center py-5"><Spin size="large" /></div>
      ) : (
        <>
          {/* ── Stat Cards ── */}
          <div className="row g-4 mb-4">
            {statCards.map((s, i) => (
              <div key={i} className="col-md-6 col-xl-3">
                <div className="lx-stat-card">
                  <div className="stat-icon" style={{ background: `${s.color}18`, color: s.color }}>
                    <i className={`isax ${s.icon}`} />
                  </div>
                  <div className="stat-info">
                    <p className="stat-label">{s.label}</p>
                    <h3 className="stat-value">{s.value.toLocaleString()}</h3>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ── Row 1: Prefecture chart + Role donut ── */}
          <div className="row g-4 mb-4">
            <div className="col-lg-7">
              <div className="lx-card h-100">
                <div className="lx-card-header">
                  <h6>Apprenants par préfecture</h6>
                </div>
                <div className="lx-card-body" style={{ paddingTop: 8 }}>
                  {prefLabels.length ? (
                    <ReactApexChart options={prefectureOptions} series={prefectureSeries} type="bar" height={280} />
                  ) : (
                    <div className="lx-empty-state">
                      <div className="empty-icon"><i className="isax isax-location" /></div>
                      <p>Aucune donnée de préfecture disponible.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="lx-card h-100">
                <div className="lx-card-header">
                  <h6>Répartition par rôle</h6>
                </div>
                <div className="lx-card-body" style={{ paddingTop: 8 }}>
                  {roleSeries.some((v) => v > 0) ? (
                    <ReactApexChart options={roleOptions} series={roleSeries} type="donut" height={240} />
                  ) : (
                    <div className="lx-empty-state">
                      <div className="empty-icon"><i className="isax isax-profile-2user" /></div>
                      <p>Aucune donnée disponible.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ── Row 2: Enrollment Trends ── */}
          <div className="lx-card mb-4">
            <div className="lx-card-header">
              <h6>Tendance des inscriptions (12 derniers mois)</h6>
            </div>
            <div className="lx-card-body" style={{ paddingTop: 8 }}>
              {enrollMonths.length ? (
                <ReactApexChart options={enrollOptions} series={enrollSeries} type="area" height={240} />
              ) : (
                <div className="lx-empty-state">
                  <div className="empty-icon"><i className="isax isax-chart" /></div>
                  <p>Aucune donnée d'inscription disponible.</p>
                </div>
              )}
            </div>
          </div>

          {/* ── Row 3: Top Courses ── */}
          {dashboard?.topCourses && dashboard.topCourses.length > 0 && (
            <div className="lx-card">
              <div className="lx-card-header">
                <h6>Formations les plus suivies</h6>
              </div>
              <div className="lx-card-body" style={{ padding: 0 }}>
                <table className="lx-table">
                  <thead>
                    <tr>
                      <th>Formation</th>
                      <th style={{ textAlign: 'center' }}>Inscrits</th>
                      <th style={{ textAlign: 'right' }}>Note moyenne</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.topCourses.map((c, i) => (
                      <tr key={i}>
                        <td style={{ fontWeight: 600, fontSize: 13.5, color: 'var(--lx-brown)' }}>
                          {c.course?.title || '—'}
                        </td>
                        <td style={{ textAlign: 'center' }}>{c.enrollmentsCount}</td>
                        <td style={{ textAlign: 'right', fontWeight: 700, color: '#F2A626' }}>
                          ★ {c.averageRating?.toFixed(1) ?? '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </LuxuryDashboardLayout>
  );
};

export default AdminAnalytics;
