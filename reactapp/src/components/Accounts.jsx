import { useState, useEffect } from 'react';
import { useAuth, ROLES } from './AuthProvider';
import { getAccounts, createAccount, updateAccount, deleteAccount } from '../utils/api';
import './Accounts.css';

function Accounts() {
  const { user, hasPermission } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [form, setForm] = useState({
    accountName: '',
    accountType: 'CHECKING',
    balance: '',
    currency: 'USD'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = () => {
    getAccounts()
      .then(r => setAccounts(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAccount) {
        await updateAccount(editingAccount.id, form);
      } else {
        await createAccount(form);
      }
      setForm({ accountName: '', accountType: 'CHECKING', balance: '', currency: 'USD' });
      setShowForm(false);
      setEditingAccount(null);
      loadAccounts();
    } catch (err) {
      console.error('Failed to save account');
    }
  };

  const handleEdit = (account) => {
    setEditingAccount(account);
    setForm({
      accountName: account.accountName,
      accountType: account.accountType,
      balance: account.balance,
      currency: account.currency
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this account?')) {
      try {
        await deleteAccount(id);
        loadAccounts();
      } catch (err) {
        console.error('Failed to delete account');
      }
    }
  };

  const canManageAccounts = () => {
    return hasPermission('edit_all') || user?.role === ROLES.PRIMARY_USER;
  };

  if (loading) {
    return <div className="loading">Loading accounts...</div>;
  }

  return (
    <div className="accounts-container">
      <div className="accounts-header">
        <h1>Accounts</h1>
        {canManageAccounts() && (
          <button className="btn-primary" onClick={() => setShowForm(true)}>
            Add Account
          </button>
        )}
      </div>

      {user?.role === ROLES.FINANCIAL_ADVISOR && (
        <div className="alert alert-info">
          You have read-only access to client accounts.
        </div>
      )}

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>{editingAccount ? 'Edit Account' : 'Add New Account'}</h2>
              <button className="close-btn" onClick={() => {
                setShowForm(false);
                setEditingAccount(null);
                setForm({ accountName: '', accountType: 'CHECKING', balance: '', currency: 'USD' });
              }}>×</button>
            </div>
            <form onSubmit={handleSubmit} className="account-form">
              <div className="form-group">
                <label>Account Name</label>
                <input
                  type="text"
                  value={form.accountName}
                  onChange={e => setForm({...form, accountName: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Account Type</label>
                <select
                  value={form.accountType}
                  onChange={e => setForm({...form, accountType: e.target.value})}
                >
                  <option value="CHECKING">Checking</option>
                  <option value="SAVINGS">Savings</option>
                  <option value="CREDIT_CARD">Credit Card</option>
                  <option value="INVESTMENT">Investment</option>
                  <option value="CASH">Cash</option>
                </select>
              </div>
              <div className="form-group">
                <label>Balance</label>
                <input
                  type="number"
                  step="0.01"
                  value={form.balance}
                  onChange={e => setForm({...form, balance: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Currency</label>
                <select
                  value={form.currency}
                  onChange={e => setForm({...form, currency: e.target.value})}
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                </select>
              </div>
              <div className="form-actions">
                <button type="submit" className="btn-primary">
                  {editingAccount ? 'Update' : 'Create'} Account
                </button>
                <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="accounts-grid">
        {accounts.map(account => (
          <div key={account.id} className="account-card">
            <div className="account-header">
              <h3>{account.accountName}</h3>
              <span className={`account-type ${account.accountType.toLowerCase()}`}>
                {account.accountType}
              </span>
            </div>
            <div className="account-balance">
              <span className="currency">{account.currency}</span>
              <span className="amount">{account.balance}</span>
            </div>
            {canManageAccounts() && (
              <div className="account-actions">
                <button className="btn-edit" onClick={() => handleEdit(account)}>
                  Edit
                </button>
                <button className="btn-delete" onClick={() => handleDelete(account.id)}>
                  Delete
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {accounts.length === 0 && (
        <div className="empty-state">
          <p>No accounts found. {canManageAccounts() ? 'Create your first account!' : ''}</p>
        </div>
      )}
    </div>
  );
}

export default Accounts;