/* ═══════════════════════════════════════════════════════════════════════════
   CHURN PREDICTION PLATFORM — App Shell / Layout Component
   ═══════════════════════════════════════════════════════════════════════════ */

import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  HiOutlineChartBar,
  HiOutlineDocumentText,
  HiOutlineCog,
  HiOutlineLogout,
  HiOutlineUser,
  HiOutlineMenu,
  HiOutlineX,
  HiOutlineSparkles,
  HiOutlineHome,
} from 'react-icons/hi';
import './Layout.css';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { path: '/dashboard',  label: 'Dashboard',   icon: HiOutlineHome },
    { path: '/predict',    label: 'Predict',      icon: HiOutlineSparkles },
    { path: '/history',    label: 'History',       icon: HiOutlineDocumentText },
    { path: '/metrics',    label: 'Model Metrics', icon: HiOutlineChartBar },
    { path: '/settings',   label: 'Settings',      icon: HiOutlineCog },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="layout">
      {/* ── Sidebar ── */}
      <aside className={`sidebar ${sidebarOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__header">
          <div className="sidebar__logo">
            <div className="sidebar__logo-icon">
              <HiOutlineSparkles />
            </div>
            <div className="sidebar__logo-text">
              <span className="sidebar__brand">ChurnAI</span>
              <span className="sidebar__version">v2.0</span>
            </div>
          </div>
          <button
            className="sidebar__close btn-icon"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <HiOutlineX />
          </button>
        </div>

        <nav className="sidebar__nav">
          {navItems.map(({ path, label, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              className={`sidebar__link ${
                location.pathname === path ? 'sidebar__link--active' : ''
              }`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon className="sidebar__link-icon" />
              <span>{label}</span>
              {location.pathname === path && (
                <div className="sidebar__link-indicator" />
              )}
            </Link>
          ))}
        </nav>

        <div className="sidebar__footer">
          <div className="sidebar__user">
            <div className="sidebar__avatar">
              {user?.username?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="sidebar__user-info">
              <span className="sidebar__username">{user?.username}</span>
              <span className="sidebar__email">{user?.email}</span>
            </div>
          </div>
          <button onClick={handleLogout} className="sidebar__logout" title="Logout">
            <HiOutlineLogout />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="main-content">
        <header className="topbar">
          <button
            className="topbar__menu btn-icon"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <HiOutlineMenu />
          </button>
          <div className="topbar__breadcrumb">
            {navItems.find(n => n.path === location.pathname)?.label || 'Page'}
          </div>
          <div className="topbar__right">
            <div className="topbar__user-badge">
              <HiOutlineUser />
              <span>{user?.username}</span>
            </div>
          </div>
        </header>

        <div className="main-content__body">
          {children}
        </div>
      </main>

      {/* ── Mobile Overlay ── */}
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
