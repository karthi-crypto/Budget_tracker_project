import { useState, useEffect } from 'react';
import { useAuth, ROLES } from './AuthProvider';
import { getCategories, addCategory, deleteCategory } from '../utils/api';
import './Categories.css';

function Categories() {
  const { user, hasPermission } = useAuth();
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    categoryName: '',
    categoryType: 'EXPENSE',
    budgetLimit: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = () => {
    getCategories()
      .then(r => setCategories(r.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await addCategory(form);
      setForm({ categoryName: '', categoryType: 'EXPENSE', budgetLimit: '' });
      setShowForm(false);
      loadCategories();
    } catch (err) {
      console.error('Failed to add category');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      try {
        await deleteCategory(id);
        loadCategories();
      } catch (err) {
        console.error('Failed to delete category');
      }
    }
  };

  const canManageCategories = () => {
    return hasPermission('edit_all') || user?.role === ROLES.PRIMARY_USER;
  };

  if (loading) {
    return <div className="loading">Loading categories...</div>;
  }

  return (
    <div className="categories-container">
      <div className="categories-header">
        <h1>Categories</h1>
        {canManageCategories() && (
          <button className="btn-primary" onClick={() => setShowForm(true)}>
            Add Category
          </button>
        )}
      </div>

      {user?.role === ROLES.FINANCIAL_ADVISOR && (
        <div className="alert alert-info">
          You have read-only access to client categories.
        </div>
      )}

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Add New Category</h2>
              <button className="close-btn" onClick={() => setShowForm(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit} className="category-form">
              <div className="form-group">
                <label>Category Name</label>
                <input
                  type="text"
                  value={form.categoryName}
                  onChange={e => setForm({...form, categoryName: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Category Type</label>
                <select
                  value={form.categoryType}
                  onChange={e => setForm({...form, categoryType: e.target.value})}
                >
                  <option value="EXPENSE">Expense</option>
                  <option value="INCOME">Income</option>
                </select>
              </div>
              <div className="form-group">
                <label>Budget Limit (Optional)</label>
                <input
                  type="number"
                  step="0.01"
                  value={form.budgetLimit}
                  onChange={e => setForm({...form, budgetLimit: e.target.value})}
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn-primary">Add Category</button>
                <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="categories-grid">
        {categories.map(category => (
          <div key={category.id} className="category-card">
            <div className="category-header">
              <h3>{category.categoryName}</h3>
              <span className={`category-type ${category.categoryType?.toLowerCase()}`}>
                {category.categoryType}
              </span>
            </div>
            {category.budgetLimit && (
              <div className="budget-limit">
                Budget Limit: ${category.budgetLimit}
              </div>
            )}
            {canManageCategories() && (
              <div className="category-actions">
                <button className="btn-delete" onClick={() => handleDelete(category.id)}>
                  Delete
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {categories.length === 0 && (
        <div className="empty-state">
          <p>No categories found. {canManageCategories() ? 'Create your first category!' : ''}</p>
        </div>
      )}
    </div>
  );
}

export default Categories;