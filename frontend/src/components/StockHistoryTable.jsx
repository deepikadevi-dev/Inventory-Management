import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';

export default function StockHistoryTable({ refreshKey = 0 }) {
  const [transactions, setTransactions] = useState([]);
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadHistory() {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams({ type: typeFilter, limit: '150' });
        const data = await apiRequest(`/transactions?${params.toString()}`);
        setTransactions(data.transactions || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadHistory();
  }, [typeFilter, refreshKey]);

  function badgeClass(type) {
    if (type === 'RECEIPT') return 'badge-success';
    if (type === 'CUT') return 'badge-info';
    if (type === 'DAMAGED') return 'badge-danger';
    return 'badge-warning';
  }

  return (
    <div>
      <div className="toolbar">
        <div className="toolbar-left">
          <select
            className="select"
            style={{ width: 'auto', minWidth: '220px' }}
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="ALL">All Stock Movements</option>
            <option value="RECEIPT">Stock Received (RECEIPT)</option>
            <option value="CUT">Tape Consumed (CUT)</option>
            <option value="DAMAGED">Damaged / Excluded</option>
          </select>
        </div>
        <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
          Showing latest {transactions.length} transactions
        </span>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date &amp; Time</th>
              <th>Type</th>
              <th>Product</th>
              <th>Roll ID</th>
              <th>Length</th>
              <th>Remaining</th>
              <th>Vendor / Ref</th>
              <th>Staff</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-light)' }}>
                  Loading stock history...
                </td>
              </tr>
            ) : transactions.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-light)' }}>
                  No stock transactions recorded yet.
                </td>
              </tr>
            ) : (
              transactions.map((tx) => (
                <tr key={tx._id}>
                  <td style={{ whiteSpace: 'nowrap', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    {new Date(tx.createdAt).toLocaleString()}
                  </td>
                  <td>
                    <span className={`badge ${badgeClass(tx.type)}`}>{tx.type}</span>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{tx.product?.name || 'Product'}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>
                      {tx.product?.sku || ''}
                    </div>
                  </td>
                  <td style={{ fontWeight: 600, color: 'var(--navy)' }}>{tx.rollCode || '—'}</td>
                  <td style={{ fontWeight: 700 }}>
                    {tx.type === 'RECEIPT' ? `+${tx.lengthM} m` : `-${tx.lengthM} m`}
                    {tx.type === 'RECEIPT' && tx.quantityRolls > 1 ? ` (${tx.quantityRolls} rolls)` : ''}
                  </td>
                  <td>{tx.remainingLengthM !== undefined ? `${tx.remainingLengthM} m` : '—'}</td>
                  <td style={{ fontSize: '0.84rem' }}>
                    {tx.vendor?.name && <div>{tx.vendor.name}</div>}
                    {tx.reference && (
                      <div style={{ color: 'var(--text-light)' }}>Ref: {tx.reference}</div>
                    )}
                  </td>
                  <td style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    {tx.performedBy || 'Staff'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
