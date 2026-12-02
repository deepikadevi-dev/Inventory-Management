import { useEffect, useState } from 'react';
import { PlusCircle } from 'lucide-react';
import { apiRequest } from '../api/client';

export default function StockInForm({ onSuccess }) {
  const [products, setProducts] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [productId, setProductId] = useState('');
  const [vendorId, setVendorId] = useState('');
  const [quantityRolls, setQuantityRolls] = useState(5);
  const [lengthPerRollM, setLengthPerRollM] = useState(50);
  const [purchasePrice, setPurchasePrice] = useState('');
  const [purchaseOrderRef, setPurchaseOrderRef] = useState('');
  const [performedBy, setPerformedBy] = useState('Receiving Staff');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    async function loadOptions() {
      try {
        const [prodData, vendData] = await Promise.all([
          apiRequest('/products?limit=all'),
          apiRequest('/vendors'),
        ]);
        const prodList = prodData.products || [];
        const vendList = vendData.vendors || [];
        setProducts(prodList);
        setVendors(vendList);
        if (prodList.length > 0) {
          setProductId(prodList[0]._id);
          setLengthPerRollM(prodList[0].standardRollLengthM);
          setPurchasePrice(prodList[0].purchasePrice);
        }
        if (vendList.length > 0) {
          setVendorId(vendList[0]._id);
        }
      } catch (err) {
        setFeedback({ type: 'error', text: err.message });
      }
    }
    loadOptions();
  }, []);

  function handleProductChange(id) {
    setProductId(id);
    const found = products.find((p) => p._id === id);
    if (found) {
      setLengthPerRollM(found.standardRollLengthM);
      setPurchasePrice(found.purchasePrice);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await apiRequest('/rolls/stock-in', {
        method: 'POST',
        body: JSON.stringify({
          productId,
          vendorId,
          quantityRolls: Number(quantityRolls),
          lengthPerRollM: Number(lengthPerRollM),
          purchasePrice: purchasePrice === '' ? undefined : Number(purchasePrice),
          purchaseOrderRef,
          performedBy,
          notes,
        }),
      });
      setFeedback({ type: 'success', text: res.message });
      setPurchaseOrderRef('');
      setNotes('');
      if (onSuccess) onSuccess();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  const totalMetresPreview =
    (Number(quantityRolls) || 0) > 0 && (Number(lengthPerRollM) || 0) > 0
      ? (Number(quantityRolls) * Number(lengthPerRollM)).toFixed(2)
      : '0';

  return (
    <form className="card" onSubmit={handleSubmit} style={{ maxWidth: '780px' }}>
      <h2 style={{ margin: '0 0 6px', fontSize: '1.25rem', color: 'var(--navy)' }}>
        Add New Stock (Receive Rolls)
      </h2>
      <p style={{ margin: '0 0 20px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
        Each received roll is assigned a unique Roll ID and added immediately to available shelf inventory.
      </p>

      {feedback.text && (
        <div className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`}>
          {feedback.text}
        </div>
      )}

      <div className="form-grid">
        <div className="form-group full">
          <label htmlFor="stockin-product">Select Tape Product *</label>
          <select
            id="stockin-product"
            className="select"
            required
            value={productId}
            onChange={(e) => handleProductChange(e.target.value)}
          >
            {products.map((p) => (
              <option key={p._id} value={p._id}>
                {p.sku} — {p.name} (Current: {p.availableRolls} rolls / {p.totalLengthM}m)
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="stockin-vendor">Vendor / Supplier *</label>
          <select
            id="stockin-vendor"
            className="select"
            required
            value={vendorId}
            onChange={(e) => setVendorId(e.target.value)}
          >
            {vendors.map((v) => (
              <option key={v._id} value={v._id}>
                {v.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="stockin-po">Purchase Order / Invoice Ref</label>
          <input
            id="stockin-po"
            className="input"
            value={purchaseOrderRef}
            onChange={(e) => setPurchaseOrderRef(e.target.value)}
            placeholder="e.g. PO-2026-089"
          />
        </div>

        <div className="form-group">
          <label htmlFor="stockin-qty">Number of Rolls Received *</label>
          <input
            id="stockin-qty"
            type="number"
            min="1"
            max="500"
            required
            className="input"
            value={quantityRolls}
            onChange={(e) => setQuantityRolls(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="stockin-len">Length per Roll (metres) *</label>
          <input
            id="stockin-len"
            type="number"
            min="0.5"
            step="0.5"
            required
            className="input"
            value={lengthPerRollM}
            onChange={(e) => setLengthPerRollM(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="stockin-price">Unit Purchase Price (₹ per roll)</label>
          <input
            id="stockin-price"
            type="number"
            min="0"
            className="input"
            value={purchasePrice}
            onChange={(e) => setPurchasePrice(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="stockin-staff">Received By</label>
          <input
            id="stockin-staff"
            className="input"
            value={performedBy}
            onChange={(e) => setPerformedBy(e.target.value)}
          />
        </div>

        <div className="form-group full">
          <label htmlFor="stockin-notes">Notes</label>
          <input
            id="stockin-notes"
            className="input"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Batch inspection or shelf location notes..."
          />
        </div>
      </div>

      <div
        style={{
          marginTop: '18px',
          padding: '14px 16px',
          background: 'var(--primary-soft)',
          borderRadius: '8px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div style={{ fontSize: '0.92rem', color: 'var(--navy)' }}>
          Total Stock Addition: <strong>{quantityRolls || 0} rolls</strong> ={' '}
          <strong>{totalMetresPreview} metres</strong>
        </div>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          <PlusCircle size={16} />
          {submitting ? 'Recording Stock...' : 'Add Stock to Inventory'}
        </button>
      </div>
    </form>
  );
}
