import { useState, useEffect } from 'react';
import { getTransactions } from '../utils/api';
import './RecentTransactions.css';

function RecentTransactions() {
  const [txs, setTxs] = useState([]);
  
  useEffect(() => {
    getTransactions()
      .then(r => setTxs(r.data.slice(0, 8)))
      .catch(() => {});
  }, []);
  
  return (
    <div className="recent-transactions">
      {txs.length === 0 ? (
        <div className="no-transactions">No recent transactions</div>
      ) : (
        <table className="transactions-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Category</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {txs.map(t => (
              <tr key={t.id}>
                <td>{new Date(t.transactionDate || Date.now()).toLocaleDateString()}</td>
                <td>{t.description}</td>
                <td>{t.categoryName || t.category}</td>
                <td>{t.amountFormatted || `$${t.amount}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
export default RecentTransactions;