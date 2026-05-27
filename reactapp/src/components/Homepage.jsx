import { useAuth } from './AuthProvider';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiTrendingUp, FiPieChart, FiTarget, FiRepeat } from 'react-icons/fi';

function Homepage() {
  const { user } = useAuth();

  const quickLinks = [
    { to: '/transactions', icon: FiRepeat, label: 'Add Transaction', desc: 'Record income or expense', color: 'var(--accent)' },
    { to: '/budgets', icon: FiPieChart, label: 'View Budgets', desc: 'Check spending limits', color: 'var(--green)' },
    { to: '/goals', icon: FiTarget, label: 'My Goals', desc: 'Track financial milestones', color: 'var(--yellow)' },
    { to: '/analytics', icon: FiTrendingUp, label: 'Analytics', desc: 'Deep financial insights', color: 'var(--purple)' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg, var(--accent) 0%, var(--purple) 100%)',
        borderRadius: 'var(--radius)', padding: '2.5rem',
        position: 'relative', overflow: 'hidden'
      }}>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>
            SmartBudget AI
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#fff', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
            Welcome back, {user?.firstName || user?.username}!
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '1rem', marginBottom: '1.75rem', maxWidth: 480 }}>
            "Don't save what is left after spending; spend what is left after saving." — Warren Buffett
          </p>
          <Link to="/dashboard" className="btn" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)', backdropFilter: 'blur(8px)' }}>
            Go to Dashboard <FiArrowRight size={15} />
          </Link>
        </div>
        {/* Decorative circles */}
        <div style={{ position: 'absolute', top: -40, right: -40, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ position: 'absolute', bottom: -60, right: 80, width: 150, height: 150, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
      </div>

      {/* Quick Links */}
      <div>
        <h2 style={{ marginBottom: '1.25rem' }}>Quick Actions</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          {quickLinks.map(({ to, icon: Icon, label, desc, color }) => (
            <Link key={to} to={to} style={{ textDecoration: 'none' }}>
              <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = color; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; }}>
                <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-sm)', background: `${color}20`, color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={20} />
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--text)', marginBottom: '0.2rem' }}>{label}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text3)' }}>{desc}</div>
                </div>
                <FiArrowRight size={14} style={{ marginLeft: 'auto', color: 'var(--text3)' }} />
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Tips */}
      <div className="card">
        <h3 style={{ marginBottom: '1.25rem' }}>Financial Tips</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          {[
            { tip: '50/30/20 Rule', desc: 'Allocate 50% to needs, 30% to wants, and 20% to savings.' },
            { tip: 'Emergency Fund', desc: 'Maintain 3-6 months of expenses as emergency savings.' },
            { tip: 'Track Every Rupee', desc: 'Small expenses add up. Log all transactions for accurate insights.' },
          ].map(({ tip, desc }) => (
            <div key={tip} style={{ display: 'flex', gap: '0.875rem', padding: '0.875rem', background: 'var(--bg2)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', marginTop: '0.35rem', flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.2rem' }}>{tip}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text2)' }}>{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Homepage;
