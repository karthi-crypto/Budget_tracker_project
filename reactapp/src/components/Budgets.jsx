import { useState, useEffect } from 'react';
import { useAuth, ROLES } from './AuthProvider';
import { getBudgets, createBudget, updateBudget, deleteBudget, getCategories } from '../utils/api';

function Budgets() {
  const { user, hasPermission } = useAuth();
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [form, setForm] = useState({
    budgetName: '',
    categoryId: '',
    amount: '',
    period: 'MONTHLY',
    startDate: new Date().toISOString().split('T')[0],
    endDate: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [budgetRes, catRes] = await Promise.all([getBudgets(), getCategories()]);
      setBudgets(budgetRes.data || []);
      setCategories(catRes.data || []);
    } catch (err) {
      console.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const budgetData = {
        ...form,
        categoryId: parseInt(form.categoryId),
        amount: parseFloat(form.amount)
      };
      
      if (editingBudget) {
        await updateBudget(editingBudget.id, budgetData);
      } else {
        await createBudget(budgetData);
      }
      
      setForm({
        budgetName: '',
        categoryId: '',
        amount: '',
        period: 'MONTHLY',
        startDate: new Date().toISOString().split('T')[0],
        endDate: ''
      });
      setShowForm(false);
      setEditingBudget(null);
      loadData();
    } catch (err) {
      console.error('Failed to save budget');
      alert('Failed to save budget. Please try again.');
    }
  };

  const handleEdit = (budget) => {
    setEditingBudget(budget);
    setForm({
      budgetName: budget.budgetName,
      categoryId: budget.categoryId,
      amount: budget.amount,
      period: budget.period,
      startDate: budget.startDate,
      endDate: budget.endDate
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this budget?')) {
      try {
        await deleteBudget(id);
        loadData();
      } catch (err) {
        console.error('Failed to delete budget');
      }
    }
  };

  const canManageBudgets = () => {
    return hasPermission('manage_budgets') || user?.role === ROLES.PRIMARY_USER;
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    return category ? category.categoryName : 'Unknown';
  };

  const calculateProgress = (budget) => {
    const spent = budget.spent || 0;
    const percentage = (spent / budget.amount) * 100;
    return Math.min(percentage, 100);
  };

  if (loading) {
    return <div className="loading">Loading budgets...</div>;
  }

  return (
    <div className="budgets-container" style={{ padding: '2rem', background: '#f5f5f5', minHeight: 'calc(100vh - 64px)' }}>
      <div className="budgets-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', maxWidth: '1200px', margin: '0 auto 2rem' }}>
        <h1 style={{ fontSize: '2rem', color: '#333' }}>Budgets</h1>
        {canManageBudgets() && (
          <button 
            onClick={() => setShowForm(true)}
            style={{ padding: '0.75rem 2rem', background: '#1976d2', color: 'white', border: 'none', borderRadius: '5px', fontWeight: '600', cursor: 'pointer' }}
          >
            Add Budget
          </button>
        )}
      </div>

      {showForm && (
        <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
          <div className="modal" style={{ background: 'white', padding: '2.5rem', borderRadius: '10px', maxWidth: '500px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2>{editingBudget ? 'Edit Budget' : 'Add New Budget'}</h2>
              <button onClick={() => { setShowForm(false); setEditingBudget(null); }} style={{ background: 'transparent', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem' }}>Budget Name</label>
                <input
                  type="text"
                  value={form.budgetName}
                  onChange={e => setForm({...form, budgetName: e.target.value})}
                  required
                  style={{ width: '100%', padding: '0.875rem', border: '1px solid #ddd', borderRadius: '5px' }}
                />
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem' }}>Category</label>
                <select
                  value={form.categoryId}
                  onChange={e => setForm({...form, categoryId: e.target.value})}
                  required
                  style={{ width: '100%', padding: '0.875rem', border: '1px solid #ddd', borderRadius: '5px' }}
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.categoryName}</option>
                  ))}
                </select>
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem' }}>Amount</label>
                <input
                  type="number"
                  step="0.01"
                  value={form.amount}
                  onChange={e => setForm({...form, amount: e.target.value})}
                  required
                  style={{ width: '100%', padding: '0.875rem', border: '1px solid #ddd', borderRadius: '5px' }}
                />
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem' }}>Period</label>
                <select
                  value={form.period}
                  onChange={e => setForm({...form, period: e.target.value})}
                  style={{ width: '100%', padding: '0.875rem', border: '1px solid #ddd', borderRadius: '5px' }}
                >
                  <option value="DAILY">Daily</option>
                  <option value="WEEKLY">Weekly</option>
                  <option value="MONTHLY">Monthly</option>
                  <option value="YEARLY">Yearly</option>
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem' }}>Start Date</label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={e => setForm({...form, startDate: e.target.value})}
                    required
                    style={{ width: '100%', padding: '0.875rem', border: '1px solid #ddd', borderRadius: '5px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem' }}>End Date</label>
                  <input
                    type="date"
                    value={form.endDate}
                    onChange={e => setForm({...form, endDate: e.target.value})}
                    style={{ width: '100%', padding: '0.875rem', border: '1px solid #ddd', borderRadius: '5px' }}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="button" onClick={() => setShowForm(false)} style={{ flex: 1, padding: '1rem', background: 'transparent', border: '2px solid #ddd', borderRadius: '5px', fontWeight: '600', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ flex: 1, padding: '1rem', background: '#1976d2', color: 'white', border: 'none', borderRadius: '5px', fontWeight: '600', cursor: 'pointer' }}>
                  {editingBudget ? 'Update' : 'Create'} Budget
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem', maxWidth: '1200px', margin: '0 auto' }}>
        {budgets.map(budget => (
          <div key={budget.id} style={{ background: 'white', padding: '2rem', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', margin: '0 0 0.5rem 0' }}>{budget.budgetName}</h3>
                <span style={{ display: 'inline-block', padding: '0.25rem 0.75rem', background: '#e3f2fd', color: '#1976d2', borderRadius: '20px', fontSize: '0.85rem' }}>
                  {getCategoryName(budget.categoryId)}
                </span>
              </div>
              <span style={{ padding: '0.25rem 0.75rem', background: '#f0f0f0', borderRadius: '20px', fontSize: '0.85rem' }}>
                {budget.period}
              </span>
            </div>
            
            <div style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: '#666' }}>Spent: ${budget.spent || 0}</span>
                <span style={{ fontWeight: '700' }}>Budget: ${budget.amount}</span>
              </div>
              <div style={{ width: '100%', height: '8px', background: '#e0e0e0', borderRadius: '10px', overflow: 'hidden' }}>
                <div style={{ 
                  width: `${calculateProgress(budget)}%`, 
                  height: '100%', 
                  background: calculateProgress(budget) > 90 ? '#f44336' : calculateProgress(budget) > 70 ? '#ff9800' : '#4caf50',
                  transition: 'width 0.3s ease'
                }}></div>
              </div>
              <div style={{ textAlign: 'right', marginTop: '0.25rem', fontSize: '0.85rem', color: '#666' }}>
                {calculateProgress(budget).toFixed(1)}% used
              </div>
            </div>

            <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '1rem' }}>
              <div>Start: {new Date(budget.startDate).toLocaleDateString()}</div>
              {budget.endDate && <div>End: {new Date(budget.endDate).toLocaleDateString()}</div>}
            </div>

            {canManageBudgets() && (
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={() => handleEdit(budget)} style={{ flex: 1, padding: '0.5rem', background: '#1976d2', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Edit</button>
                <button onClick={() => handleDelete(budget.id)} style={{ flex: 1, padding: '0.5rem', background: '#d32f2f', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Delete</button>
              </div>
            )}
          </div>
        ))}
      </div>

      {budgets.length === 0 && (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', color: '#666' }}>
          <h2>No budgets found</h2>
          <p>{canManageBudgets() ? 'Create your first budget to start tracking your spending!' : ''}</p>
        </div>
      )}
    </div>
  );
}

export default Budgets;
