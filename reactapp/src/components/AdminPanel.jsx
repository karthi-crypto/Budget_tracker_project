import { useState, useEffect } from 'react';
import { useAuth, ROLES } from './AuthProvider';
import { getUsers, getAuditLogs, getTransactions, getAccounts, getBudgets, deleteUser, updateUser } from '../utils/api';
import './AdminPanel.css';

function AdminPanel() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalTransactions: 0,
    totalAccounts: 0,
    totalBudgets: 0,
    activeUsers: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [usersRes, logsRes, transRes, accRes, budgetRes] = await Promise.all([
        getUsers(),
        getAuditLogs(),
        getTransactions(),
        getAccounts(),
        getBudgets()
      ]);
      
      setUsers(usersRes.data || []);
      setAuditLogs(logsRes.data || []);
      
      setStats({
        totalUsers: (usersRes.data || []).length,
        totalTransactions: (transRes.data || []).length,
        totalAccounts: (accRes.data || []).length,
        totalBudgets: (budgetRes.data || []).length,
        activeUsers: (usersRes.data || []).filter(u => u.isActive !== false).length
      });
    } catch (err) {
      console.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        await deleteUser(userId);
        loadData();
      } catch (err) {
        alert('Failed to delete user');
      }
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await updateUser(userId, { role: newRole });
      loadData();
    } catch (err) {
      alert('Failed to update user role');
    }
  };

  const getRoleBadgeClass = (role) => {
    switch (role) {
      case 'ADMIN': return 'role-admin';
      case 'PRIMARY_USER': return 'role-primary';
      case 'FAMILY_MEMBER': return 'role-family';
      case 'FINANCIAL_ADVISOR': return 'role-advisor';
      case 'DEPENDENT_USER': return 'role-dependent';
      default: return 'role-guest';
    }
  };

  if (loading) {
    return <div className="admin-loading">Loading admin panel...</div>;
  }

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>Admin Panel</h1>
        <p>Welcome, {user?.firstName || user?.username}!</p>
      </div>

      {/* Stats Cards */}
      <div className="admin-stats">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-info">
            <div className="stat-value">{stats.totalUsers}</div>
            <div className="stat-label">Total Users</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <div className="stat-value">{stats.activeUsers}</div>
            <div className="stat-label">Active Users</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💳</div>
          <div className="stat-info">
            <div className="stat-value">{stats.totalTransactions}</div>
            <div className="stat-label">Transactions</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏦</div>
          <div className="stat-info">
            <div className="stat-value">{stats.totalAccounts}</div>
            <div className="stat-label">Accounts</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-info">
            <div className="stat-value">{stats.totalBudgets}</div>
            <div className="stat-label">Budgets</div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="admin-tabs">
        <button 
          className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          👥 User Management
        </button>
        <button 
          className={`tab-btn ${activeTab === 'audit' ? 'active' : ''}`}
          onClick={() => setActiveTab('audit')}
        >
          📋 Audit Logs
        </button>
        <button 
          className={`tab-btn ${activeTab === 'system' ? 'active' : ''}`}
          onClick={() => setActiveTab('system')}
        >
          ⚙️ System Info
        </button>
      </div>

      {/* Tab Content */}
      <div className="admin-content">
        {activeTab === 'users' && (
          <div className="users-section">
            <div className="section-header">
              <h2>User Management</h2>
              <span className="user-count">{users.length} users</span>
            </div>
            
            <div className="users-table-container">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td>{u.id}</td>
                      <td>{u.username}</td>
                      <td>{u.email || 'N/A'}</td>
                      <td>
                        <span className={`role-badge ${getRoleBadgeClass(u.role)}`}>
                          {u.role?.replace('_', ' ')}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${u.isActive !== false ? 'active' : 'inactive'}`}>
                          {u.isActive !== false ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}</td>
                      <td>
                        <div className="action-buttons">
                          {u.id !== user?.id && (
                            <>
                              <button 
                                className="btn-delete"
                                onClick={() => handleDeleteUser(u.id)}
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {users.length === 0 && (
                <div className="empty-state">
                  <p>No users found</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'audit' && (
          <div className="audit-section">
            <div className="section-header">
              <h2>Audit Logs</h2>
              <span className="log-count">{auditLogs.length} entries</span>
            </div>
            
            <div className="audit-logs-container">
              {auditLogs.length === 0 ? (
                <div className="empty-state">
                  <p>No audit logs available</p>
                </div>
              ) : (
                <div className="audit-list">
                  {auditLogs.map((log, idx) => (
                    <div key={idx} className="audit-item">
                      <div className="audit-icon">
                        {log.action?.includes('CREATE') ? '➕' : 
                         log.action?.includes('UPDATE') ? '✏️' : 
                         log.action?.includes('DELETE') ? '🗑️' : '📝'}
                      </div>
                      <div className="audit-content">
                        <div className="audit-action">{log.action || 'Unknown Action'}</div>
                        <div className="audit-details">
                          {log.entityType && <span className="entity-type">{log.entityType}</span>}
                          {log.entityId && <span className="entity-id">ID: {log.entityId}</span>}
                        </div>
                        {log.description && <div className="audit-description">{log.description}</div>}
                      </div>
                      <div className="audit-timestamp">
                        {log.timestamp ? new Date(log.timestamp).toLocaleString() : 'N/A'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'system' && (
          <div className="system-section">
            <div className="section-header">
              <h2>System Information</h2>
            </div>
            
            <div className="system-info-grid">
              <div className="system-card">
                <h3>Application Info</h3>
                <div className="info-row">
                  <span className="info-label">Application Name:</span>
                  <span className="info-value">Personal Budget Tracker</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Version:</span>
                  <span className="info-value">1.0.0</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Environment:</span>
                  <span className="info-value">Development</span>
                </div>
              </div>
              
              <div className="system-card">
                <h3>Current Admin</h3>
                <div className="info-row">
                  <span className="info-label">Username:</span>
                  <span className="info-value">{user?.username}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Role:</span>
                  <span className="info-value">{user?.role}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Email:</span>
                  <span className="info-value">{user?.email || 'N/A'}</span>
                </div>
              </div>
              
              <div className="system-card">
                <h3>Database Status</h3>
                <div className="info-row">
                  <span className="info-label">Status:</span>
                  <span className="info-value status-connected">● Connected</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Type:</span>
                  <span className="info-value">H2 Database</span>
                </div>
              </div>
              
              <div className="system-card">
                <h3>API Endpoints</h3>
                <div className="info-row">
                  <span className="info-label">Backend URL:</span>
                  <span className="info-value">http://localhost:8888</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Frontend URL:</span>
                  <span className="info-value">http://localhost:3000</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminPanel;
