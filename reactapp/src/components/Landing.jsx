import { Link } from 'react-router-dom';
import { FiTrendingUp, FiShield, FiZap, FiTarget, FiArrowRight, FiCheck } from 'react-icons/fi';
import './Landing.css';

const features = [
  { icon: FiTrendingUp, title: 'Smart Analytics', desc: 'Real-time charts and insights into your spending patterns across all categories.' },
  { icon: FiZap, title: 'AI Categorization', desc: 'Automatically categorize transactions using intelligent pattern recognition.' },
  { icon: FiTarget, title: 'Goal Tracking', desc: 'Set financial goals and track progress with visual milestones.' },
  { icon: FiShield, title: 'Secure & Private', desc: 'JWT-secured authentication with role-based access control.' },
];

const stats = [
  { value: '₹2.4L+', label: 'Tracked Monthly' },
  { value: '99.9%', label: 'Uptime' },
  { value: '4 Roles', label: 'Access Levels' },
  { value: 'AI-Powered', label: 'Insights' },
];

function Landing() {
  return (
    <div className="landing">
      {/* Nav */}
      <nav className="landing-nav">
        <div className="landing-nav-inner">
          <div className="landing-logo">
            <div className="landing-logo-icon">S</div>
            <span>SmartBudget AI</span>
          </div>
          <div className="landing-nav-links">
            <Link to="/login" className="landing-nav-link">Sign In</Link>
            <Link to="/signup" className="landing-cta-btn">Get Started <FiArrowRight size={14} /></Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero">
        <div className="hero-badge"><FiZap size={12} /> AI-Powered Finance Platform</div>
        <h1 className="hero-title">
          Take Control of Your<br />
          <span className="hero-gradient">Financial Future</span>
        </h1>
        <p className="hero-subtitle">
          Track expenses, manage budgets, and achieve financial goals with intelligent insights.
          Built for individuals and families who take money seriously.
        </p>
        <div className="hero-actions">
          <Link to="/signup" className="hero-btn-primary">
            Start for Free <FiArrowRight size={16} />
          </Link>
          <Link to="/login" className="hero-btn-secondary">
            Sign In
          </Link>
        </div>
        <div className="hero-checks">
          {['No credit card required', 'Free forever', 'Secure & encrypted'].map(t => (
            <span key={t} className="hero-check"><FiCheck size={13} /> {t}</span>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="stats-section">
        {stats.map(s => (
          <div key={s.label} className="stat-item">
            <div className="stat-item-value">{s.value}</div>
            <div className="stat-item-label">{s.label}</div>
          </div>
        ))}
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="section-label">Features</div>
        <h2 className="section-title">Everything you need to manage money</h2>
        <div className="features-grid">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="feature-card">
              <div className="feature-icon"><Icon size={20} /></div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <h2>Ready to transform your finances?</h2>
        <p>Join SmartBudget AI and start making smarter financial decisions today.</p>
        <Link to="/signup" className="hero-btn-primary" style={{ display: 'inline-flex' }}>
          Create Free Account <FiArrowRight size={16} />
        </Link>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-logo" style={{ justifyContent: 'center' }}>
          <div className="landing-logo-icon">S</div>
          <span>SmartBudget AI</span>
        </div>
        <p style={{ color: 'var(--text3)', fontSize: '0.8rem', marginTop: '0.75rem' }}>
          © 2024 SmartBudget AI. Built with React + Spring Boot.
        </p>
      </footer>
    </div>
  );
}

export default Landing;
