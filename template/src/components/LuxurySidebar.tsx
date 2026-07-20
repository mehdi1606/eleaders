import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../core/redux/hooks';
import { logout } from '../core/redux/authSlice';
import { all_routes } from '../feature-module/router/all_routes';
import { getFileUrl } from '../environment';

interface SidebarItem {
  title: string;
  icon: string;
  route: string;
  subRoute?: string;
}

interface SidebarGroup {
  label: string;
  items: SidebarItem[];
}

interface LuxurySidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const LuxurySidebar: React.FC<LuxurySidebarProps> = ({ collapsed, onToggle }) => {
  const { t } = useTranslation();
  const location  = useLocation();
  const dispatch  = useAppDispatch();
  const navigate  = useNavigate();
  const { user }  = useAppSelector((s) => s.auth);

  const handleLogout = async () => {
    await dispatch(logout());
    navigate(all_routes.homeone);
  };

  /* ─── Student navigation ── */
  const studentNav: SidebarGroup[] = [
    {
      label: t('sidebar.learning', 'Apprentissage'),
      items: [
        { title: t('sidebar.dashboard', 'Tableau de bord'),  icon: 'isax isax-category',     route: all_routes.studentDashboard },
        { title: t('sidebar.myCourses', 'Mes formations'),   icon: 'isax isax-book',          route: all_routes.studentCourses },
        { title: t('sidebar.conferences', 'Conférences Live'), icon: 'isax isax-video',       route: all_routes.conferences },
        { title: t('sidebar.myProfile', 'Mon profil'),       icon: 'isax isax-user',          route: all_routes.studentProfile },
        { title: t('sidebar.certificates', 'Certificats'),   icon: 'isax isax-medal',         route: all_routes.studentCertificates },
        { title: t('sidebar.wishlist', 'Favoris'),           icon: 'isax isax-heart',         route: all_routes.studentWishlist },
      ],
    },
    {
      label: t('sidebar.account', 'Compte'),
      items: [
        { title: t('sidebar.messages', 'Messages'),          icon: 'isax isax-messages-3',    route: all_routes.studentMessage },
        { title: t('sidebar.support', 'Support'),            icon: 'isax isax-ticket',        route: all_routes.studentTickets },
        { title: t('sidebar.settings', 'Paramètres'),        icon: 'isax isax-setting-2',     route: all_routes.studentSettings },
      ],
    },
  ];

  /* ─── Instructor navigation ── */
  const instructorNav: SidebarGroup[] = [
    {
      label: t('sidebar.teaching', 'Enseignement'),
      items: [
        { title: t('sidebar.dashboard', 'Tableau de bord'),      icon: 'isax isax-category',      route: all_routes.instructorDashboard },
        { title: t('sidebar.myCourses', 'Mes formations'),        icon: 'isax isax-book',           route: all_routes.instructorCourse },
        { title: t('sidebar.createCourse', 'Créer formation'),    icon: 'isax isax-add-circle',     route: all_routes.addNewCourse },
        { title: t('sidebar.assignments', 'Devoirs'),             icon: 'isax isax-clipboard-text', route: all_routes.instructorAssignment },
        { title: t('sidebar.conferences', 'Conférences Live'),    icon: 'isax isax-video',          route: all_routes.conferenceManage },
      ],
    },
    {
      label: t('sidebar.students', 'Apprenants'),
      items: [
        { title: t('sidebar.myProfile', 'Mon profil'),            icon: 'isax isax-user',          route: all_routes.instructorProfile },
        { title: t('sidebar.studentProgress', 'Progression'),     icon: 'isax isax-profile-2user', route: all_routes.studentsList },
        { title: t('sidebar.quizManagement', 'Quiz'),             icon: 'isax isax-award',         route: all_routes.instructorQuiz, subRoute: all_routes.instructorQA },
        { title: t('sidebar.certificates', 'Certificats'),        icon: 'isax isax-medal',         route: all_routes.instructorCertificate },
      ],
    },
    {
      label: t('sidebar.account', 'Compte'),
      items: [
        { title: t('sidebar.messages', 'Messages'),               icon: 'isax isax-messages-3',    route: all_routes.instructorMessage },
        { title: t('sidebar.settings', 'Paramètres'),             icon: 'isax isax-setting-2',     route: all_routes.instructorsettings },
      ],
    },
  ];

