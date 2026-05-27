import { useState, useEffect } from 'react';
import { useAuth } from './AuthProvider';
import { getDashboardSummary, getTransactions, getCategories } from '../utils/api';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { FiTrendingUp, FiTrendingDown, FiDollarSign, FiPieChart, FiZap, FiAlertTriangle, FiCheckCircle, FiInfo } from 'react-icons/fi';
import RecentTransactions from './RecentTransactions';
import './Dashboard.css';

const PIE_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#3b82f6'];

function HealthScoreRing({ score }) {
  const r = 52, c = 2 * Math.PI * r;
  const dash = (score / 100) * c;
  const color = score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';
  return (
    <div className="health-ring-wrap">
      <svg width="130" height="130" viewBox="0 0 130 130">
        <circle cx="65" cy="65" r={r} fill="none" stroke="var(--bg3)" strokeWidth="10" />
        <circle cx="65" cy="65" r={r} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={`${dash} ${c}`} strokeLinecap="round"
          transform="rotate(-90 65 65)" style={{ transition: 'stroke-dasharray 1s ease' }} />
        <text x="65" y="60" textAnchor="middle" fill={color} fontSize="22" fontWeight="700">{score}</text>
        <text x="65" y="78" textAnchor="middle" fill="var(--text3)" fontSize="11">/100</text>
      </svg>
      <div className="health-label" style={{ color }}>
        {score >= 75 ? 'Excellent' : score >= 50 ? 'Good' : 'Needs Work'}
      </div>
    </div>
  );
}

function AIInsightCard({ icon: Icon, title, message, type }) {
  const colors = { success: 'var(--green)', warning: 'var(--yellow)', info: 'var(--blue)', danger: 'var(--red)' };
  const bgs = { success: 'var(--green-bg)', warning: 'var(--yellow-bg)', info: 'var(--blue-bg)', danger: 'var(--red-bg)' };
  return (
    <div className="ai-insight-card" style={{ borderLeftColor: colors[type] }}>
      <div className="ai-insight-icon" style={{ background: bgs[type], color: colors[type] }}>
        <Icon size={16} />
      </div>
      <div>
        <div className="ai-insight-title">{title}</div>
        <div className="ai-insight-msg">{message}</div>
      </div>
    </div>
  );
}

