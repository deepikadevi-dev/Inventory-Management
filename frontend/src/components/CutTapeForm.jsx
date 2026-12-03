import { useEffect, useState } from 'react';
import { Scissors } from 'lucide-react';
import { apiRequest } from '../api/client';

export default function CutTapeForm({ onSuccess }) {
  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState('');
  const [rolls, setRolls] = useState([]);
  const [rollId, setRollId] = useState('');
  const [cutLengthM, setCutLengthM] = useState('');
  const [performedBy, setPerformedBy] = useState('Shop Floor Operator');
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');

  const [loadingRolls, setLoadingRolls] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await apiRequest('/products?limit=all');
        const list = data.products || [];
        setProducts(list);
        if (list.length > 0) {
          setProductId(list[0]._id);
        }
      } catch (err) {
        setFeedback({ type: 'error', text: err.message });
      }
    }
    loadProducts();
  }, []);

  async function loadAvailableRolls(pid) {
    if (!pid) return;
    setLoadingRolls(true);
    try {
      const data = await apiRequest(`/rolls?productId=${pid}&status=AVAILABLE`);
      const list = (data.rolls || []).filter((r) => r.remainingLengthM > 0);
      setRolls(list);
      setRollId(list.length > 0 ? list[0]._id : '');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setLoadingRolls(false);
    }
  }

  useEffect(() => {
    loadAvailableRolls(productId);
  }, [productId]);

  const selectedRoll = rolls.find((r) => r._id === rollId) || null;
  const cutNum = Number(cutLengthM);
  const isValidCut =
    selectedRoll &&
    Number.isFinite(cutNum) &&
    cutNum > 0 &&
    cutNum <= selectedRoll.remainingLengthM;
  const previewRemaining =
    selectedRoll && Number.isFinite(cutNum) && cutNum > 0
      ? Number((selectedRoll.remainingLengthM - cutNum).toFixed(2))
      : selectedRoll
      ? selectedRoll.remainingLengthM
      : 0;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedRoll) return;
    if (cutNum > selectedRoll.remainingLengthM) {
      setFeedback({
        type: 'error',
        text: `Cannot cut ${cutNum}m: selected roll only has ${selectedRoll.remainingLengthM}m remaining.`,
      });
      return;
    }

    setSubmitting(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await apiRequest('/rolls/cut', {
        method: 'POST',
        body: JSON.stringify({
          rollId,
          cutLengthM: cutNum,
          performedBy,
          reference,
          notes,
        }),
      });
      setFeedback({ type: 'success', text: res.message });
      setCutLengthM('');
      setReference('');
      setNotes('');
      await loadAvailableRolls(productId);
      if (onSuccess) onSuccess();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit} style={{ maxWidth: '780px' }}>
      <h2 style={{ margin: '0 0 6px', fontSize: '1.25rem', color: 'var(--navy)' }}>
        Tape Cutting / Stock Reduction
      </h2>
      <p style={{ margin: '0 0 20px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
        Select a tape product and a specific roll. The remaining length is automatically updated and
        retained on the shelf.
      </p>

      {feedback.text && (
        <div className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`}>
          {feedback.text}
        </div>
      )}

      <div className="form-grid">
        <div className="form-group full">
          <label htmlFor="cut-product">Select Tape Product *</label>
          <select
            id="cut-product"
            className="select"
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
          >
            {products.map((p) => (
              <option key={p._id} value={p._id}>
                {p.sku} — {p.name} ({p.availableRolls} rolls / {p.totalLengthM}m)
              </option>
            ))}
          </select>
        </div>

        <div className="form-group full">
          <label htmlFor="cut-roll">Select Available Roll *</label>
          <select
            id="cut-roll"
            className="select"
            disabled={loadingRolls || rolls.length === 0}
            value={rollId}
            onChange={(e) => setRollId(e.target.value)}
          >
            {loadingRolls ? (
              <option>Loading available rolls...</option>
            ) : rolls.length === 0 ? (
              <option value="">No available rolls for this product</option>
            ) : (
              rolls.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.rollCode} — {r.remainingLengthM}m remaining (of {r.originalLengthM}m) •{' '}
                  {r.vendor?.name || 'Vendor'}
                </option>
              ))
            )}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="cut-length">Required Cutting Length (metres) *</label>
          <input
            id="cut-length"
            type="number"
            min="0.1"
            step="0.1"
            required
            className="input"
            value={cutLengthM}
            onChange={(e) => setCutLengthM(e.target.value)}
            placeholder={selectedRoll ? `Max ${selectedRoll.remainingLengthM}m` : 'Enter metres'}
          />
        </div>

        <div className="form-group">
          <label htmlFor="cut-ref">Job Card / Work Order</label>
          <input
            id="cut-ref"
            className="input"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="e.g. JOB-4210"
          />
        </div>

        <div className="form-group">
          <label htmlFor="cut-staff">Operator Name</label>
          <input
            id="cut-staff"
            className="input"
            value={performedBy}
            onChange={(e) => setPerformedBy(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="cut-notes">Notes</label>
          <input
            id="cut-notes"
            className="input"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Bumper trim line cut"
          />
        </div>
      </div>

      {selectedRoll && (
        <div
          style={{
            marginTop: '18px',
            padding: '16px',
            borderRadius: '10px',
            background: previewRemaining < 0 ? 'var(--red-soft)' : 'rgba(241, 245, 249, 0.9)',
            border: `1.5px solid ${previewRemaining < 0 ? '#fca5a5' : 'var(--border)'}`,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '8px',
              fontSize: '0.9rem',
            }}
          >
            <div>
              Current Roll (<strong className="mono">{selectedRoll.rollCode}</strong>):{' '}
              <strong className="mono">{selectedRoll.remainingLengthM} m</strong>
            </div>
            {cutLengthM !== '' && (
              <div>
                {previewRemaining < 0 ? (
                  <span style={{ color: 'var(--red)', fontWeight: 700 }}>
                    Error: Cut length exceeds available roll length!
                  </span>
                ) : (
                  <span className="mono" style={{ color: 'var(--emerald)', fontWeight: 700 }}>
                    After Cut: {previewRemaining} m{' '}
                    {previewRemaining === 0 ? '(DEPLETED)' : '(RETURNED TO SHELF)'}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Digital Caliper Gauge */}
          <div className="caliper-track" aria-label="Remaining roll length gauge">
            <div
              className={`caliper-fill ${previewRemaining < 0 ? 'danger' : ''}`}
              style={{
                width: `${
                  previewRemaining < 0
                    ? 100
                    : Math.max(
                        0,
                        Math.min(
                          100,
                          Math.round((previewRemaining / selectedRoll.originalLengthM) * 100)
                        )
                      )
                }%`,
              }}
            />
            <div className="caliper-ticks" />
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: '10px',
              flexWrap: 'wrap',
              gap: '10px',
            }}
          >
            <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-light)' }}>
              0m ── ORIGINAL: {selectedRoll.originalLengthM}m
            </span>
            <button type="submit" className="btn btn-navy" disabled={!isValidCut || submitting}>
              <Scissors size={16} />
              {submitting ? 'Updating Roll...' : 'Confirm Tape Cut'}
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
