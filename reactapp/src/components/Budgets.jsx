import { useState, useEffect, useCallback } from 'react';
import { useAuth, ROLES } from './AuthProvider';
import { getBudgets, createBudget, updateBudget, deleteBudget, getCategories } from '../utils/api';
import { FiPlus, FiEdit2, FiTrash2, FiAlertTriangle, FiCheckCircle } from 'react-icons/fi';

const EMPTY_FORM = { budgetName: '', categoryId: '', amount: '', period: 'MONTHLY', startDate: new Date().toISOString().split('T')[0], endDate: '' };

function Budgets() {
  const { user, hasPermission } = useAuth();
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const loadData = useCallback(async () => {
    try {
      const [bRes, cRes] = await Promise.all([getBudgets(), getCategories()]);
      setBudgets(bRes.data || []);
      setCategories(cRes.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setShowForm(true); };
  const openEdit = (b) => {
    setEditing(b);
    setForm({ budgetName: b.budgetName, categoryId: b.categoryId || '', amount: b.amount || b.budgetAmount || '', period: b.period || 'MONTHLY', startDate: b.startDate || '', endDate: b.endDate || '' });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = { ...form, categoryId: parseInt(form.categoryId), amount: parseFloat(form.amount), budgetAmount: parseFloat(form.amount) };
      if (editing) { await updateBudget(editing.id, { ...data, id: editing.id }); showToast('Budget updated'); }
      else { await createBudget(data); showToast('Budget created'); }
      setShowForm(false); loadData();
    } catch { showToast('Failed to save budget', 'error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this budget?')) return;
    try { await deleteBudget(id); showToast('Budget deleted'); loadData(); }
    catch { showToast('Failed to delete', 'error'); }
  };

  const canManage = () => hasPermission('edit_all') || user?.role === ROLES.PRIMARY_USER;
  const getCatName = (id) => categories.find(c => c.id === id)?.categoryName || '—';
  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

  const getProgress = (b) => {
    const spent = b.spent || b.spentAmount || 0;
    const budget = b.amount || b.budgetAmount || 1;
    return Math.min((spent / budget) * 100, 100);
  };

  const totalBudget = budgets.reduce((s, b) => s + (b.amount || b.budgetAmount || 0), 0);
  const totalSpent = budgets.reduce((s, b) => s + (b.spent || b.spentAmount || 0), 0);
  const overBudget = budgets.filter(b => getProgress(b) >= 100).length;

  if (loading) return <div className="loading-screen"><div className="spinner" /><span>Loading...</span></div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {toast && <div className="toast-container"><div className={`toast toast-${toast.type}`}>{toast.msg}</div></div>}

      <div className="page-header">
        <div>
          <h1 className="page-title">Budgets</h1>
          <p className="page-subtitle">Track spending against your monthly limits</p>
        </div>
        {canManage() && <button className="btn btn-primary" onClick={openAdd}><FiPlus size={16} /> Add Budget</button>}
      </div>

      {/* Summary */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--blue-bg)', color: 'var(--blue)' }}><FiCheckCircle size={18} /></div>
          <div className="stat-info">
            <div className="stat-label">Total Budget</div>
            <div className="stat-value" style={{ color: 'var(--blue)', fontSize: '1.3rem' }}>{fmt(totalBudget)}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--red-bg)', color: 'var(--red)' }}><FiAlertTriangle size={18} /></div>
          <div className="stat-info">
            <div className="stat-label">Total Spent</div>
            <div className="stat-value" style={{ color: 'var(--red)', fontSize: '1.3rem' }}>{fmt(totalSpent)}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: overBudget > 0 ? 'var(--red-bg)' : 'var(--green-bg)', color: overBudget > 0 ? 'var(--red)' : 'var(--green)' }}><FiAlertTriangle size={18} /></div>
          <div className="stat-info">
            <div className="stat-label">Over Budget</div>
            <div className="stat-value" style={{ color: overBudget > 0 ? 'var(--red)' : 'var(--green)', fontSize: '1.3rem' }}>{overBudget}</div>
          </div>
        </div>
      </div>

      {/* Budget Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
        {budgets.map(b => {
          const pct = getProgress(b);
          const spent = b.spent || b.spentAmount || 0;
          const budget = b.amount || b.budgetAmount || 0;
          const remaining = budget - spent;
          const color = pct >= 100 ? 'var(--red)' : pct >= 80 ? 'var(--yellow)' : 'var(--green)';
          return (
            <div key={b.id} className="card" style={{ borderLeft: `3px solid ${color}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div>
                  <h3 style={{ marginBottom: '0.3rem' }}>{b.budgetName}</h3>
                  <span className="badge badge-accent">{getCatName(b.categoryId)}</span>
                </div>
                <span className="badge" style={{ background: 'var(--bg2)', color: 'var(--text2)' }}>{b.period || 'MONTHLY'}</span>
              </div>

              <div style={{ marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text2)' }}>Spent: <strong style={{ color }}>{fmt(spent)}</strong></span>
                  <span style={{ color: 'var(--text2)' }}>Budget: <strong style={{ color: 'var(--text)' }}>{fmt(budget)}</strong></span>
                </div>
                <div className="progress-bar" style={{ height: 8 }}>
                  <div className="progress-fill" style={{ width: `${pct}%`, background: color }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.4rem', fontSize: '0.78rem', color: 'var(--text3)' }}>
                  <span>{pct.toFixed(1)}% used</span>
                  <span style={{ color: remaining >= 0 ? 'var(--green)' : 'var(--red)' }}>
                    {remaining >= 0 ? `${fmt(remaining)} left` : `${fmt(Math.abs(remaining))} over`}
                  </span>
                </div>
              </div>

              {pct >= 90 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', color: pct >= 100 ? 'var(--red)' : 'var(--yellow)', marginBottom: '0.75rem' }}>
                  <FiAlertTriangle size={12} />
                  {pct >= 100 ? 'Budget exceeded!' : 'Approaching budget limit'}
                </div>
              )}

              {canManage() && (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => openEdit(b)}><FiEdit2 size={13} /> Edit</button>
                  <button className="btn btn-danger btn-sm" style={{ flex: 1 }} onClick={() => handleDelete(b.id)}><FiTrash2 size={13} /> Delete</button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {budgets.length === 0 && (
        <div className="empty-state">
          <h3>No budgets yet</h3>
          <p>{canManage() ? 'Create your first budget to start tracking spending.' : 'No budgets available.'}</p>
        </div>
      )}

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>{editing ? 'Edit Budget' : 'Add Budget'}</h2>
              <button className="modal-close" onClick={() => setShowForm(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Budget Name</label>
                <input className="form-input" value={form.budgetName} onChange={e => setForm(f => ({ ...f, budgetName: e.target.value }))} required placeholder="e.g. Food Budget" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-select" value={form.categoryId} onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))} required>
                    <option value="">Select category</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.categoryName}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Amount (₹)</label>
                  <input className="form-input" type="number" step="0.01" min="1" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Period</label>
                <select className="form-select" value={form.period} onChange={e => setForm(f => ({ ...f, period: e.target.value }))}>
                  <option value="DAILY">Daily</option>
                  <option value="WEEKLY">Weekly</option>
                  <option value="MONTHLY">Monthly</option>
                  <option value="YEARLY">Yearly</option>
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Start Date</label>
                  <input className="form-input" type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">End Date</label>
                  <input className="form-input" type="date" value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>{editing ? 'Update' : 'Create'} Budget</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Budgets;
