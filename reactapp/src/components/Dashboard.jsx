import { useState, useEffect } from 'react';
import { FaArrowUp, FaArrowDown, FaWallet, FaFileAlt } from 'react-icons/fa';
import { useAuth, ROLES } from './AuthProvider';
import RecentTransactions from './RecentTransactions';
import { getDashboardSummary } from '../utils/api';
import './Dashboard.css';

function Dashboard() {
  const { user, hasPermission } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const dashboardRes = await getDashboardSummary();
        const dashboardData = dashboardRes.data;
        
        setSummary({
          balanceFormatted: dashboardData.balanceFormatted || '$0.00',
          monthlySpendingFormatted: dashboardData.monthlySpendingFormatted || '$0.00',
          activeBudgets: dashboardData.activeBudgets || 0,
          savingsProgress: dashboardData.savingsProgress || '0%'
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        setSummary({
          balanceFormatted: '$0.00',
          monthlySpendingFormatted: '$0.00', 
          activeBudgets: 0,
          savingsProgress: '0%'
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchDashboardData();
  }, []);

  const getRoleBasedWelcome = () => {
    const firstName = user?.firstName || user?.username || 'User';
    
    switch(user?.role) {
      case ROLES.PRIMARY_USER:
        return {
          greeting: `Welcome ${firstName}`,
          subtitle: 'Ready to take control of your finances today?',
          description: 'Complete financial overview and control'
        };
      case ROLES.FAMILY_MEMBER:
        return {
          greeting: `Welcome ${firstName}`,
          subtitle: 'Let\'s manage our family budget together!',
          description: 'Family budget collaboration dashboard'
        };
      case ROLES.FINANCIAL_ADVISOR:
        return {
          greeting: `Welcome ${firstName}`,
          subtitle: 'Your clients are counting on your expertise',
          description: 'Client financial advisory dashboard'
        };
      case ROLES.DEPENDENT_USER:
        return {
          greeting: `Welcome ${firstName}`,
          subtitle: 'Track your expenses and stay on budget',
          description: 'Personal expense tracking dashboard'
        };
      default:
        return {
          greeting: `Welcome ${firstName}`,
          subtitle: 'Welcome to your financial dashboard',
          description: 'Financial dashboard'
        };
    }
  };

  const getRoleClass = (role) => {
    switch(role) {
      case ROLES.PRIMARY_USER: return 'primary';
      case ROLES.FAMILY_MEMBER: return 'secondary';
      case ROLES.FINANCIAL_ADVISOR: return 'success';
      case ROLES.DEPENDENT_USER: return 'warning';
      default: return 'primary';
    }
  };

  const getVisibleCards = () => {
    const allCards = [
      { 
        title: 'Total Balance', 
        value: summary?.balanceFormatted || '$0', 
        icon: <FaWallet />, 
        color: 'primary',
        permission: 'view_all'
      },
      { 
        title: 'Monthly Spending', 
        value: summary?.monthlySpendingFormatted || '$0', 
        icon: <FaArrowDown />, 
        color: 'error',
        permission: 'view_all'
      },
      { 
        title: 'Active Budgets', 
        value: summary?.activeBudgets || '0', 
        icon: <FaFileAlt />, 
        color: 'success',
        permission: 'view_budgets'
      },
      { 
        title: 'Savings Goal', 
        value: summary?.savingsProgress || '0%', 
        icon: <FaArrowUp />, 
        color: 'info',
        permission: 'view_goals'
      }
    ];

    return allCards.filter(card => 
      hasPermission(card.permission) || 
      hasPermission('view_all') ||
      (user?.role === ROLES.FAMILY_MEMBER && card.permission === 'view_budgets')
    );
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className='dashboard-bg'>
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="welcome-animation">
          <h1 className="dashboard-title animated-title">
            {getRoleBasedWelcome().greeting}
            <span className="greeting-icon">💰</span>
          </h1>
          <p className="welcome-subtitle">
            {getRoleBasedWelcome().subtitle}
          </p>
          <div className="dashboard-subtitle">
            <span className="role-description">{getRoleBasedWelcome().description}</span>
            <span className={`role-badge ${getRoleClass(user?.role)} pulse`}>
              {user?.role?.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
            </span>
          </div>
        </div>
      </div>

      {user?.role === ROLES.FINANCIAL_ADVISOR && (
        <div className="dashboard-alert">
          You have read-only access to client financial data. Contact clients for any changes needed.
        </div>
      )}

      {user?.role === ROLES.DEPENDENT_USER && (
        <div className="dashboard-alert warning">
          You have limited access to specific budget categories. Contact the primary user for full access.
        </div>
      )}

      <div className="dashboard-cards">
        {getVisibleCards().map((card, idx) => (
          <div key={idx} className="dashboard-card">
            <div className="card-content">
              <div className="card-info">
                <h3>{card.title}</h3>
                <div className="card-value">{card.value}</div>
              </div>
              <div className={`card-icon ${card.color}`}>
                {card.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {hasPermission('view_all') || hasPermission('view_shared') ? (
        <div className="transactions-section">
          <h2 className="section-title">Recent Transactions</h2>
          <RecentTransactions />
        </div>
      ) : (
        <div className="no-access-message">
          Transaction history is not available for your access level.
        </div>
      )}
    </div>
    </div>
  );
}
export default Dashboard;