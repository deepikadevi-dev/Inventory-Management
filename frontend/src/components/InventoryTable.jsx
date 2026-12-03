import { useEffect, useState, Fragment } from 'react';
import { Search, ChevronDown, ChevronUp, AlertTriangle, Package } from 'lucide-react';
import { apiRequest } from '../api/client';

const CATEGORIES = [
  'ALL',
  'VHB Acrylic Foam',
  'Harness & Wire Wrap',
  'High-Temp Masking',
  'NVH & Acoustic',
  'Emblem & Trim Mounting',
  'Surface Protection',
];

export default function InventoryTable({ refreshKey = 0, onStockChanged }) {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [expandedId, setExpandedId] = useState(null);
  const [rollsByProduct, setRollsByProduct] = useState({});
  const [loadingRolls, setLoadingRolls] = useState(false);

  const limit = 25;

  async function loadProducts(currentPage = page) {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({
        search,
        category,
        page: String(currentPage),
        limit: String(limit),
      });
      const data = await apiRequest(`/products?${params.toString()}`);
      setProducts(data.products || []);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setPage(1);
    loadProducts(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, category, refreshKey]);

  useEffect(() => {
    loadProducts(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  async function toggleRolls(productId) {
    if (expandedId === productId) {
      setExpandedId(null);
      return;
    }
    setExpandedId(productId);
    setLoadingRolls(true);
    try {
      const data = await apiRequest(`/products/${productId}`);
      setRollsByProduct((prev) => ({ ...prev, [productId]: data.rolls || [] }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingRolls(false);
    }
  }

  async function handleMarkDamaged(rollId, productId) {
    if (!window.confirm('Mark this roll as DAMAGED and exclude it from available inventory?')) {
      return;
    }
    try {
      await apiRequest('/rolls/mark-damaged', {
        method: 'POST',
        body: JSON.stringify({ rollId, notes: 'Marked damaged from Inventory View' }),
      });
      const data = await apiRequest(`/products/${productId}`);
      setRollsByProduct((prev) => ({ ...prev, [productId]: data.rolls || [] }));
      await loadProducts(page);
      if (onStockChanged) onStockChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div>
      <div className="toolbar">
        <div className="toolbar-left">
          <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: '380px' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-light)',
              }}
            />
            <input
              className="input"
              style={{ paddingLeft: '36px' }}
              placeholder="Search by product name, SKU, or brand..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="select"
            style={{ width: 'auto', minWidth: '210px' }}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === 'ALL' ? 'All Tape Categories' : c}
              </option>
            ))}
          </select>
        </div>

        <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)', fontWeight: 500 }}>
          Showing {products.length} of {total} products
        </span>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>SKU</th>
              <th>Product Name</th>
              <th>Category</th>
              <th>Size (W × T)</th>
              <th>Available Rolls</th>
              <th>Total Length</th>
              <th>Status</th>
              <th>Individual Rolls</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-light)' }}>
                  Loading inventory...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-light)' }}>
                  No matching tape products found.
                </td>
              </tr>
            ) : (
              products.map((p) => {
                const isExpanded = expandedId === p._id;
                const rolls = rollsByProduct[p._id] || [];

                return (
                  <Fragment key={p._id}>
                    <tr>
                      <td className="mono" style={{ fontWeight: 700, color: 'var(--navy)', whiteSpace: 'nowrap' }}>
                        {p.sku}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--text)' }}>{p.name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>{p.brand}</div>
                      </td>
                      <td>
                        <span className="badge badge-info">{p.category}</span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {p.widthMm}mm × {p.thicknessMm}mm
                      </td>
                      <td style={{ fontWeight: 700 }}>{p.availableRolls} rolls</td>
                      <td style={{ fontWeight: 700, color: 'var(--navy)' }}>
                        {p.totalLengthM.toLocaleString()} m
                      </td>
                      <td>
                        {p.isLowStock ? (
                          <span className="badge badge-warning">
                            <AlertTriangle size={12} /> Low Stock
                          </span>
                        ) : (
                          <span className="badge badge-success">In Stock</span>
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => toggleRolls(p._id)}
                        >
                          <Package size={14} />
                          Rolls
                          {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr>
                        <td colSpan={8} style={{ background: '#f8fafc', padding: '16px 20px' }}>
                          {loadingRolls && rolls.length === 0 ? (
                            <span style={{ color: 'var(--text-light)' }}>Loading individual rolls...</span>
                          ) : rolls.length === 0 ? (
                            <span style={{ color: 'var(--text-light)' }}>
                              No rolls recorded for this product yet.
                            </span>
                          ) : (
                            <div>
                              <div
                                style={{
                                  fontWeight: 700,
                                  fontSize: '0.84rem',
                                  color: 'var(--navy)',
                                  marginBottom: '10px',
                                }}
                              >
                                Individual Shelf Rolls ({rolls.length} total)
                              </div>
                              <div
                                style={{
                                  display: 'grid',
                                  gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                                  gap: '10px',
                                }}
                              >
                                {rolls.map((r) => (
                                  <div
                                    key={r._id}
                                    style={{
                                      background: '#fff',
                                      border: '1px solid var(--border)',
                                      borderRadius: '8px',
                                      padding: '12px',
                                      display: 'flex',
                                      flexDirection: 'column',
                                      gap: '6px',
                                    }}
                                  >
                                    <div
                                      style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                      }}
                                    >
                                      <strong style={{ color: 'var(--navy)', fontSize: '0.88rem' }}>
                                        {r.rollCode}
                                      </strong>
                                      <span
                                        className={`badge ${
                                          r.status === 'AVAILABLE'
                                            ? 'badge-success'
                                            : r.status === 'DAMAGED'
                                            ? 'badge-danger'
                                            : 'badge-muted'
                                        }`}
                                      >
                                        {r.status}
                                      </span>
                                    </div>
                                    <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                                      Remaining: <strong>{r.remainingLengthM} m</strong> / {r.originalLengthM} m
                                    </div>
                                    <div style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>
                                      Vendor: {r.vendor?.name || 'N/A'}
                                    </div>
                                    {r.status === 'AVAILABLE' && (
                                      <button
                                        type="button"
                                        className="btn btn-danger-outline btn-sm"
                                        style={{ marginTop: '4px', alignSelf: 'flex-start' }}
                                        onClick={() => handleMarkDamaged(r._id, p._id)}
                                      >
                                        Mark Damaged
                                      </button>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '16px',
          }}
        >
          <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            Page {page} of {totalPages}
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
