import { useState, useEffect, useCallback } from 'react';
import { useAuth, ROLES } from './AuthProvider';
import { getTransactions, createTransaction, updateTransaction, deleteTransaction, getCategories, getAccounts } from '../utils/api';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiFilter, FiArrowUpRight, FiArrowDownRight, FiZap } from 'react-icons/fi';
import './Transactions.css';

// AI Smart Categorization
const AI_RULES = [
  { keywords: ['swiggy', 'zomato', 'bigbasket', 'grofer', 'dunzo', 'restaurant', 'cafe', 'food', 'pizza', 'burger', 'dining'], category: 'Food & Dining' },
  { keywords: ['uber', 'ola', 'rapido', 'petrol', 'diesel', 'metro', 'bus', 'auto', 'cab', 'fuel', 'transport'], category: 'Transportation' },
  { keywords: ['amazon', 'flipkart', 'myntra', 'ajio', 'meesho', 'shopping', 'clothes', 'fashion', 'mall'], category: 'Shopping' },
  { keywords: ['netflix', 'hotstar', 'spotify', 'prime', 'youtube', 'movie', 'pvr', 'inox', 'game', 'entertainment'], category: 'Entertainment' },
  { keywords: ['electricity', 'water', 'internet', 'broadband', 'mobile', 'recharge', 'bill', 'utility'], category: 'Utilities & Bills' },
  { keywords: ['hospital', 'doctor', 'pharmacy', 'medicine', 'apollo', 'health', 'clinic', 'medical'], category: 'Healthcare' },
  { keywords: ['udemy', 'coursera', 'school', 'college', 'tuition', 'book', 'course', 'education', 'fees'], category: 'Education' },
  { keywords: ['flight', 'hotel', 'booking', 'makemytrip', 'goibibo', 'travel', 'trip', 'vacation', 'tour'], category: 'Travel' },
  { keywords: ['salary', 'payroll', 'wages', 'stipend'], category: 'Salary' },
  { keywords: ['freelance', 'project', 'client', 'consulting', 'contract'], category: 'Freelance' },
];

function aiCategorize(description, categories) {
  const lower = description.toLowerCase();
  for (const rule of AI_RULES) {
    if (rule.keywords.some(k => lower.includes(k))) {
      const cat = categories.find(c => c.categoryName === rule.category);
      if (cat) return cat.id;
    }
  }
  return '';
}

const EMPTY_FORM = {
  accountId: '', amount: '', transactionType: 'EXPENSE',
  categoryId: '', description: '',
  transactionDate: new Date().toISOString().split('T')[0],
  paymentMethod: 'CARD'
};

