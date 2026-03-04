import { Link } from 'react-router-dom';
import { FaChartLine, FaWallet, FaBullseye, FaUsers } from 'react-icons/fa';
import './Landing.css';

function Landing() {
  return (
    <div className="landing-container">
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            Take Control of Your <span className="highlight">Financial Future</span>
          </h1>
          <p className="hero-subtitle">
            Track expenses, manage budgets, and achieve your financial goals with our comprehensive personal budget tracker.
          </p>
          <div className="hero-actions">
            <Link to="/signup" className="cta-button primary">
              Get Started Free
            </Link>
            <Link to="/login" className="cta-button secondary">
              Sign In
            </Link>
          </div>
        </div>
        <div className="hero-image">
          <div className="dashboard-preview">
            <div className="preview-card">
              <FaChartLine className="preview-icon" />
              <span>Analytics</span>
            </div>
            <div className="preview-card">
              <FaWallet className="preview-icon" />
              <span>Accounts</span>
            </div>
            <div className="preview-card">
              <FaBullseye className="preview-icon" />
              <span>Goals</span>
            </div>
          </div>
        </div>
      </div>

      <div className="features-section">
        <div className="container">
          <h2 className="section-title">Everything You Need to Manage Your Money</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <FaWallet />
              </div>
              <h3>Account Management</h3>
              <p>Track multiple accounts including checking, savings, credit cards, and investments all in one place.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <FaChartLine />
              </div>
              <h3>Expense Tracking</h3>
              <p>Categorize and monitor your spending with detailed transaction history and visual analytics.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <FaBullseye />
              </div>
              <h3>Budget Goals</h3>
              <p>Set and track financial goals with progress monitoring and achievement milestones.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <FaUsers />
              </div>
              <h3>Family Sharing</h3>
              <p>Collaborate with family members and get financial advisory support when needed.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="cta-section">
        <div className="container">
          <h2>Ready to Start Your Financial Journey?</h2>
          <p>Join thousands of users who have taken control of their finances.</p>
          <Link to="/signup" className="cta-button primary large">
            Create Your Free Account
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Landing;