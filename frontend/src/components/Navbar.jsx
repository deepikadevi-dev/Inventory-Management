import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ShieldCheck, Wrench } from 'lucide-react';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark">M</span>
          <span>Motobond Industries</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <a href="/#overview">Overview</a>
          <a href="/#products">Tape Categories</a>
          <a href="/#industries">Industries</a>
          <a href="/#capabilities">Capabilities</a>
          <a href="/#contact">Contact</a>
        </nav>

        <div className="nav-actions">
          <Link
            to="/employee"
            className={`btn btn-sm ${pathname === '/employee' ? 'btn-primary' : 'btn-outline'}`}
          >
            <Wrench size={15} />
            Employee Portal
          </Link>
          <Link
            to="/admin"
            className={`btn btn-sm ${pathname === '/admin' ? 'btn-navy' : 'btn-outline'}`}
          >
            <ShieldCheck size={15} />
            Admin Portal
          </Link>
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label="Toggle navigation menu"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {menuOpen && (
        <div
          style={{
            borderTop: '1px solid var(--border)',
            background: '#fff',
            padding: '16px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <a href="/#overview" onClick={() => setMenuOpen(false)}>Overview</a>
          <a href="/#products" onClick={() => setMenuOpen(false)}>Tape Categories</a>
          <a href="/#industries" onClick={() => setMenuOpen(false)}>Industries</a>
          <a href="/#capabilities" onClick={() => setMenuOpen(false)}>Capabilities</a>
          <a href="/#contact" onClick={() => setMenuOpen(false)}>Contact</a>
          <div style={{ display: 'flex', gap: '10px', paddingTop: '8px' }}>
            <Link to="/employee" className="btn btn-primary btn-sm" onClick={() => setMenuOpen(false)}>
              Employee Portal
            </Link>
            <Link to="/admin" className="btn btn-navy btn-sm" onClick={() => setMenuOpen(false)}>
              Admin Portal
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
