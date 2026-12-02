import { useState } from 'react';
import { Package, PlusCircle, Scissors, History } from 'lucide-react';
import InventoryTable from '../components/InventoryTable';
import StockInForm from '../components/StockInForm';
import CutTapeForm from '../components/CutTapeForm';
import StockHistoryTable from '../components/StockHistoryTable';

const TABS = [
  { id: 'inventory', label: 'Inventory View', icon: Package },
  { id: 'stock-in', label: 'Add New Stock', icon: PlusCircle },
  { id: 'cut', label: 'Tape Cutting', icon: Scissors },
  { id: 'history', label: 'Stock History', icon: History },
];

export default function EmployeePortal() {
  const [activeTab, setActiveTab] = useState('inventory');
  const [refreshKey, setRefreshKey] = useState(0);

  function triggerRefresh() {
    setRefreshKey((k) => k + 1);
  }

  return (
    <main style={{ paddingBottom: '48px' }}>
      <section className="portal-header">
        <div className="container portal-header-inner">
          <div className="portal-title">
            <h1>Employee Portal</h1>
            <p>
              Motobond Industries Shop-Floor Operations — Direct access without login credentials
            </p>
          </div>
          <span className="badge badge-info">Roll-Level Metre Tracking Active</span>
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
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>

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
