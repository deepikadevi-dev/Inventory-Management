import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Boxes,
  Building2,
  Package,
  PlusCircle,
  Scissors,
  History,
  AlertTriangle,
  Edit3,
  Power,
  Eye,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import InventoryTable from '../components/InventoryTable';
import StockInForm from '../components/StockInForm';
import CutTapeForm from '../components/CutTapeForm';
import StockHistoryTable from '../components/StockHistoryTable';

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Product Management', icon: Boxes },
  { id: 'vendors', label: 'Vendor Management', icon: Building2 },
  { id: 'inventory', label: 'Inventory View', icon: Package },
  { id: 'stock-in', label: 'Add Stock', icon: PlusCircle },
  { id: 'cut', label: 'Tape Cutting', icon: Scissors },
  { id: 'history', label: 'Stock History', icon: History },
];

const CATEGORIES = [
  'VHB Acrylic Foam',
  'Harness & Wire Wrap',
  'High-Temp Masking',
  'NVH & Acoustic',
  'Emblem & Trim Mounting',
  'Surface Protection',
];

const EMPTY_PRODUCT = {
  name: '',
  sku: '',
  category: 'VHB Acrylic Foam',
  widthMm: 19,
  thicknessMm: 1.1,
  brand: 'Motobond Pro',
  standardRollLengthM: 50,
  purchasePrice: 1200,
  sellingPrice: 1550,
  minStockRolls: 3,
  minStockMetres: 100,
};

const EMPTY_VENDOR = {
  name: '',
  contactPerson: '',
  phone: '',
  email: '',
  address: '',
  gstNumber: '',
};

