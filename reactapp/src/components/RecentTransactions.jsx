import { useState, useEffect } from 'react';
import { getTransactions } from '../utils/api';
import { FiArrowUpRight, FiArrowDownRight } from 'react-icons/fi';

function RecentTransactions({ categories = [] }) {
  const [txs, setTxs] = useState([]);

  useEffect(() => {
    getTransactions()
      .then(r => {
        const sorted = (r.data || []).sort((a, b) =>
          new Date(b.transactionDate) - new Date(a.transactionDate)
        );
        setTxs(sorted.slice(0, 7));
      })
      .catch(() => {});
  }, []);

  const getCatName = (id) => {
    const cat = categories.find(c => c.id === id);
    return cat ? cat.categoryName : '—';
  };

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

  if (txs.length === 0) {
    return <div className="empty-state" style={{ minHeight: 150 }}><p>No transactions yet</p></div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      {txs.map(t => (
        <div key={t.id} style={{
          display: 'flex', alignItems: 'center', gap: '0.875rem',
          padding: '0.625rem 0', borderBottom: '1px solid var(--border)'
        }}>
          <div style={{
            width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
            background: t.transactionType === 'INCOME' ? 'var(--green-bg)' : 'var(--red-bg)',
            color: t.transactionType === 'INCOME' ? 'var(--green)' : 'var(--red)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            {t.transactionType === 'INCOME' ? <FiArrowUpRight size={16} /> : <FiArrowDownRight size={16} />}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {t.description}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text3)' }}>
              {getCatName(t.categoryId)} · {new Date(t.transactionDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </div>
          </div>
          <div style={{
            fontSize: '0.9rem', fontWeight: 600,
            color: t.transactionType === 'INCOME' ? 'var(--green)' : 'var(--red)',
            flexShrink: 0
          }}>
            {t.transactionType === 'INCOME' ? '+' : '-'}{fmt(t.amount)}
          </div>
        </div>
      ))}
    </div>
  );
}

export default RecentTransactions;