function TransactionModal({ form, setForm, onSubmit, onClose, categories, accounts, editing, aiSuggest }) {
  const handleDescChange = (e) => {
    const desc = e.target.value;
    const suggestedId = aiCategorize(desc, categories);
    setForm(f => ({ ...f, description: desc, categoryId: suggestedId || f.categoryId }));
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h2>{editing ? 'Edit Transaction' : 'Add Transaction'}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label className="form-label">Description</label>
            <div style={{ position: 'relative' }}>
              <input className="form-input" value={form.description} onChange={handleDescChange} required placeholder="e.g. Swiggy dinner, Uber ride..." />
              {aiSuggest && <span className="ai-badge"><FiZap size={10} /> AI</span>}
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Amount (₹)</label>
              <input className="form-input" type="number" step="0.01" min="0.01" value={form.amount}
                onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label className="form-label">Type</label>
              <select className="form-select" value={form.transactionType}
                onChange={e => setForm(f => ({ ...f, transactionType: e.target.value }))}>
                <option value="EXPENSE">Expense</option>
                <option value="INCOME">Income</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.categoryId}
                onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))} required>
                <option value="">Select category</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.categoryName}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Account</label>
              <select className="form-select" value={form.accountId}
                onChange={e => setForm(f => ({ ...f, accountId: e.target.value }))} required>
                <option value="">Select account</option>
                {accounts.map(a => <option key={a.id} value={a.id}>{a.accountName}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Date</label>
              <input className="form-input" type="date" value={form.transactionDate}
                onChange={e => setForm(f => ({ ...f, transactionDate: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label className="form-label">Payment Method</label>
              <select className="form-select" value={form.paymentMethod}
                onChange={e => setForm(f => ({ ...f, paymentMethod: e.target.value }))}>
                <option value="CARD">Card</option>
                <option value="CASH">Cash</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="CHECK">Check</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
              {editing ? 'Update' : 'Add'} Transaction
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Transactions() {
  const { user, hasPermission } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState({ category: '', type: '' });
  const [toast, setToast] = useState(null);
  const [aiSuggest, setAiSuggest] = useState(false);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const loadData = useCallback(async () => {
    try {
      const [tRes, cRes, aRes] = await Promise.all([getTransactions(), getCategories(), getAccounts()]);
      const sorted = (tRes.data || []).sort((a, b) => new Date(b.transactionDate) - new Date(a.transactionDate));
      setTransactions(sorted);
      setCategories(cRes.data || []);
      setAccounts(aRes.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setAiSuggest(false); setShowForm(true); };
  const openEdit = (t) => {
    setEditing(t);
    setForm({
      accountId: t.accountId || '', amount: t.amount || '',
      transactionType: t.transactionType || 'EXPENSE',
      categoryId: t.categoryId || '', description: t.description || '',
      transactionDate: t.transactionDate || new Date().toISOString().split('T')[0],
      paymentMethod: t.paymentMethod || 'CARD'
    });
    setAiSuggest(false);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = { ...form, accountId: parseInt(form.accountId), categoryId: parseInt(form.categoryId), amount: parseFloat(form.amount) };
      if (editing) {
        await updateTransaction(editing.id, { ...data, id: editing.id });
        showToast('Transaction updated');
      } else {
        await createTransaction(data);
        showToast('Transaction added');
      }
      setShowForm(false);
      loadData();
    } catch (e) {
      showToast('Failed to save transaction', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await deleteTransaction(id);
      showToast('Transaction deleted');
      loadData();
    } catch (e) {
      showToast('Failed to delete', 'error');
    }
  };

  const canEdit = () => hasPermission('edit_all') || hasPermission('add_transactions') || user?.role === ROLES.PRIMARY_USER;

  const getCatName = (id) => categories.find(c => c.id === id)?.categoryName || '—';
  const getAccName = (id) => accounts.find(a => a.id === id)?.accountName || '—';
  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

  const filtered = transactions.filter(t => {
    const matchSearch = !search || t.description?.toLowerCase().includes(search.toLowerCase());
    const matchCat = !filter.category || t.categoryId === parseInt(filter.category);
    const matchType = !filter.type || t.transactionType === filter.type;
    return matchSearch && matchCat && matchType;
  });

  const totalIncome = filtered.filter(t => t.transactionType === 'INCOME').reduce((s, t) => s + t.amount, 0);
  const totalExpense = filtered.filter(t => t.transactionType === 'EXPENSE').reduce((s, t) => s + t.amount, 0);

  if (loading) return <div className="loading-screen"><div className="spinner" /><span>Loading...</span></div>;

  return (
    <div className="transactions-page">
      {toast && (
        <div className="toast-container">
          <div className={`toast toast-${toast.type}`}>{toast.msg}</div>
        </div>
      )}

      <div className="page-header">
        <div>
          <h1 className="page-title">Transactions</h1>
          <p className="page-subtitle">{transactions.length} total transactions</p>
        </div>
        {canEdit() && (
          <button className="btn btn-primary" onClick={openAdd}>
            <FiPlus size={16} /> Add Transaction
          </button>
        )}
      </div>

      {/* Summary */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: '1.5rem' }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--green-bg)', color: 'var(--green)' }}><FiArrowUpRight size={18} /></div>
          <div className="stat-info">
            <div className="stat-label">Income (filtered)</div>
            <div className="stat-value" style={{ color: 'var(--green)', fontSize: '1.3rem' }}>{fmt(totalIncome)}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--red-bg)', color: 'var(--red)' }}><FiArrowDownRight size={18} /></div>
          <div className="stat-info">
            <div className="stat-label">Expenses (filtered)</div>
            <div className="stat-value" style={{ color: 'var(--red)', fontSize: '1.3rem' }}>{fmt(totalExpense)}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--blue-bg)', color: 'var(--blue)' }}><FiFilter size={18} /></div>
          <div className="stat-info">
            <div className="stat-label">Showing</div>
            <div className="stat-value" style={{ color: 'var(--blue)', fontSize: '1.3rem' }}>{filtered.length}</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <FiSearch size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)' }} />
          <input className="filter-input" style={{ paddingLeft: '2.25rem', width: '100%' }}
            placeholder="Search transactions..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="filter-input" value={filter.category} onChange={e => setFilter(f => ({ ...f, category: e.target.value }))}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.categoryName}</option>)}
        </select>
        <select className="filter-input" value={filter.type} onChange={e => setFilter(f => ({ ...f, type: e.target.value }))}>
          <option value="">All Types</option>
          <option value="INCOME">Income</option>
          <option value="EXPENSE">Expense</option>
        </select>
        {(search || filter.category || filter.type) && (
          <button className="btn btn-secondary btn-sm" onClick={() => { setSearch(''); setFilter({ category: '', type: '' }); }}>
            Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Category</th>
                <th>Account</th>
                <th>Method</th>
                <th>Type</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
                {canEdit() && <th style={{ textAlign: 'center' }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={canEdit() ? 8 : 7} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text3)' }}>No transactions found</td></tr>
              ) : (
                filtered.map(t => (
                  <tr key={t.id}>
                    <td style={{ color: 'var(--text2)', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                      {new Date(t.transactionDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}
                    </td>
                    <td style={{ maxWidth: 200 }}>
                      <div style={{ fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.description}</div>
                    </td>
                    <td><span className="badge badge-accent">{getCatName(t.categoryId)}</span></td>
                    <td style={{ color: 'var(--text2)', fontSize: '0.85rem' }}>{getAccName(t.accountId)}</td>
                    <td style={{ color: 'var(--text3)', fontSize: '0.8rem' }}>{t.paymentMethod?.replace('_', ' ')}</td>
                    <td>
                      <span className={`badge ${t.transactionType === 'INCOME' ? 'badge-green' : 'badge-red'}`}>
                        {t.transactionType}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 600, color: t.transactionType === 'INCOME' ? 'var(--green)' : 'var(--red)' }}>
                      {t.transactionType === 'INCOME' ? '+' : '-'}{fmt(t.amount)}
                    </td>
                    {canEdit() && (
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center' }}>
                          <button className="btn btn-secondary btn-sm btn-icon" onClick={() => openEdit(t)} title="Edit">
                            <FiEdit2 size={13} />
                          </button>
                          <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(t.id)} title="Delete">
                            <FiTrash2 size={13} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <TransactionModal
          form={form} setForm={setForm}
          onSubmit={handleSubmit} onClose={() => setShowForm(false)}
          categories={categories} accounts={accounts}
          editing={editing} aiSuggest={aiSuggest}
        />
      )}
    </div>
  );
}

export default Transactions;