export default function AdminPortal() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [refreshKey, setRefreshKey] = useState(0);

  // Dashboard state
  const [dashboard, setDashboard] = useState(null);
  const [dashLoading, setDashLoading] = useState(true);

  // Product management state
  const [products, setProducts] = useState([]);
  const [prodSearch, setProdSearch] = useState('');
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [editingProductId, setEditingProductId] = useState(null);
  const [showProductForm, setShowProductForm] = useState(false);

  // Vendor management state
  const [vendors, setVendors] = useState([]);
  const [vendorForm, setVendorForm] = useState(EMPTY_VENDOR);
  const [editingVendorId, setEditingVendorId] = useState(null);
  const [showVendorForm, setShowVendorForm] = useState(false);
  const [vendorHistory, setVendorHistory] = useState(null);

  const [feedback, setFeedback] = useState({ type: '', text: '' });

  function triggerRefresh() {
    setRefreshKey((k) => k + 1);
  }

  async function loadDashboard() {
    setDashLoading(true);
    try {
      const data = await apiRequest('/dashboard');
      setDashboard(data);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setDashLoading(false);
    }
  }

  async function loadAllProducts() {
    try {
      const params = new URLSearchParams({
        includeInactive: 'true',
        limit: 'all',
        search: prodSearch,
      });
      const data = await apiRequest(`/products?${params.toString()}`);
      setProducts(data.products || []);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  }

  async function loadVendors() {
    try {
      const data = await apiRequest('/vendors');
      setVendors(data.vendors || []);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  }

  useEffect(() => {
    if (activeTab === 'dashboard') loadDashboard();
    if (activeTab === 'products') loadAllProducts();
    if (activeTab === 'vendors') loadVendors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, refreshKey, prodSearch]);

  async function handleSaveProduct(e) {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      if (editingProductId) {
        await apiRequest(`/products/${editingProductId}`, {
          method: 'PUT',
          body: JSON.stringify(productForm),
        });
        setFeedback({ type: 'success', text: 'Product updated successfully.' });
      } else {
        await apiRequest('/products', {
          method: 'POST',
          body: JSON.stringify(productForm),
        });
        setFeedback({ type: 'success', text: 'New tape product added.' });
      }
      setShowProductForm(false);
      setEditingProductId(null);
      setProductForm(EMPTY_PRODUCT);
      triggerRefresh();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  }

  async function handleToggleProduct(id) {
    try {
      await apiRequest(`/products/${id}/toggle-active`, { method: 'PATCH' });
      triggerRefresh();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  }

  async function handleSaveVendor(e) {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      if (editingVendorId) {
        await apiRequest(`/vendors/${editingVendorId}`, {
          method: 'PUT',
          body: JSON.stringify(vendorForm),
        });
        setFeedback({ type: 'success', text: 'Vendor updated successfully.' });
      } else {
        await apiRequest('/vendors', {
          method: 'POST',
          body: JSON.stringify(vendorForm),
        });
        setFeedback({ type: 'success', text: 'Vendor added successfully.' });
      }
      setShowVendorForm(false);
      setEditingVendorId(null);
      setVendorForm(EMPTY_VENDOR);
      triggerRefresh();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  }

  async function handleViewVendorHistory(vendorId) {
    try {
      const data = await apiRequest(`/vendors/${vendorId}/history`);
      setVendorHistory(data);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  }

  const maxCatMetres = dashboard?.categoryBreakdown?.[0]?.metres || 1;

  return (
    <main style={{ paddingBottom: '56px' }}>
      <section className="portal-header">
        <div className="container portal-header-inner">
          <div className="portal-title">
            <h1>Admin Portal</h1>
            <p>
              Motobond Industries Executive Control — Inventory, Products, Vendors &amp; Low-Stock Alerts
            </p>
          </div>
          {dashboard && (
            <span className={`badge ${dashboard.lowStockCount > 0 ? 'badge-warning' : 'badge-success'}`}>
              <AlertTriangle size={13} />
              {dashboard.lowStockCount} Low-Stock Alert{dashboard.lowStockCount === 1 ? '' : 's'}
            </span>
          )}
        </div>
      </section>

      <div className="container">
        <div className="portal-tabs" role="tablist">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => {
                  setFeedback({ type: '', text: '' });
                  setActiveTab(tab.id);
                }}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {feedback.text && (
          <div className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`}>
            {feedback.text}
          </div>
        )}

        {/* 1. DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div>
            {dashLoading || !dashboard ? (
              <div className="card">Loading dashboard analytics...</div>
            ) : (
              <>
                <div className="grid-4" style={{ marginBottom: '24px' }}>
                  <div className="kpi-card">
                    <div className="kpi-label">Active Tape Products</div>
                    <div className="kpi-value">{dashboard.totalProducts}</div>
                    <div className="kpi-sub">Across 6 automotive categories</div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-label">Total Available Rolls</div>
                    <div className="kpi-value">{dashboard.totalAvailableRolls.toLocaleString()}</div>
                    <div className="kpi-sub">Excludes depleted &amp; damaged</div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-label">Total Inventory Length</div>
                    <div className="kpi-value">
                      {dashboard.totalAvailableMetres.toLocaleString()} m
                    </div>
                    <div className="kpi-sub">Live shelf metre balance</div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-label">Total Inventory Value</div>
                    <div className="kpi-value">
                      ₹{Math.round(dashboard.totalInventoryValue).toLocaleString()}
                    </div>
                    <div className="kpi-sub">Pro-rated by remaining metres</div>
                  </div>
                </div>

                <div className="grid-2" style={{ marginBottom: '24px', alignItems: 'start' }}>
                  {/* Low-Stock Alerts */}
                  <div className="card">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '14px',
                      }}
                    >
                      <h3 style={{ margin: 0, color: 'var(--navy)', fontSize: '1.05rem' }}>
                        Low-Stock Notifications ({dashboard.lowStockCount})
                      </h3>
                      <span className="badge badge-warning">Action Needed</span>
                    </div>

                    {dashboard.lowStockProducts.length === 0 ? (
                      <p style={{ color: 'var(--emerald)', margin: 0 }}>
                        All active products are above minimum stock levels.
                      </p>
                    ) : (
                      <div style={{ maxHeight: '320px', overflowY: 'auto' }}>
                        <table>
                          <thead>
                            <tr>
                              <th>SKU</th>
                              <th>Product</th>
                              <th>Available</th>
                              <th>Min Required</th>
                            </tr>
                          </thead>
                          <tbody>
                            {dashboard.lowStockProducts.map((p) => (
                              <tr key={p._id}>
                                <td style={{ fontWeight: 700 }}>{p.sku}</td>
                                <td>{p.name}</td>
                                <td style={{ color: 'var(--red)', fontWeight: 700 }}>
                                  {p.availableRolls} rolls ({p.totalLengthM}m)
                                </td>
                                <td style={{ color: 'var(--text-muted)' }}>
                                  {p.minStockRolls} rolls / {p.minStockMetres}m
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Category Breakdown */}
                  <div className="card">
                    <h3 style={{ margin: '0 0 16px', color: 'var(--navy)', fontSize: '1.05rem' }}>
                      Inventory by Tape Category
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      {dashboard.categoryBreakdown.map((cat) => {
                        const pct = Math.max(4, Math.round((cat.metres / maxCatMetres) * 100));
                        return (
                          <div key={cat.category}>
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                fontSize: '0.86rem',
                                marginBottom: '5px',
                              }}
                            >
                              <strong>{cat.category}</strong>
                              <span style={{ color: 'var(--text-muted)' }}>
                                {cat.rolls} rolls • {cat.metres.toLocaleString()} m
                              </span>
                            </div>
                            <div
                              style={{
                                height: '8px',
                                borderRadius: '999px',
                                background: 'var(--surface-muted)',
                                overflow: 'hidden',
                              }}
                            >
                              <div
                                style={{
                                  width: `${pct}%`,
                                  height: '100%',
                                  background: 'var(--primary)',
                                  borderRadius: '999px',
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Recent Movements */}
                <div className="card">
                  <h3 style={{ margin: '0 0 14px', color: 'var(--navy)', fontSize: '1.05rem' }}>
                    Recent Stock Movements
                  </h3>
                  <div className="table-wrap" style={{ border: 'none', boxShadow: 'none' }}>
                    <table>
                      <thead>
                        <tr>
                          <th>Time</th>
                          <th>Type</th>
                          <th>Product</th>
                          <th>Roll ID</th>
                          <th>Length</th>
                          <th>Notes</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dashboard.recentTransactions.map((tx) => (
                          <tr key={tx._id}>
                            <td style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                              {new Date(tx.createdAt).toLocaleString()}
                            </td>
                            <td>
                              <span
                                className={`badge ${
                                  tx.type === 'RECEIPT'
                                    ? 'badge-success'
                                    : tx.type === 'CUT'
                                    ? 'badge-info'
                                    : 'badge-danger'
                                }`}
                              >
                                {tx.type}
                              </span>
                            </td>
                            <td style={{ fontWeight: 600 }}>{tx.product?.name || 'Product'}</td>
                            <td>{tx.rollCode || '—'}</td>
                            <td style={{ fontWeight: 700 }}>
                              {tx.type === 'RECEIPT' ? `+${tx.lengthM}m` : `-${tx.lengthM}m`}
                            </td>
                            <td style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                              {tx.notes}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* 2. PRODUCT MANAGEMENT */}
        {activeTab === 'products' && (
          <div>
            <div className="toolbar">
              <input
                className="input"
                style={{ maxWidth: '340px' }}
                placeholder="Filter products by name or SKU..."
                value={prodSearch}
                onChange={(e) => setProdSearch(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setEditingProductId(null);
                  setProductForm(EMPTY_PRODUCT);
                  setShowProductForm((s) => !s);
                }}
              >
                <PlusCircle size={16} />
                {showProductForm ? 'Close Form' : 'Add New Product'}
              </button>
            </div>

            {showProductForm && (
              <form className="card" style={{ marginBottom: '20px' }} onSubmit={handleSaveProduct}>
                <h3 style={{ margin: '0 0 16px', color: 'var(--navy)' }}>
                  {editingProductId ? 'Edit Tape Product' : 'Create New Tape Product'}
                </h3>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Product Name *</label>
                    <input
                      className="input"
                      required
                      value={productForm.name}
                      onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>SKU *</label>
                    <input
                      className="input"
                      required
                      value={productForm.sku}
                      onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Category *</label>
                    <select
                      className="select"
                      value={productForm.category}
                      onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Brand / Manufacturer *</label>
                    <input
                      className="input"
                      required
                      value={productForm.brand}
                      onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Width (mm) *</label>
                    <input
                      type="number"
                      min="1"
                      required
                      className="input"
                      value={productForm.widthMm}
                      onChange={(e) => setProductForm({ ...productForm, widthMm: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Thickness (mm) *</label>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      required
                      className="input"
                      value={productForm.thicknessMm}
                      onChange={(e) =>
                        setProductForm({ ...productForm, thicknessMm: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Standard Roll Length (m) *</label>
                    <input
                      type="number"
                      min="1"
                      required
                      className="input"
                      value={productForm.standardRollLengthM}
                      onChange={(e) =>
                        setProductForm({ ...productForm, standardRollLengthM: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Purchase Price (₹) *</label>
                    <input
                      type="number"
                      min="0"
                      required
                      className="input"
                      value={productForm.purchasePrice}
                      onChange={(e) =>
                        setProductForm({ ...productForm, purchasePrice: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Selling Price (₹) *</label>
                    <input
                      type="number"
                      min="0"
                      required
                      className="input"
                      value={productForm.sellingPrice}
                      onChange={(e) =>
                        setProductForm({ ...productForm, sellingPrice: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Min Stock Rolls</label>
                    <input
                      type="number"
                      min="0"
                      className="input"
                      value={productForm.minStockRolls}
                      onChange={(e) =>
                        setProductForm({ ...productForm, minStockRolls: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Min Stock Metres</label>
                    <input
                      type="number"
                      min="0"
                      className="input"
                      value={productForm.minStockMetres}
                      onChange={(e) =>
                        setProductForm({ ...productForm, minStockMetres: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                  <button type="submit" className="btn btn-primary">
                    {editingProductId ? 'Update Product' : 'Save Product'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setShowProductForm(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Specs</th>
                    <th>Prices (Buy / Sell)</th>
                    <th>Min Alert</th>
                    <th>Stock</th>
                    <th>State</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.slice(0, 60).map((p) => (
                    <tr key={p._id} style={{ opacity: p.isActive ? 1 : 0.6 }}>
                      <td style={{ fontWeight: 700 }}>{p.sku}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{p.name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>{p.brand}</div>
                      </td>
                      <td>{p.category}</td>
                      <td>
                        {p.widthMm}mm × {p.thicknessMm}mm ({p.standardRollLengthM}m)
                      </td>
                      <td>
                        ₹{p.purchasePrice} / ₹{p.sellingPrice}
                      </td>
                      <td>
                        {p.minStockRolls} rolls / {p.minStockMetres}m
                      </td>
                      <td>
                        {p.availableRolls} rolls ({p.totalLengthM}m)
                      </td>
                      <td>
                        <span className={`badge ${p.isActive ? 'badge-success' : 'badge-muted'}`}>
                          {p.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => {
                              setEditingProductId(p._id);
                              setProductForm({
                                name: p.name,
                                sku: p.sku,
                                category: p.category,
                                widthMm: p.widthMm,
                                thicknessMm: p.thicknessMm,
                                brand: p.brand,
                                standardRollLengthM: p.standardRollLengthM,
                                purchasePrice: p.purchasePrice,
                                sellingPrice: p.sellingPrice,
                                minStockRolls: p.minStockRolls,
                                minStockMetres: p.minStockMetres,
                              });
                              setShowProductForm(true);
                            }}
                          >
                            <Edit3 size={13} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => handleToggleProduct(p._id)}
                            title={p.isActive ? 'Deactivate' : 'Reactivate'}
                          >
                            <Power size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {products.length > 60 && (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', marginTop: '10px' }}>
                Showing first 60 of {products.length} products. Use the search box to find specific SKUs.
              </p>
            )}
          </div>
        )}

        {/* 3. VENDOR MANAGEMENT */}
        {activeTab === 'vendors' && (
          <div>
            <div className="toolbar">
              <h2 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--navy)' }}>
                Approved Tape Vendors ({vendors.length})
              </h2>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setEditingVendorId(null);
                  setVendorForm(EMPTY_VENDOR);
                  setShowVendorForm((s) => !s);
                }}
              >
                <PlusCircle size={16} />
                {showVendorForm ? 'Close Form' : 'Add Vendor'}
              </button>
            </div>

            {showVendorForm && (
              <form className="card" style={{ marginBottom: '20px' }} onSubmit={handleSaveVendor}>
                <h3 style={{ margin: '0 0 16px', color: 'var(--navy)' }}>
                  {editingVendorId ? 'Edit Vendor' : 'Add New Vendor'}
                </h3>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Vendor Company Name *</label>
                    <input
                      className="input"
                      required
                      value={vendorForm.name}
                      onChange={(e) => setVendorForm({ ...vendorForm, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Contact Person</label>
                    <input
                      className="input"
                      value={vendorForm.contactPerson}
                      onChange={(e) =>
                        setVendorForm({ ...vendorForm, contactPerson: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input
                      className="input"
                      value={vendorForm.phone}
                      onChange={(e) => setVendorForm({ ...vendorForm, phone: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      className="input"
                      value={vendorForm.email}
                      onChange={(e) => setVendorForm({ ...vendorForm, email: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>GST Number</label>
                    <input
                      className="input"
                      value={vendorForm.gstNumber}
                      onChange={(e) => setVendorForm({ ...vendorForm, gstNumber: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Address</label>
                    <input
                      className="input"
                      value={vendorForm.address}
                      onChange={(e) => setVendorForm({ ...vendorForm, address: e.target.value })}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                  <button type="submit" className="btn btn-primary">
                    {editingVendorId ? 'Update Vendor' : 'Save Vendor'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setShowVendorForm(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="table-wrap" style={{ marginBottom: '20px' }}>
              <table>
                <thead>
                  <tr>
                    <th>Vendor Name</th>
                    <th>Contact</th>
                    <th>Email &amp; Phone</th>
                    <th>Products Supplied</th>
                    <th>Total Rolls / Metres</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {vendors.map((v) => (
                    <tr key={v._id}>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{v.name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>
                          {v.gstNumber || 'GST N/A'}
                        </div>
                      </td>
                      <td>{v.contactPerson || '—'}</td>
                      <td style={{ fontSize: '0.84rem' }}>
                        <div>{v.email || '—'}</div>
                        <div style={{ color: 'var(--text-light)' }}>{v.phone || ''}</div>
                      </td>
                      <td>{v.productCount} products</td>
                      <td>
                        <strong>{v.totalRollsSupplied}</strong> rolls ({v.totalMetresSupplied}m)
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => handleViewVendorHistory(v._id)}
                          >
                            <Eye size={13} /> History
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => {
                              setEditingVendorId(v._id);
                              setVendorForm({
                                name: v.name,
                                contactPerson: v.contactPerson || '',
                                phone: v.phone || '',
                                email: v.email || '',
                                address: v.address || '',
                                gstNumber: v.gstNumber || '',
                              });
                              setShowVendorForm(true);
                            }}
                          >
                            <Edit3 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {vendorHistory && (
              <div className="card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '16px',
                  }}
                >
                  <h3 style={{ margin: 0, color: 'var(--navy)' }}>
                    Purchase History — {vendorHistory.vendor.name}
                  </h3>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setVendorHistory(null)}
                  >
                    Close
                  </button>
                </div>

                <h4 style={{ margin: '0 0 10px', fontSize: '0.92rem', color: 'var(--text-muted)' }}>
                  Products Purchased from this Vendor ({vendorHistory.productsSupplied.length})
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '18px' }}>
                  {vendorHistory.productsSupplied.map((item) => (
                    <span key={item.product._id} className="badge badge-info">
                      {item.product.sku}: {item.totalRolls} rolls ({item.totalMetres}m)
                    </span>
                  ))}
                </div>

                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Product</th>
                      <th>Rolls</th>
                      <th>Total Metres</th>
                      <th>PO Reference</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vendorHistory.receipts.map((rx) => (
                      <tr key={rx._id}>
                        <td style={{ fontSize: '0.84rem' }}>
                          {new Date(rx.createdAt).toLocaleString()}
                        </td>
                        <td>
                          {rx.product?.sku} — {rx.product?.name}
                        </td>
                        <td>{rx.quantityRolls}</td>
                        <td>{rx.lengthM} m</td>
                        <td>{rx.reference || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* SHARED INVENTORY TABS */}
        {activeTab === 'inventory' && (
          <InventoryTable refreshKey={refreshKey} onStockChanged={triggerRefresh} />
        )}
        {activeTab === 'stock-in' && <StockInForm onSuccess={triggerRefresh} />}
        {activeTab === 'cut' && <CutTapeForm onSuccess={triggerRefresh} />}
        {activeTab === 'history' && <StockHistoryTable refreshKey={refreshKey} />}
      </div>
    </main>
  );
}
