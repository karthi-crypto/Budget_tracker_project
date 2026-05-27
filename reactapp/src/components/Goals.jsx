import { useState, useEffect, useCallback } from 'react';
import { useAuth, ROLES } from './AuthProvider';
import { getGoals, createGoal, updateGoal, deleteGoal } from '../utils/api';
import { FiPlus, FiEdit2, FiTrash2, FiTarget, FiCalendar } from 'react-icons/fi';

const EMPTY_FORM = { goalName: '', targetAmount: '', currentAmount: '', deadline: '', description: '' };

function Goals() {
  const { user, hasPermission } = useAuth();
  const [goals, setGoals] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const loadGoals = useCallback(async () => {
    try {
      const res = await getGoals();
      setGoals(res.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadGoals(); }, [loadGoals]);

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setShowForm(true); };
  const openEdit = (g) => {
    setEditing(g);
    const deadline = g.deadline || g.targetDate || '';
    setForm({ goalName: g.goalName, targetAmount: g.targetAmount, currentAmount: g.currentAmount || 0, deadline, description: g.description || '' });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = { ...form, targetAmount: parseFloat(form.targetAmount), currentAmount: parseFloat(form.currentAmount || 0), targetDate: form.deadline };
      if (editing) { await updateGoal(editing.id, { ...data, id: editing.id }); showToast('Goal updated'); }
      else { await createGoal(data); showToast('Goal created'); }
      setShowForm(false); loadGoals();
    } catch { showToast('Failed to save goal', 'error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this goal?')) return;
    try { await deleteGoal(id); showToast('Goal deleted'); loadGoals(); }
    catch { showToast('Failed to delete', 'error'); }
  };

  const canManage = () => hasPermission('edit_all') || user?.role === ROLES.PRIMARY_USER;
  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

  const getProgress = (g) => Math.min((g.currentAmount / g.targetAmount) * 100, 100);
  const getDaysLeft = (g) => {
    const d = g.deadline || g.targetDate;
    if (!d) return null;
    return Math.ceil((new Date(d) - new Date()) / (1000 * 60 * 60 * 24));
  };

  const totalTarget = goals.reduce((s, g) => s + g.targetAmount, 0);
  const totalSaved = goals.reduce((s, g) => s + (g.currentAmount || 0), 0);
  const completed = goals.filter(g => getProgress(g) >= 100).length;

  if (loading) return <div className="loading-screen"><div className="spinner" /><span>Loading...</span></div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {toast && <div className="toast-container"><div className={`toast toast-${toast.type}`}>{toast.msg}</div></div>}

      <div className="page-header">
        <div>
          <h1 className="page-title">Financial Goals</h1>
          <p className="page-subtitle">Track progress towards your financial milestones</p>
        </div>
        {canManage() && <button className="btn btn-primary" onClick={openAdd}><FiPlus size={16} /> Add Goal</button>}
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--accent-glow)', color: 'var(--accent2)' }}><FiTarget size={18} /></div>
          <div className="stat-info">
            <div className="stat-label">Total Target</div>
            <div className="stat-value" style={{ color: 'var(--accent2)', fontSize: '1.3rem' }}>{fmt(totalTarget)}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--green-bg)', color: 'var(--green)' }}><FiTarget size={18} /></div>
          <div className="stat-info">
            <div className="stat-label">Total Saved</div>
            <div className="stat-value" style={{ color: 'var(--green)', fontSize: '1.3rem' }}>{fmt(totalSaved)}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--blue-bg)', color: 'var(--blue)' }}><FiCalendar size={18} /></div>
          <div className="stat-info">
            <div className="stat-label">Completed</div>
            <div className="stat-value" style={{ color: 'var(--blue)', fontSize: '1.3rem' }}>{completed}/{goals.length}</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
        {goals.map(g => {
          const pct = getProgress(g);
          const daysLeft = getDaysLeft(g);
          const isComplete = pct >= 100;
          const isOverdue = daysLeft !== null && daysLeft < 0;
          const color = isComplete ? 'var(--green)' : isOverdue ? 'var(--red)' : daysLeft !== null && daysLeft < 30 ? 'var(--yellow)' : 'var(--accent)';
          const remaining = g.targetAmount - (g.currentAmount || 0);

          return (
            <div key={g.id} className="card" style={{ borderTop: `3px solid ${color}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <h3 style={{ paddingRight: '0.5rem' }}>{g.goalName}</h3>
                {isComplete && <span className="badge badge-green">Completed</span>}
              </div>

              {g.description && <p style={{ fontSize: '0.85rem', color: 'var(--text2)', marginBottom: '1rem' }}>{g.description}</p>}

              <div style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text2)' }}>Progress</span>
                  <span style={{ fontWeight: 600, color }}>{pct.toFixed(1)}%</span>
                </div>
                <div className="progress-bar" style={{ height: 8 }}>
                  <div className="progress-fill" style={{ width: `${pct}%`, background: color }} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                <div style={{ background: 'var(--bg2)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text3)', marginBottom: '0.2rem' }}>Saved</div>
                  <div style={{ fontWeight: 700, color: 'var(--green)' }}>{fmt(g.currentAmount || 0)}</div>
                </div>
                <div style={{ background: 'var(--bg2)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text3)', marginBottom: '0.2rem' }}>Target</div>
                  <div style={{ fontWeight: 700 }}>{fmt(g.targetAmount)}</div>
                </div>
              </div>

              {daysLeft !== null && (
                <div style={{ fontSize: '0.8rem', color, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <FiCalendar size={12} />
                  {isComplete ? 'Goal achieved!' : isOverdue ? `${Math.abs(daysLeft)} days overdue` : `${daysLeft} days remaining`}
                  {!isComplete && !isOverdue && remaining > 0 && <span style={{ color: 'var(--text3)', marginLeft: 'auto' }}>{fmt(remaining)} to go</span>}
                </div>
              )}

              {canManage() && (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => openEdit(g)}><FiEdit2 size={13} /> Edit</button>
                  <button className="btn btn-danger btn-sm" style={{ flex: 1 }} onClick={() => handleDelete(g.id)}><FiTrash2 size={13} /> Delete</button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {goals.length === 0 && (
        <div className="empty-state">
          <h3>No goals yet</h3>
          <p>{canManage() ? 'Set your first financial goal and start working towards it.' : ''}</p>
        </div>
      )}

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>{editing ? 'Edit Goal' : 'Add Goal'}</h2>
              <button className="modal-close" onClick={() => setShowForm(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Goal Name</label>
                <input className="form-input" value={form.goalName} onChange={e => setForm(f => ({ ...f, goalName: e.target.value }))} required placeholder="e.g. Emergency Fund, Vacation" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Target Amount (₹)</label>
                  <input className="form-input" type="number" step="0.01" min="1" value={form.targetAmount} onChange={e => setForm(f => ({ ...f, targetAmount: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Current Amount (₹)</label>
                  <input className="form-input" type="number" step="0.01" min="0" value={form.currentAmount} onChange={e => setForm(f => ({ ...f, currentAmount: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Deadline</label>
                <input className="form-input" type="date" value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Description (optional)</label>
                <textarea className="form-textarea" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Why is this goal important?" />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>{editing ? 'Update' : 'Create'} Goal</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Goals;
