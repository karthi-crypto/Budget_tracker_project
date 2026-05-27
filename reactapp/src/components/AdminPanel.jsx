import { useState, useEffect } from 'react';
import { useAuth } from './AuthProvider';
import { getUsers, getAuditLogs, getTransactions, getAccounts, getBudgets, deleteUser } from '../utils/api';
import { FiUsers, FiActivity, FiServer, FiTrash2, FiShield } from 'react-icons/fi';

function AdminPanel() {
  const { user } = useAuth();
  const [tab, setTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [stats, setStats] = useState({ users: 0, transactions: 0, accounts: 0, budgets: 0 });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  useEffect(() => {
    Promise.all([getUsers(), getAuditLogs(), getTransactions(), getAccounts(), getBudgets()])
      .then(([uRes, lRes, tRes, aRes, bRes]) => {
        setUsers(uRes.data || []);
        setAuditLogs(lRes.data || []);
        setStats({ users: (uRes.data || []).length, transactions: (tRes.data || []).length, accounts: (aRes.data || []).length, budgets: (bRes.data || []).length });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (uid) => {
    if (!window.confirm('Delete this user?')) return;
    try { await deleteUser(uid); setUsers(u => u.filter(x => x.id !== uid)); showToast('User deleted'); }
    catch { showToast('Failed to delete user', 'error'); }
  };

  const ROLE_COLORS = { PRIMARY_USER: 'var(--accent)', FAMILY_MEMBER: 'var(--green)', FINANCIAL_ADVISOR: 'var(--blue)', DEPENDENT_USER: 'var(--yellow)' };

  if (loading) return <div className="loading-screen"><div className="spinner" /><span>Loading...</span></div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {toast && <div className="toast-container"><div className={`toast toast-${toast.type}`}>{toast.msg}</div></div>}

      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Panel</h1>
          <p className="page-subtitle">System management and oversight</p>
        </div>
        <span className="badge badge-purple"><FiShield size={12} /> Admin</span>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {[
          { label: 'Total Users', value: stats.users, color: 'var(--accent)', icon: FiUsers },
          { label: 'Transactions', value: stats.transactions, color: 'var(--green)', icon: FiActivity },
          { label: 'Accounts', value: stats.accounts, color: 'var(--blue)', icon: FiServer },
          { label: 'Budgets', value: stats.budgets, color: 'var(--yellow)', icon: FiShield },
        ].map(({ label, value, color, icon: Icon }) => (
          <div key={label} className="stat-card">
            <div className="stat-icon" style={{ background: `${color}20`, color }}><Icon size={18} /></div>
            <div className="stat-info">
              <div className="stat-label">{label}</div>
              <div className="stat-value" style={{ color, fontSize: '1.5rem' }}>{value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0' }}>
        {[{ id: 'users', label: 'Users', icon: FiUsers }, { id: 'audit', label: 'Audit Logs', icon: FiActivity }, { id: 'system', label: 'System', icon: FiServer }].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.6rem 1rem', background: 'none', border: 'none', borderBottom: tab === t.id ? '2px solid var(--accent)' : '2px solid transparent', color: tab === t.id ? 'var(--accent2)' : 'var(--text2)', fontWeight: tab === t.id ? 600 : 500, cursor: 'pointer', fontSize: '0.875rem', marginBottom: '-1px', transition: 'all 0.2s' }}>
            <t.icon size={14} /> {t.label}
          </button>
        ))}
      </div>

      {/* Users Tab */}
      {tab === 'users' && (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th><th>Name</th><th>Username</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td style={{ color: 'var(--text3)' }}>{u.id}</td>
                    <td style={{ fontWeight: 500 }}>{u.firstName} {u.lastName}</td>
                    <td style={{ color: 'var(--text2)' }}>{u.username}</td>
                    <td style={{ color: 'var(--text2)', fontSize: '0.8rem' }}>{u.email || '—'}</td>
                    <td>
                      <span className="badge" style={{ background: `${ROLE_COLORS[u.role] || 'var(--accent)'}20`, color: ROLE_COLORS[u.role] || 'var(--accent)' }}>
                        {u.role?.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td><span className={`badge ${u.active !== false ? 'badge-green' : 'badge-red'}`}>{u.active !== false ? 'Active' : 'Inactive'}</span></td>
                    <td>
                      {u.id !== user?.id && (
                        <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(u.id)} title="Delete user">
                          <FiTrash2 size={13} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && <div className="empty-state"><p>No users found</p></div>}
          </div>
        </div>
      )}

      {/* Audit Tab */}
      {tab === 'audit' && (
        <div className="card">
          {auditLogs.length === 0 ? (
            <div className="empty-state"><p>No audit logs available</p></div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {auditLogs.slice(0, 50).map((log, i) => (
                <div key={i} style={{ display: 'flex', gap: '1rem', padding: '0.75rem', background: 'var(--bg2)', borderRadius: 'var(--radius-sm)', alignItems: 'center' }}>
                  <span className="badge badge-accent">{log.action || 'ACTION'}</span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text2)', flex: 1 }}>{log.description || log.entityType || '—'}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text3)' }}>{log.timestamp ? new Date(log.timestamp).toLocaleString() : '—'}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* System Tab */}
      {tab === 'system' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
          {[
            { title: 'Application', items: [['Name', 'SmartBudget AI'], ['Version', '2.0.0'], ['Environment', 'Development']] },
            { title: 'Current Admin', items: [['Username', user?.username], ['Role', user?.role], ['Email', user?.email || '—']] },
            { title: 'Database', items: [['Status', '● Connected'], ['Type', 'H2 In-Memory'], ['ORM', 'Spring Data JPA']] },
            { title: 'API', items: [['Backend', 'http://localhost:8888'], ['Frontend', 'http://localhost:3000'], ['Auth', 'JWT Bearer']] },
          ].map(({ title, items }) => (
            <div key={title} className="card">
              <h3 style={{ marginBottom: '1rem' }}>{title}</h3>
              {items.map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--text3)' }}>{k}</span>
                  <span style={{ color: k === 'Status' ? 'var(--green)' : 'var(--text)', fontWeight: 500 }}>{v}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminPanel;
