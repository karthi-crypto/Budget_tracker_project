import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaCoins, FaHome, FaExchangeAlt, FaWallet, FaBullseye, FaChartBar, FaUserCircle, FaTags } from 'react-icons/fa';
import { useAuth } from './AuthProvider';
import './TopNav.css';

function TopNav() {
  const { user, logout, hasPermission } = useAuth();
  const location = useLocation();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const navItems = [
    { path: '/homepage', label: 'Home', icon: <FaHome /> },
    { path: '/dashboard', label: 'Dashboard', icon: <FaChartBar /> },
    { path: '/accounts', label: 'Accounts', icon: <FaWallet /> },
    { path: '/categories', label: 'Categories', icon: <FaTags /> },
    { path: '/transactions', label: 'Transactions', icon: <FaExchangeAlt /> },
    { path: '/budgets', label: 'Budgets', icon: <FaWallet /> },
    { path: '/goals', label: 'Goals', icon: <FaBullseye /> },
    { path: '/analytics', label: 'Analytics', icon: <FaChartBar /> }
  ];

  const adminNavItems = [
    { path: '/admin', label: 'Admin Panel',permission: 'admin_access' }
  ];



  const handleUserMenuToggle = () => {
    setShowUserMenu(!showUserMenu);
  };

  const handleLogout = () => {
    setShowUserMenu(false);
    logout();
  };

  return (
    <header className="topnav">
      <div className="topnav-container">
        <div className="logo-container">
          <FaCoins className="nav-link-icon" style={{ color: 'white' }} />
          <Link to={user ? "/dashboard" : "/"} className="logo-text">
            Budget Tracker
          </Link>
        </div>
        
        {user && (
          <nav className="nav-links">
            {navItems.map(item => (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
              >
                <span className="nav-link-icon">{item.icon}</span>
                {item.label}
              </Link>
            ))}
            {adminNavItems.map(item => 
              hasPermission(item.permission) && (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`nav-link admin-link ${location.pathname === item.path ? 'active' : ''}`}
                >
                  <span className="nav-link-icon">{item.icon}</span>
                  {item.label}
                </Link>
              )
            )}
          </nav>
        )}
        
        <div className="user-section">
          {user ? (
            <>
              <span className="user-name">
                {user.firstName || user.username}
              </span>
              
              <div className="user-menu">
                <button className="user-button" onClick={handleUserMenuToggle}>
                  <FaUserCircle size={22} />
                </button>
                
                {showUserMenu && (
                  <div className="user-dropdown">
                    <div className="user-dropdown-item" disabled>
                      {user.firstName} {user.lastName}
                    </div>
                    <button className="user-dropdown-item" onClick={handleLogout}>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="auth-button login">
                Login
              </Link>
              <Link to="/signup" className="auth-button signup">
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
export default TopNav;