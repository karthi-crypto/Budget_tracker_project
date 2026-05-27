import { useState, useEffect, useCallback } from 'react';
import { useAuth, ROLES } from './AuthProvider';
import { getCategories, addCategory, deleteCategory } from '../utils/api';
import { FiPlus, FiTrash2, FiTag } from 'react-icons/fi';

const ICONS = { 'Food': '🍔', 'Transport': '🚗', 'Shopping': '🛍️', 'Entertainment': '🎬', 'Utilities': '💡', 'Healthcare': '🏥', 'Education': '📚', 'Travel': '✈️', 'Salary': '💼', 'Freelance': '💻', 'Investment': '📈' };
const getIcon = (name) => { for (const [k, v] of Object.entries(ICONS)) { if (name?.includes(k)) return v; } return '📂'; };

function Categories() {
  const { user, hasPermission } = useAuth();
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ categoryName: '', categoryType: 'EXPENSE', budgetLimit: '' });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const loadCategories = useCallback(() => {
    getCategories().then(r => setCategories(r.data || [])).catch(console.error).finally(() => setLoading(false));
  }, []);

  useEffect(() => { loadCategories(); }, [loadCategories]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await addCategory(form);
      setForm({ categoryName: '', categoryType: 'EXPENSE', budgetLimit: '' });
      setShowForm(false);
      showToast('Category added');
      loadCategories();
    } catch { showToast('Failed to add category', 'error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try { await deleteCategory(id); showToast('Category deleted'); loadCategories(); }
    catch { showToast('Failed to delete', 'error'); }
  };

  const canManage = () => hasPermission('edit_all') || user?.role === ROLES.PRIMARY_USER;
  const expense = categories.filter(c => c.categoryType === 'EXPENSE');
  const income = categories.filter(c => c.categoryType === 'INCOME');

  if (loading) return <div className="loading-screen"><div className="spinner" /><span>Loading...</span></div>;

  const CatGroup = ({ title, items, color }) => (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
        <h3 style={{ color }}>{title}</h3>
        <span className="badge" style={{ background: `${color}20`, color }}>{items.length}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.875rem' }}>
        {items.map(cat => (
          <div key={cat.id} className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
            <div style={{ fontSize: '1.5rem', flexShrink: 0 }}>{getIcon(cat.categoryName)}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{cat.categoryName}</div>
              {cat.budgetLimit && <div style={{ fontSize: '0.75rem', color: 'var(--text3)' }}>Limit: ₹{cat.budgetLimit}</div>}
            </div>
            {canManage() && (
              <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(cat.id)} title="Delete">
                <FiTrash2 size={13} />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {toast && <div className="toast-container"><div className={`toast toast-${toast.type}`}>{toast.msg}</div></div>}

      <div className="page-header">
        <div>
          <h1 className="page-title">Categories</h1>
          <p className="page-subtitle">{categories.length} categories · {expense.length} expense · {income.length} income</p>
        </div>
        {canManage() && <button className="btn btn-primary" onClick={() => setShowForm(true)}><FiPlus size={16} /> Add Category</button>}
      </div>

      {expense.length > 0 && <CatGroup title="Expense Categories" items={expense} color="var(--red)" />}
      {income.length > 0 && <CatGroup title="Income Categories" items={income} color="var(--green)" />}

      {categories.length === 0 && (
        <div className="empty-state">
          <h3>No categories yet</h3>
          <p>{canManage() ? 'Add categories to organize your transactions.' : ''}</p>
        </div>
      )}

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Add Category</h2>
              <button className="modal-close" onClick={() => setShowForm(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Category Name</label>
                <input className="form-input" value={form.categoryName} onChange={e => setForm(f => ({ ...f, categoryName: e.target.value }))} required placeholder="e.g. Food & Dining" />
              </div>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select className="form-select" value={form.categoryType} onChange={e => setForm(f => ({ ...f, categoryType: e.target.value }))}>
                  <option value="EXPENSE">Expense</option>
                  <option value="INCOME">Income</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Budget Limit (₹, optional)</label>
                <input className="form-input" type="number" step="0.01" value={form.budgetLimit} onChange={e => setForm(f => ({ ...f, budgetLimit: e.target.value }))} placeholder="0.00" />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Add Category</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Categories;
