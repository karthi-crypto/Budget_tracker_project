import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthProvider';
import {
  FiGrid, FiHome, FiRepeat, FiPieChart, FiTarget,
  FiBarChart2, FiShield, FiLogOut, FiMenu, FiX,
  FiCreditCard, FiTag, FiChevronRight, FiBell
} from 'react-icons/fi';
import './AppLayout.css';

const navItems = [
  { path: '/homepage', label: 'Home', icon: FiHome },
  { path: '/dashboard', label: 'Dashboard', icon: FiGrid },
  { path: '/transactions', label: 'Transactions', icon: FiRepeat },
  { path: '/accounts', label: 'Accounts', icon: FiCreditCard },
  { path: '/budgets', label: 'Budgets', icon: FiPieChart, permission: 'view_budgets' },
  { path: '/goals', label: 'Goals', icon: FiTarget, permission: 'view_goals' },
  { path: '/analytics', label: 'Analytics', icon: FiBarChart2, permission: 'view_analytics' },
  { path: '/categories', label: 'Categories', icon: FiTag },
];

function AppLayout({ children }) {
  const { user, logout, hasPermission } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const visibleItems = navItems.filter(item =>
    !item.permission || hasPermission(item.permission) || hasPermission('view_all')
  );

  const SidebarContent = () => (
    <div className="sidebar-inner">
      <div className="sidebar-logo">
        <div className="logo-icon">S</div>
        <div>
          <div className="logo-name">SmartBudget</div>
          <div className="logo-tag">AI Finance</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {visibleItems.map(({ path, label, icon: Icon }) => (
          <Link
            key={path}
            to={path}
            className={`nav-item ${location.pathname === path ? 'active' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            <Icon size={17} />
            <span>{label}</span>
            {location.pathname === path && <FiChevronRight size={14} className="nav-arrow" />}
          </Link>
        ))}

        {hasPermission('admin_access') && (
          <Link
            to="/admin"
            className={`nav-item admin-item ${location.pathname === '/admin' ? 'active' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            <FiShield size={17} />
            <span>Admin Panel</span>
          </Link>
        )}
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">
            {(user?.firstName?.[0] || user?.username?.[0] || 'U').toUpperCase()}
          </div>
          <div className="user-details">
            <div className="user-name">{user?.firstName} {user?.lastName}</div>
            <div className="user-role">{user?.role?.replace(/_/g, ' ')}</div>
          </div>
        </div>
        <button className="logout-btn" onClick={handleLogout} title="Logout">
          <FiLogOut size={16} />
        </button>
      </div>
    </div>
  );

  return (
    <div className="app-layout">
      {/* Desktop Sidebar */}
      <aside className="sidebar desktop-sidebar">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="mobile-overlay" onClick={() => setSidebarOpen(false)}>
          <aside className="sidebar mobile-sidebar" onClick={e => e.stopPropagation()}>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="main-wrapper">
        {/* Top Bar */}
        <header className="topbar">
          <button className="menu-btn" onClick={() => setSidebarOpen(true)}>
            <FiMenu size={20} />
          </button>
          <div className="topbar-title">
            {navItems.find(i => i.path === location.pathname)?.label || 'SmartBudget AI'}
          </div>
          <div className="topbar-right">
            <button className="icon-btn" title="Notifications">
              <FiBell size={18} />
            </button>
            <div className="topbar-avatar">
              {(user?.firstName?.[0] || 'U').toUpperCase()}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