function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [aiInsights, setAiInsights] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [sumRes, catRes] = await Promise.all([getDashboardSummary(), getCategories()]);
        const data = sumRes.data;
        setSummary(data);
        setCategories(catRes.data || []);
        setAiInsights(generateInsights(data));
      } catch (e) {
        console.error(e);
        setSummary({ totalBalance: 0, monthlySpending: 0, monthlyIncome: 0, activeBudgets: 0, savingsRatio: 0, healthScore: 50, monthlyTrend: [], categoryBreakdown: [] });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const generateInsights = (data) => {
    const insights = [];
    const { savingsRatio, monthlySpending, monthlyIncome, healthScore, monthlyTrend } = data;

    if (savingsRatio >= 20) {
      insights.push({ icon: FiCheckCircle, title: 'Great Savings Rate', message: `You're saving ${savingsRatio?.toFixed(0)}% of income this month. Keep it up!`, type: 'success' });
    } else if (savingsRatio < 0) {
      insights.push({ icon: FiAlertTriangle, title: 'Overspending Alert', message: 'Your expenses exceed income this month. Review your spending.', type: 'danger' });
    } else {
      insights.push({ icon: FiInfo, title: 'Savings Opportunity', message: `Try to save at least 20% of income. Currently at ${savingsRatio?.toFixed(0)}%.`, type: 'warning' });
    }

    if (monthlyTrend && monthlyTrend.length >= 2) {
      const last = monthlyTrend[monthlyTrend.length - 1];
      const prev = monthlyTrend[monthlyTrend.length - 2];
      if (last && prev && prev.expense > 0) {
        const change = ((last.expense - prev.expense) / prev.expense) * 100;
        if (change > 15) {
          insights.push({ icon: FiTrendingUp, title: 'Spending Increased', message: `Expenses rose ${change.toFixed(0)}% vs last month. Check your categories.`, type: 'warning' });
        } else if (change < -10) {
          insights.push({ icon: FiTrendingDown, title: 'Spending Reduced', message: `Great! Expenses dropped ${Math.abs(change).toFixed(0)}% compared to last month.`, type: 'success' });
        }
      }
    }

    if (healthScore >= 75) {
      insights.push({ icon: FiZap, title: 'Strong Financial Health', message: 'Your financial habits are excellent. Consider investing surplus savings.', type: 'success' });
    } else if (healthScore < 50) {
      insights.push({ icon: FiAlertTriangle, title: 'Improve Financial Health', message: 'Set budgets for top spending categories to improve your score.', type: 'danger' });
    }

    return insights.slice(0, 3);
  };

  const getCategoryName = (id) => {
    const cat = categories.find(c => c.id === id);
    return cat ? cat.categoryName : `Category ${id}`;
  };

  const pieData = (summary?.categoryBreakdown || []).map((item, i) => ({
    name: getCategoryName(item.categoryId),
    value: Math.round(item.amount),
  }));

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <span>Loading dashboard...</span>
      </div>
    );
  }

  const trend = summary?.monthlyTrend || [];

  return (
    <div className="dashboard">
      {/* Welcome */}
      <div className="dash-welcome">
        <div>
          <h1>Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user?.firstName || user?.username} 👋</h1>
          <p className="page-subtitle">Here's your financial overview for {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--blue-bg)', color: 'var(--blue)' }}><FiDollarSign size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Total Balance</div>
            <div className="stat-value" style={{ color: 'var(--blue)' }}>{fmt(summary?.totalBalance)}</div>
            <div className="stat-change" style={{ color: 'var(--text3)' }}>Across all accounts</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--green-bg)', color: 'var(--green)' }}><FiTrendingUp size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Monthly Income</div>
            <div className="stat-value" style={{ color: 'var(--green)' }}>{fmt(summary?.monthlyIncome)}</div>
            <div className="stat-change" style={{ color: 'var(--green)' }}>This month</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--red-bg)', color: 'var(--red)' }}><FiTrendingDown size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Monthly Spending</div>
            <div className="stat-value" style={{ color: 'var(--red)' }}>{fmt(summary?.monthlySpending)}</div>
            <div className="stat-change" style={{ color: 'var(--text3)' }}>This month</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--accent-glow)', color: 'var(--accent2)' }}><FiPieChart size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">Active Budgets</div>
            <div className="stat-value" style={{ color: 'var(--accent2)' }}>{summary?.activeBudgets || 0}</div>
            <div className="stat-change" style={{ color: 'var(--text3)' }}>Tracking categories</div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="dash-grid-2">
        {/* Monthly Trend */}
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>Income vs Expenses</h3>
          {trend.length === 0 ? (
            <div className="empty-state" style={{ minHeight: 200 }}><p>No trend data yet</p></div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={trend} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, '']} />
                <Legend />
                <Area type="monotone" dataKey="income" name="Income" stroke="#10b981" fill="url(#incomeGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="expense" name="Expense" stroke="#ef4444" fill="url(#expenseGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Financial Health + AI */}
        <div className="card">
          <h3 style={{ marginBottom: '1.25rem' }}>Financial Health Score</h3>
          <div className="health-section">
            <HealthScoreRing score={summary?.healthScore || 50} />
            <div className="ai-insights-list">
              {aiInsights.map((ins, i) => (
                <AIInsightCard key={i} {...ins} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Pie + Recent Transactions */}
      <div className="dash-grid-2">
        {/* Category Pie */}
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>Spending by Category</h3>
          {pieData.length === 0 ? (
            <div className="empty-state" style={{ minHeight: 200 }}><p>No expense data yet</p></div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                  paddingAngle={3} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, '']} />
                <Legend iconType="circle" iconSize={8} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3>Recent Transactions</h3>
          </div>
          <RecentTransactions categories={categories} />
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
