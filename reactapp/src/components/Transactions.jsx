import { useState, useEffect } from 'react';
import { useAuth, ROLES } from './AuthProvider';
import { getTransactions, createTransaction, getCategories, getAccounts } from '../utils/api';
import './Transactions.css';

function Transactions() {
  const { user, hasPermission } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    accountId: '',
    amount: '',
    transactionType: 'EXPENSE',
    categoryId: '',
    description: '',
    transactionDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'CARD'
  });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ category: '', type: '', dateFrom: '', dateTo: '' });
  const [pagination, setPagination] = useState({
    page: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
    hasNext: false,
    hasPrevious: false
  });
  const [usePagination, setUsePagination] = useState(false);

  const loadData = async () => {
    try {
      const [transRes, catRes, accRes] = await Promise.all([
        getTransactions(),
        getCategories(),
        getAccounts()
      ]);
      setTransactions(transRes.data || []);
      setCategories(catRes.data || []);
      setAccounts(accRes.data || []);
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const transactionData = {
        ...form,
        accountId: parseInt(form.accountId),
        categoryId: parseInt(form.categoryId),
        amount: parseFloat(form.amount)
      };
      await createTransaction(transactionData);
      setForm({
        accountId: '',
        amount: '',
        transactionType: 'EXPENSE',
        categoryId: '',
        description: '',
        transactionDate: new Date().toISOString().split('T')[0],
        paymentMethod: 'CARD'
      });
      setShowForm(false);
      loadData();
    } catch (err) {
      console.error('Failed to add transaction:', err);
      alert('Failed to add transaction. Please try again.');
    }
  };

  const canAddTransactions = () => {
    return hasPermission('edit_all') || 
           hasPermission('add_transactions') ||
           user?.role === ROLES.FAMILY_MEMBER ||
           user?.role === ROLES.DEPENDENT_USER;
  };

  const getFilteredTransactions = () => {
    let filtered = transactions;
    
    if (user?.role === ROLES.DEPENDENT_USER) {
      const allowedCategories = categories.filter(c => 
        ['Food', 'Transportation', 'Entertainment'].includes(c.categoryName)
      ).map(c => c.id);
      filtered = filtered.filter(t => allowedCategories.includes(t.categoryId));
    }
    
    if (filter.category) {
      filtered = filtered.filter(t => t.categoryId === parseInt(filter.category));
    }
    if (filter.type) {
      filtered = filtered.filter(t => t.transactionType === filter.type);
    }
    if (filter.dateFrom) {
      filtered = filtered.filter(t => new Date(t.transactionDate) >= new Date(filter.dateFrom));
    }
    if (filter.dateTo) {
      filtered = filtered.filter(t => new Date(t.transactionDate) <= new Date(filter.dateTo));
    }
    
    return filtered;
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    return category ? category.categoryName : 'Unknown';
  };

  const getAccountName = (accountId) => {
    const account = accounts.find(a => a.id === accountId);
    return account ? account.accountName : 'Unknown';
  };

  if (loading) {
    return <div className="loading">Loading transactions...</div>;
  }

  return (
    <div className="transactions-container">
      <div className="transactions-header">
        <h1>Transactions</h1>
        {canAddTransactions() && (
          <button className="btn-primary" onClick={() => setShowForm(true)}>
            Add Transaction
          </button>
        )}
      </div>

      {user?.role === ROLES.FINANCIAL_ADVISOR && (
        <div className="alert alert-info">
          You have read-only access to client transactions.
        </div>
      )}

      {user?.role === ROLES.DEPENDENT_USER && (
        <div className="alert alert-warning">
          You can only view transactions for: Food, Transportation, Entertainment.
        </div>
      )}

      {/* Filters */}
      <div className="filters">
        <select
          value={filter.category}
          onChange={e => setFilter({...filter, category: e.target.value})}
        >
          <option value="">All Categories</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.categoryName}</option>
          ))}
        </select>
        <select
          value={filter.type}
          onChange={e => setFilter({...filter, type: e.target.value})}
        >
          <option value="">All Types</option>
          <option value="INCOME">Income</option>
          <option value="EXPENSE">Expense</option>
        </select>
        <input
          type="date"
          value={filter.dateFrom}
          onChange={e => setFilter({...filter, dateFrom: e.target.value})}
          placeholder="From Date"
        />
        <input
          type="date"
          value={filter.dateTo}
          onChange={e => setFilter({...filter, dateTo: e.target.value})}
          placeholder="To Date"
        />
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Add New Transaction</h2>
              <button className="close-btn" onClick={() => setShowForm(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit} className="transaction-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Account</label>
                  <select
                    value={form.accountId}
                    onChange={e => setForm({...form, accountId: e.target.value})}
                    required
                  >
                    <option value="">Select Account</option>
                    {accounts.length === 0 ? (
                      <option disabled>Loading accounts...</option>
                    ) : (
                      accounts.map(acc => (
                        <option key={acc.id} value={acc.id}>{acc.accountName || `Account ${acc.id}`}</option>
                      ))
                    )}
                  </select>
                </div>
                <div className="form-group">
                  <label>Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.amount}
                    onChange={e => setForm({...form, amount: e.target.value})}
                    required
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Type</label>
                  <select
                    value={form.transactionType}
                    onChange={e => setForm({...form, transactionType: e.target.value})}
                  >
                    <option value="EXPENSE">Expense</option>
                    <option value="INCOME">Income</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={form.categoryId}
                    onChange={e => setForm({...form, categoryId: e.target.value})}
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.length === 0 ? (
                      <option disabled>Loading categories...</option>
                    ) : (
                      categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.categoryName || `Category ${cat.id}`}</option>
                      ))
                    )}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <input
                  type="text"
                  value={form.description}
                  onChange={e => setForm({...form, description: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Date</label>
                  <input
                    type="date"
                    value={form.transactionDate}
                    onChange={e => setForm({...form, transactionDate: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Payment Method</label>
                  <select
                    value={form.paymentMethod}
                    onChange={e => setForm({...form, paymentMethod: e.target.value})}
                  >
                    <option value="CASH">Cash</option>
                    <option value="CARD">Card</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                    <option value="CHECK">Check</option>
                  </select>
                </div>
              </div>
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Add Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Transactions List */}
      <div className="transactions-list">
        <h2>Transaction History</h2>
        {getFilteredTransactions().length === 0 ? (
          <div className="no-transactions">
            No transactions found.
          </div>
        ) : (
          <div className="transactions-table-container">
            <table className="transactions-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Account</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Payment Method</th>
                </tr>
              </thead>
              <tbody>
                {getFilteredTransactions().map(transaction => (
                  <tr key={transaction.id}>
                    <td>{new Date(transaction.transactionDate).toLocaleDateString()}</td>
                    <td>{transaction.description}</td>
                    <td>{getCategoryName(transaction.categoryId)}</td>
                    <td>{getAccountName(transaction.accountId)}</td>
                    <td>
                      <span className={`transaction-type ${transaction.transactionType.toLowerCase()}`}>
                        {transaction.transactionType}
                      </span>
                    </td>
                    <td className={`amount ${transaction.transactionType.toLowerCase()}`}>
                      ${parseFloat(transaction.amount).toFixed(2)}
                    </td>
                    <td>{transaction.paymentMethod}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        
        {/* Pagination Toggle and Controls */}
        <div className="pagination-section">
          <div className="pagination-toggle">
            <label>
              <input
                type="checkbox"
                checked={usePagination}
                onChange={(e) => {
                  setUsePagination(e.target.checked);
                  if (!e.target.checked) {
                    loadData();
                  }
                }}
              />
              Enable Pagination
            </label>
          </div>
          
          {usePagination && (
            <div className="pagination-controls">
              <div className="pagination-info">
                Showing {transactions.length} of {pagination.totalElements} transactions
              </div>
              
              <div className="pagination-size">
                <label>Items per page:</label>
                <select
                  value={pagination.size}
                  onChange={(e) => {
                    setPagination(prev => ({ ...prev, size: parseInt(e.target.value), page: 0 }));
                  }}
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
              </div>
              
              <div className="pagination-nav">
                <button
                  onClick={() => {
                    setPagination(prev => ({ ...prev, page: prev.page - 1 }));
                  }}
                  disabled={!pagination.hasPrevious}
                >
                  Previous
                </button>
                
                <span className="page-info">
                  Page {pagination.page + 1} of {pagination.totalPages}
                </span>
                
                <button
                  onClick={() => {
                    setPagination(prev => ({ ...prev, page: prev.page + 1 }));
                  }}
                  disabled={!pagination.hasNext}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Transactions;