import { useState, useEffect } from 'react';
import { getTransactions, getCategories, getAccounts } from '../utils/api';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { FiTrendingUp, FiTrendingDown, FiDollarSign, FiActivity } from 'react-icons/fi';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#3b82f6', '#ec4899', '#14b8a6'];

function Analytics() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('month');

  useEffect(() => {
    Promise.all([getTransactions(), getCategories(), getAccounts()])
      .then(([tRes, cRes, aRes]) => {
        setTransactions(tRes.data || []);
        setCategories(cRes.data || []);
        setAccounts(aRes.data || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const getFiltered = () => {
    const now = new Date();
    const start = new Date();
    if (timeRange === 'week') start.setDate(now.getDate() - 7);
    else if (timeRange === 'month') start.setMonth(now.getMonth() - 1);
    else start.setFullYear(now.getFullYear() - 1);
    return transactions.filter(t => new Date(t.transactionDate) >= start);
  };

  const filtered = getFiltered();
  const income = filtered.filter(t => t.transactionType === 'INCOME').reduce((s, t) => s + t.amount, 0);
  const expenses = filtered.filter(t => t.transactionType === 'EXPENSE').reduce((s, t) => s + t.amount, 0);
  const savings = income - expenses;
  const savingsRate = income > 0 ? (savings / income) * 100 : 0;

  const getCatName = (id) => categories.find(c => c.id === id)?.categoryName || 'Other';

  // Category pie data
  const catMap = {};
  filtered.filter(t => t.transactionType === 'EXPENSE').forEach(t => {
    const name = getCatName(t.categoryId);
    catMap[name] = (catMap[name] || 0) + t.amount;
  });
  const pieData = Object.entries(catMap).map(([name, value]) => ({ name, value: Math.round(value) }))
    .sort((a, b) => b.value - a.value).slice(0, 8);

  // Monthly trend
  const monthMap = {};
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
    monthMap[key] = { month: key, income: 0, expense: 0 };
  }
  transactions.forEach(t => {
    const d = new Date(t.transactionDate);
    const key = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
    if (monthMap[key]) {
      if (t.transactionType === 'INCOME') monthMap[key].income += t.amount;
      else if (t.transactionType === 'EXPENSE') monthMap[key].expense += t.amount;
    }
  });
  const trendData = Object.values(monthMap);

  // Weekly spending (last 7 days)
  const weekData = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const label = d.toLocaleDateString('en-IN', { weekday: 'short' });
    const dayStr = d.toISOString().split('T')[0];
    const amt = transactions.filter(t => t.transactionType === 'EXPENSE' && t.transactionDate === dayStr)
      .reduce((s, t) => s + t.amount, 0);
    weekData.push({ day: label, amount: Math.round(amt) });
  }

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

  if (loading) return <div className="loading-screen"><div className="spinner" /><span>Loading analytics...</span></div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">Deep insights into your financial patterns</p>
        </div>
        <select className="filter-input" value={timeRange} onChange={e => setTimeRange(e.target.value)}>
          <option value="week">Last 7 Days</option>
          <option value="month">Last Month</option>
          <option value="year">Last Year</option>
        </select>
      </div>

      {/* Summary Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--green-bg)', color: 'var(--green)' }}><FiTrendingUp size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Total Income</div>
            <div className="stat-value" style={{ color: 'var(--green)', fontSize: '1.4rem' }}>{fmt(income)}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--red-bg)', color: 'var(--red)' }}><FiTrendingDown size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Total Expenses</div>
            <div className="stat-value" style={{ color: 'var(--red)', fontSize: '1.4rem' }}>{fmt(expenses)}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: savings >= 0 ? 'var(--blue-bg)' : 'var(--red-bg)', color: savings >= 0 ? 'var(--blue)' : 'var(--red)' }}><FiDollarSign size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Net Savings</div>
            <div className="stat-value" style={{ color: savings >= 0 ? 'var(--blue)' : 'var(--red)', fontSize: '1.4rem' }}>{fmt(Math.abs(savings))}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--accent-glow)', color: 'var(--accent2)' }}><FiActivity size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Savings Rate</div>
            <div className="stat-value" style={{ color: 'var(--accent2)', fontSize: '1.4rem' }}>{savingsRate.toFixed(1)}%</div>
          </div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>Monthly Income vs Expenses</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={trendData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={v => [`₹${Number(v).toLocaleString('en-IN')}`, '']} />
              <Legend />
              <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>Spending by Category</h3>
          {pieData.length === 0 ? (
            <div className="empty-state" style={{ minHeight: 200 }}><p>No expense data</p></div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} innerRadius={50}
                  paddingAngle={3} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={v => [`₹${Number(v).toLocaleString('en-IN')}`, '']} />
                <Legend iconType="circle" iconSize={8} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Charts Row 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>Daily Spending (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={weekData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={v => [`₹${Number(v).toLocaleString('en-IN')}`, 'Spent']} />
              <Line type="monotone" dataKey="amount" stroke="#6366f1" strokeWidth={2.5}
                dot={{ fill: '#6366f1', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '1.25rem' }}>Account Balances</h3>
          {accounts.length === 0 ? (
            <div className="empty-state" style={{ minHeight: 150 }}><p>No accounts</p></div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {accounts.map((acc, i) => {
                const maxBal = Math.max(...accounts.map(a => Math.abs(a.balance)));
                const pct = maxBal > 0 ? (Math.abs(acc.balance) / maxBal) * 100 : 0;
                return (
                  <div key={acc.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{acc.accountName}</span>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: acc.balance >= 0 ? 'var(--green)' : 'var(--red)' }}>
                        {fmt(acc.balance)}
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${pct}%`, background: COLORS[i % COLORS.length] }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Top Categories Table */}
      <div className="card">
        <h3 style={{ marginBottom: '1.25rem' }}>Category Breakdown</h3>
        {pieData.length === 0 ? (
          <div className="empty-state"><p>No expense data for selected period</p></div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Category</th>
                  <th>Amount Spent</th>
                  <th>% of Total</th>
                  <th>Distribution</th>
                </tr>
              </thead>
              <tbody>
                {pieData.map((cat, i) => (
                  <tr key={i}>
                    <td style={{ color: 'var(--text3)' }}>{i + 1}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                        {cat.name}
                      </div>
                    </td>
                    <td style={{ fontWeight: 600 }}>{fmt(cat.value)}</td>
                    <td style={{ color: 'var(--text2)' }}>{expenses > 0 ? ((cat.value / expenses) * 100).toFixed(1) : 0}%</td>
                    <td style={{ width: 150 }}>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${expenses > 0 ? (cat.value / expenses) * 100 : 0}%`, background: COLORS[i % COLORS.length] }} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Analytics;