  /* ─── Chef de Matière navigation ── */
  const chefMatiereNav: SidebarGroup[] = [
    {
      label: t('sidebar.teaching', 'Enseignement'),
      items: [
        { title: t('sidebar.dashboard', 'Tableau de bord'),      icon: 'isax isax-category',      route: all_routes.instructorDashboard },
        { title: t('sidebar.myCourses', 'Mes formations'),        icon: 'isax isax-book',           route: all_routes.instructorCourse },
        { title: t('sidebar.createCourse', 'Créer formation'),    icon: 'isax isax-add-circle',     route: all_routes.addNewCourse },
        { title: t('sidebar.assignments', 'Devoirs'),             icon: 'isax isax-clipboard-text', route: all_routes.instructorAssignment },
        { title: t('sidebar.conferences', 'Conférences Live'),    icon: 'isax isax-video',          route: all_routes.conferenceManage },
      ],
    },
    {
      label: t('sidebar.approvals', 'Approbations'),
      items: [
        { title: t('sidebar.pendingApprovals', 'En attente'),     icon: 'isax isax-clock',          route: all_routes.chefPendingCourses },
        { title: t('sidebar.categories', 'Catégories'),           icon: 'isax isax-folder-2',       route: all_routes.adminCategories },
      ],
    },
    {
      label: t('sidebar.students', 'Apprenants'),
      items: [
        { title: t('sidebar.myProfile', 'Mon profil'),            icon: 'isax isax-user',          route: all_routes.instructorProfile },
        { title: t('sidebar.studentProgress', 'Progression'),     icon: 'isax isax-profile-2user', route: all_routes.studentsList },
        { title: t('sidebar.quizManagement', 'Quiz'),             icon: 'isax isax-award',         route: all_routes.instructorQuiz, subRoute: all_routes.instructorQA },
        { title: t('sidebar.certificates', 'Certificats'),        icon: 'isax isax-medal',         route: all_routes.instructorCertificate },
      ],
    },
    {
      label: t('sidebar.account', 'Compte'),
      items: [
        { title: t('sidebar.messages', 'Messages'),               icon: 'isax isax-messages-3',    route: all_routes.instructorMessage },
        { title: t('sidebar.settings', 'Paramètres'),             icon: 'isax isax-setting-2',     route: all_routes.instructorsettings },
      ],
    },
  ];

  /* ─── Coordinateur navigation ── */
  const coordinateurNav: SidebarGroup[] = [
    {
      label: t('sidebar.validation', 'Validation'),
      items: [
        { title: t('sidebar.studentValidation', 'Dossiers étudiants'), icon: 'isax isax-people',    route: all_routes.coordinatorStudents },
      ],
    },
    {
      label: t('sidebar.account', 'Compte'),
      items: [
        { title: t('sidebar.settings', 'Paramètres'),                  icon: 'isax isax-setting-2', route: all_routes.studentSettings },
      ],
    },
  ];

  /* ─── Chef de Projet navigation ── */
  const chefProjetNav: SidebarGroup[] = [
    {
      label: t('sidebar.supervision', 'Supervision'),
      items: [
        { title: t('sidebar.allStudents', 'Tous les dossiers'),         icon: 'isax isax-people',    route: all_routes.coordinatorStudents },
      ],
    },
    {
      label: t('sidebar.account', 'Compte'),
      items: [
        { title: t('sidebar.settings', 'Paramètres'),                   icon: 'isax isax-setting-2', route: all_routes.studentSettings },
      ],
    },
  ];

  /* ─── Admin navigation ── */
  const adminNav: SidebarGroup[] = [
    {
      label: t('sidebar.overview', 'Vue d\'ensemble'),
      items: [
        { title: t('sidebar.dashboard', 'Tableau de bord'),             icon: 'isax isax-category',     route: all_routes.adminDashboard },
      ],
    },
    {
      label: t('sidebar.management', 'Gestion'),
      items: [
        { title: t('sidebar.manageUsers', 'Utilisateurs'),              icon: 'isax isax-people',       route: all_routes.adminUsers },
        { title: t('sidebar.manageCourses', 'Formations'),              icon: 'isax isax-book',         route: all_routes.adminCourses },
        { title: t('sidebar.conferences', 'Conférences Live'),          icon: 'isax isax-video',        route: all_routes.conferenceManage },
        { title: t('sidebar.pendingApprovals', 'En attente'),           icon: 'isax isax-clock',        route: all_routes.adminPendingCourses },
        { title: t('sidebar.categories', 'Catégories'),                 icon: 'isax isax-folder-2',     route: all_routes.adminCategories },
        { title: t('sidebar.prefectures', 'Préfectures'),               icon: 'isax isax-location',     route: all_routes.adminPrefectures },
      ],
    },
    {
      label: t('sidebar.analytics', 'Analytique'),
      items: [
        { title: t('sidebar.analytics', 'Analytique'),                  icon: 'isax isax-chart-2',      route: all_routes.adminAnalytics },
        { title: t('sidebar.reports', 'Rapports'),                      icon: 'isax isax-document-text',route: all_routes.adminReports },
      ],
    },
    {
      label: t('sidebar.account', 'Compte'),
      items: [
        { title: t('sidebar.supportTickets', 'Tickets support'),        icon: 'isax isax-ticket',       route: all_routes.adminTickets },
        { title: t('sidebar.siteSettings', 'Paramètres'),               icon: 'isax isax-setting-2',    route: all_routes.adminSettings },
      ],
    },
  ];

