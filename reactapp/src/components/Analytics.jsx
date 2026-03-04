import { useState, useEffect } from 'react';
import { useAuth } from './AuthProvider';
import { getTransactions, getCategories, getAccounts } from '../utils/api';
import './Analytics.css';

function Analytics() {
  // eslint-disable-next-line no-unused-vars
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('month'); // week, month, year

  useEffect(() => {
    loadData();
  }, []);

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
      console.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const getFilteredTransactions = () => {
    const now = new Date();
    let startDate = new Date();
    
    if (timeRange === 'week') {
      startDate.setDate(now.getDate() - 7);
    } else if (timeRange === 'month') {
      startDate.setMonth(now.getMonth() - 1);
    } else if (timeRange === 'year') {
      startDate.setFullYear(now.getFullYear() - 1);
    }
    
    return transactions.filter(t => new Date(t.transactionDate) >= startDate);
  };

  const calculateTotals = () => {
    const filtered = getFilteredTransactions();
    const income = filtered
      .filter(t => t.transactionType === 'INCOME')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    const expenses = filtered
      .filter(t => t.transactionType === 'EXPENSE')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    
    return { income, expenses, balance: income - expenses };
  };

  const getCategoryBreakdown = () => {
    const filtered = getFilteredTransactions();
    const breakdown = {};
    
    filtered.forEach(t => {
      const category = categories.find(c => c.id === t.categoryId);
      const categoryName = category ? category.categoryName : 'Unknown';
      
      if (!breakdown[categoryName]) {
        breakdown[categoryName] = { income: 0, expense: 0 };
      }
      
      if (t.transactionType === 'INCOME') {
        breakdown[categoryName].income += parseFloat(t.amount);
      } else {
        breakdown[categoryName].expense += parseFloat(t.amount);
      }
    });
    
    return breakdown;
  };

  const getTopCategories = () => {
    const breakdown = getCategoryBreakdown();
    return Object.entries(breakdown)
      .map(([name, data]) => ({ name, total: data.expense }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  };

  const getMonthlyTrend = () => {
    const months = {};
    transactions.forEach(t => {
      const date = new Date(t.transactionDate);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!months[monthKey]) {
        months[monthKey] = { income: 0, expense: 0 };
      }
      
      if (t.transactionType === 'INCOME') {
        months[monthKey].income += parseFloat(t.amount);
      } else {
        months[monthKey].expense += parseFloat(t.amount);
      }
    });
    
    return Object.entries(months)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6);
  };

  const totals = calculateTotals();
  const categoryBreakdown = getCategoryBreakdown();
  const topCategories = getTopCategories();
  const monthlyTrend = getMonthlyTrend();

  if (loading) {
    return <div className="loading">Loading analytics...</div>;
  }

  return (
    <div className="analytics-container" style={{ padding: '2rem', background: '#f5f5f5', minHeight: 'calc(100vh - 64px)' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2rem', color: '#333' }}>Financial Analytics</h1>
          <select 
            value={timeRange} 
            onChange={e => setTimeRange(e.target.value)}
            style={{ padding: '0.75rem 1.5rem', border: '1px solid #ddd', borderRadius: '5px', fontSize: '1rem' }}
          >
            <option value="week">Last 7 Days</option>
            <option value="month">Last Month</option>
            <option value="year">Last Year</option>
          </select>
        </div>

        {/* Summary Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          <div style={{ background: 'white', padding: '2rem', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
            <div style={{ fontSize: '0.9rem', color: '#666', marginBottom: '0.5rem' }}>Total Income</div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#4caf50' }}>${totals.income.toFixed(2)}</div>
          </div>
          <div style={{ background: 'white', padding: '2rem', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
            <div style={{ fontSize: '0.9rem', color: '#666', marginBottom: '0.5rem' }}>Total Expenses</div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#f44336' }}>${totals.expenses.toFixed(2)}</div>
          </div>
          <div style={{ background: 'white', padding: '2rem', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
            <div style={{ fontSize: '0.9rem', color: '#666', marginBottom: '0.5rem' }}>Net Balance</div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: totals.balance >= 0 ? '#4caf50' : '#f44336' }}>
              ${Math.abs(totals.balance).toFixed(2)}
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
          {/* Top Spending Categories */}
          <div style={{ background: 'white', padding: '2rem', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Top Spending Categories</h2>
            {topCategories.length === 0 ? (
              <p style={{ color: '#666', textAlign: 'center', padding: '2rem' }}>No expense data available</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {topCategories.map((cat, idx) => {
                  const maxAmount = topCategories[0].total;
                  const percentage = (cat.total / maxAmount) * 100;
                  
                  return (
                    <div key={idx}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span style={{ fontWeight: '600' }}>{cat.name}</span>
                        <span style={{ color: '#666' }}>${cat.total.toFixed(2)}</span>
                      </div>
                      <div style={{ width: '100%', height: '8px', background: '#e0e0e0', borderRadius: '10px', overflow: 'hidden' }}>
                        <div style={{ 
                          width: `${percentage}%`, 
                          height: '100%', 
                          background: `hsl(${220 - idx * 30}, 70%, 50%)`,
                          transition: 'width 0.3s ease'
                        }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Category Breakdown */}
          <div style={{ background: 'white', padding: '2rem', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Category Breakdown</h2>
            {Object.keys(categoryBreakdown).length === 0 ? (
              <p style={{ color: '#666', textAlign: 'center', padding: '2rem' }}>No transaction data available</p>
            ) : (
              <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                {Object.entries(categoryBreakdown).map(([name, data], idx) => (
                  <div key={idx} style={{ padding: '1rem', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>{name}</div>
                      <div style={{ fontSize: '0.85rem', color: '#666' }}>
                        {data.income > 0 && <span style={{ color: '#4caf50' }}>+${data.income.toFixed(2)} </span>}
                        {data.expense > 0 && <span style={{ color: '#f44336' }}>-${data.expense.toFixed(2)}</span>}
                      </div>
                    </div>
                    <div style={{ fontSize: '1.25rem', fontWeight: '700' }}>
                      ${(data.income + data.expense).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Monthly Trend */}
          <div style={{ background: 'white', padding: '2rem', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', gridColumn: 'span 2' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Monthly Trend (Last 6 Months)</h2>
            {monthlyTrend.length === 0 ? (
              <p style={{ color: '#666', textAlign: 'center', padding: '2rem' }}>No historical data available</p>
            ) : (
              <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-end', height: '300px', padding: '1rem' }}>
                {monthlyTrend.map(([month, data], idx) => {
                  const maxValue = Math.max(...monthlyTrend.map(([, d]) => Math.max(d.income, d.expense)));
                  const incomeHeight = (data.income / maxValue) * 100;
                  const expenseHeight = (data.expense / maxValue) * 100;
                  
                  return (
                    <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-end', height: '250px', width: '100%' }}>
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center' }}>
                          <div style={{ fontSize: '0.75rem', color: '#4caf50', marginBottom: '0.25rem' }}>
                            ${data.income.toFixed(0)}
                          </div>
                          <div style={{ 
                            width: '100%', 
                            height: `${incomeHeight}%`, 
                            background: '#4caf50', 
                            borderRadius: '5px 5px 0 0',
                            minHeight: data.income > 0 ? '20px' : '0'
                          }}></div>
                        </div>
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center' }}>
                          <div style={{ fontSize: '0.75rem', color: '#f44336', marginBottom: '0.25rem' }}>
                            ${data.expense.toFixed(0)}
                          </div>
                          <div style={{ 
                            width: '100%', 
                            height: `${expenseHeight}%`, 
                            background: '#f44336', 
                            borderRadius: '5px 5px 0 0',
                            minHeight: data.expense > 0 ? '20px' : '0'
                          }}></div>
                        </div>
                      </div>
                      <div style={{ fontSize: '0.85rem', color: '#666', textAlign: 'center' }}>
                        {new Date(month + '-01').toLocaleDateString('en-US', { month: 'short' })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginTop: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ width: '20px', height: '20px', background: '#4caf50', borderRadius: '3px' }}></div>
                <span>Income</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ width: '20px', height: '20px', background: '#f44336', borderRadius: '3px' }}></div>
                <span>Expenses</span>
              </div>
            </div>
          </div>

          {/* Account Summary */}
          <div style={{ background: 'white', padding: '2rem', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', gridColumn: 'span 2' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Account Summary</h2>
            {accounts.length === 0 ? (
              <p style={{ color: '#666', textAlign: 'center', padding: '2rem' }}>No accounts found</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                {accounts.map(account => (
                  <div key={account.id} style={{ padding: '1.5rem', background: '#f8f9fa', borderRadius: '8px' }}>
                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.5rem' }}>{account.accountName}</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#333' }}>
                      {account.currency} {parseFloat(account.balance).toFixed(2)}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#999', marginTop: '0.25rem' }}>{account.accountType}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Analytics;
