import React, { createContext, useContext, useState, useEffect } from 'react';
import { getMe } from '../utils/api';

export const ROLES = {
  PRIMARY_USER: 'PRIMARY_USER',
  FAMILY_MEMBER: 'FAMILY_MEMBER',
  FINANCIAL_ADVISOR: 'FINANCIAL_ADVISOR',
  DEPENDENT_USER: 'DEPENDENT_USER'
};

const ROLE_PERMISSIONS = {
  [ROLES.PRIMARY_USER]: ['view_all', 'edit_all', 'admin_access', 'view_budgets', 'view_goals', 'view_analytics', 'add_transactions'],
  [ROLES.FAMILY_MEMBER]: ['view_shared', 'edit_shared', 'view_budgets', 'add_transactions'],
  [ROLES.FINANCIAL_ADVISOR]: ['view_all'],
  [ROLES.DEPENDENT_USER]: ['view_limited', 'add_transactions']
};

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('pbt_token');
    if (token) {
      getMe(token)
        .then(response => {
          setUser(response.data);
        })
        .catch(() => {
          localStorage.removeItem('pbt_token');
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const login = (userData, token) => {
    localStorage.setItem('pbt_token', token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('pbt_token');
    setUser(null);
  };

  const hasPermission = (permission) => {
    if (!user || !user.role) return false;
    const userPermissions = ROLE_PERMISSIONS[user.role] || [];
    return userPermissions.includes(permission);
  };

  const value = {
    user,
    login,
    logout,
    hasPermission,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;