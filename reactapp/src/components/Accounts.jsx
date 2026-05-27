import { useState, useEffect, useCallback } from 'react';
import { useAuth, ROLES } from './AuthProvider';
import { getAccounts, createAccount, updateAccount, deleteAccount } from '../utils/api';
import { FiPlus, FiEdit2, FiTrash2, FiCreditCard } from 'react-icons/fi';

const EMPTY_FORM = { accountName: '', accountType: 'SAVINGS', balance: '', currency: 'INR' };

const TYPE_COLORS = {
  SAVINGS: 'var(--green)', CHECKING: 'var(--blue)', CREDIT_CARD: 'var(--red)',
  INVESTMENT: 'var(--purple)', CASH: 'var(--yellow)'
};

function Accounts() {
  const { user, hasPermission } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const loadAccounts = useCallback(() => {
    getAccounts().then(r => setAccounts(r.data || [])).catch(console.error).finally(() => setLoading(false));
  }, []);

  useEffect(() => { loadAccounts(); }, [loadAccounts]);

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setShowForm(true); };
  const openEdit = (a) => { setEditing(a); setForm({ accountName: a.accountName, accountType: a.accountType, balance: a.balance, currency: a.currency || 'INR' }); setShowForm(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = { ...form, balance: parseFloat(form.balance) };
      if (editing) { await updateAccount(editing.id, { ...data, id: editing.id }); showToast('Account updated'); }
      else { await createAccount(data); showToast('Account created'); }
      setShowForm(false); loadAccounts();
    } catch { showToast('Failed to save account', 'error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this account?')) return;
    try { await deleteAccount(id); showToast('Account deleted'); loadAccounts(); }
    catch { showToast('Failed to delete', 'error'); }
  };

  const canManage = () => hasPermission('edit_all') || user?.role === ROLES.PRIMARY_USER;
  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
  const totalBalance = accounts.reduce((s, a) => s + (a.balance || 0), 0);

  if (loading) return <div className="loading-screen"><div className="spinner" /><span>Loading...</span></div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {toast && <div className="toast-container"><div className={`toast toast-${toast.type}`}>{toast.msg}</div></div>}

      <div className="page-header">
        <div>
          <h1 className="page-title">Accounts</h1>
          <p className="page-subtitle">Manage your financial accounts</p>
        </div>
        {canManage() && <button className="btn btn-primary" onClick={openAdd}><FiPlus size={16} /> Add Account</button>}
      </div>

      {/* Net Worth Card */}
      <div className="card" style={{ background: 'linear-gradient(135deg, var(--accent) 0%, var(--purple) 100%)', border: 'none' }}>
        <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', marginBottom: '0.5rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Net Worth</div>
        <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>{fmt(totalBalance)}</div>
        <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)', marginTop: '0.5rem' }}>{accounts.length} accounts</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
        {accounts.map(a => {
          const color = TYPE_COLORS[a.accountType] || 'var(--accent)';
          return (
            <div key={a.id} className="card" style={{ borderTop: `3px solid ${color}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-sm)', background: `${color}20`, color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FiCreditCard size={18} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600 }}>{a.accountName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text3)' }}>{a.accountType?.replace('_', ' ')}</div>
                  </div>
                </div>
                <span className="badge" style={{ background: `${color}20`, color }}>{a.currency || 'INR'}</span>
              </div>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: a.balance >= 0 ? 'var(--text)' : 'var(--red)', marginBottom: '1.25rem' }}>
                {fmt(a.balance)}
              </div>
              {canManage() && (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => openEdit(a)}><FiEdit2 size={13} /> Edit</button>
                  <button className="btn btn-danger btn-sm" style={{ flex: 1 }} onClick={() => handleDelete(a.id)}><FiTrash2 size={13} /> Delete</button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {accounts.length === 0 && (
        <div className="empty-state">
          <h3>No accounts yet</h3>
          <p>{canManage() ? 'Add your first account to start tracking.' : ''}</p>
        </div>
      )}

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>{editing ? 'Edit Account' : 'Add Account'}</h2>
              <button className="modal-close" onClick={() => setShowForm(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Account Name</label>
                <input className="form-input" value={form.accountName} onChange={e => setForm(f => ({ ...f, accountName: e.target.value }))} required placeholder="e.g. HDFC Savings" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Account Type</label>
                  <select className="form-select" value={form.accountType} onChange={e => setForm(f => ({ ...f, accountType: e.target.value }))}>
                    <option value="SAVINGS">Savings</option>
                    <option value="CHECKING">Checking</option>
                    <option value="CREDIT_CARD">Credit Card</option>
                    <option value="INVESTMENT">Investment</option>
                    <option value="CASH">Cash</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Currency</label>
                  <select className="form-select" value={form.currency} onChange={e => setForm(f => ({ ...f, currency: e.target.value }))}>
                    <option value="INR">INR</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Balance</label>
                <input className="form-input" type="number" step="0.01" value={form.balance} onChange={e => setForm(f => ({ ...f, balance: e.target.value }))} required placeholder="0.00" />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>{editing ? 'Update' : 'Create'} Account</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Accounts;