  const getNavGroups = (): SidebarGroup[] => {
    switch (user?.role) {
      case 'ADMIN':           return adminNav;
      case 'INSTRUCTOR':      return instructorNav;
      case 'CHEF_DE_MATIERE': return chefMatiereNav;
      case 'COORDINATEUR':    return coordinateurNav;
      case 'CHEF_DE_PROJET':  return chefProjetNav;
      default:                return studentNav;
    }
  };

  const allDashRoutes = [
    all_routes.studentDashboard,
    all_routes.instructorDashboard,
    all_routes.adminDashboard,
    all_routes.coordinatorStudents,
  ];

  const isActive = (item: SidebarItem): boolean => {
    if (location.pathname === item.route) return true;
    if (item.subRoute && location.pathname === item.subRoute) return true;
    if (!allDashRoutes.includes(item.route) && location.pathname.startsWith(item.route)) return true;
    return false;
  };

  const getRoleColor = () => {
    switch (user?.role) {
      case 'ADMIN':           return '#4E7D2C';
      case 'INSTRUCTOR':      return '#2F6F8F';
      case 'CHEF_DE_MATIERE': return '#2F6F8F';
      case 'COORDINATEUR':    return '#7B4F9E';
      case 'CHEF_DE_PROJET':  return '#C0392B';
      default:                return '#7CB342';
    }
  };

  const getRoleLabel = () => {
    switch (user?.role) {
      case 'ADMIN':           return t('common.admin', 'Administrateur');
      case 'INSTRUCTOR':      return t('common.instructor', 'Formateur');
      case 'CHEF_DE_MATIERE': return t('common.chefMatiere', 'Chef de Matière');
      case 'COORDINATEUR':    return t('common.coordinateur', 'Coordinateur');
      case 'CHEF_DE_PROJET':  return t('common.chefProjet', 'Chef de Projet');
      default:                return t('common.student', 'Apprenant');
    }
  };

  const roleColor = getRoleColor();
  const initials  = (user?.fullName || 'U').split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  const avatarSrc = user?.avatarUrl ? (getFileUrl(user.avatarUrl) ?? user.avatarUrl) : null;

  return (
    <aside className={`luxury-sidebar${collapsed ? ' collapsed' : ''}`}>
      {/* Desktop collapse toggle */}
      <button
        className="sidebar-toggle-btn"
        onClick={onToggle}
        title={collapsed ? t('sidebar.expand', 'Développer') : t('sidebar.collapse', 'Réduire')}
      >
        <i className={`isax isax-arrow-${collapsed ? 'right' : 'left'}-1`} />
      </button>

      {/* ── User profile area ── */}
      <div className="sidebar-profile">
        {avatarSrc ? (
          <img
            src={avatarSrc}
            alt={user?.fullName}
            style={{
              width: collapsed ? 36 : 48,
              height: collapsed ? 36 : 48,
              borderRadius: '50%',
              objectFit: 'cover',
              border: `2px solid ${roleColor}`,
              flexShrink: 0,
            }}
          />
        ) : (
          <div
            style={{
              width: collapsed ? 36 : 48,
              height: collapsed ? 36 : 48,
              borderRadius: '50%',
              background: `${roleColor}22`,
              border: `2px solid ${roleColor}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: collapsed ? 12 : 15,
              fontWeight: 700,
              color: roleColor,
              flexShrink: 0,
            }}
          >
            {initials}
          </div>
        )}

        {!collapsed && (
          <div className="sidebar-user-info">
            <h6>{user?.fullName || 'Utilisateur'}</h6>
            <span className="role-badge" style={{ background: `${roleColor}18`, color: roleColor }}>
              {getRoleLabel()}
            </span>
          </div>
        )}
      </div>

      {/* ── Navigation groups ── */}
      <nav className="sidebar-nav">
        {getNavGroups().map((group, gi) => (
          <div key={gi} className="sidebar-group">
            {!collapsed && <p className="sidebar-group-label">{group.label}</p>}
            <ul>
              {group.items.map((item, ii) => (
                <li key={ii}>
                  <Link
                    to={item.route}
                    className={`sidebar-link${isActive(item) ? ' active' : ''}`}
                    title={collapsed ? item.title : undefined}
                  >
                    <i className={item.icon} />
                    {!collapsed && <span>{item.title}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* ── Footer: logout ── */}
      <div className="sidebar-footer">
        <button
          className="sidebar-link logout-link"
          onClick={handleLogout}
          title={collapsed ? t('nav.logout', 'Déconnexion') : undefined}
          style={{ background: 'none', cursor: 'pointer' }}
        >
          <i className="isax isax-logout" />
          {!collapsed && <span>{t('nav.logout', 'Déconnexion')}</span>}
        </button>
      </div>
    </aside>
  );
};

export default LuxurySidebar;
