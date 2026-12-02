import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h4>Motobond Industries</h4>
            <p style={{ margin: '0 0 12px', fontSize: '0.9rem', maxWidth: '360px', lineHeight: 1.6 }}>
              Precision automotive adhesive tape solutions for Tier 1 and Tier 2 OEM suppliers.
              Supplying 200+ engineered roll grades with roll-level length traceability.
            </p>
            <p style={{ margin: 0, fontSize: '0.84rem', color: '#94a3b8' }}>
              Plot 14, Auto Ancillary Park, Oragadam, Chennai, TN 602105
            </p>
          </div>

          <div>
            <h4>Solutions</h4>
            <ul>
              <li><a href="/#products">VHB Acrylic Foam Tapes</a></li>
              <li><a href="/#products">Harness &amp; Wire Wrap</a></li>
              <li><a href="/#products">High-Temp Masking</a></li>
              <li><a href="/#products">NVH &amp; Acoustic Tapes</a></li>
              <li><a href="/#capabilities">Custom Precision Slitting</a></li>
            </ul>
          </div>

          <div>
            <h4>Operations Portals</h4>
            <ul>
              <li><Link to="/employee">Employee Portal (No Login)</Link></li>
              <li><Link to="/admin">Admin Portal (No Login)</Link></li>
              <li><a href="/#contact">Request Bulk Quote</a></li>
              <li><a href="/sitemap.xml">XML Sitemap</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} Motobond Industries. All rights reserved.</span>
          <span>IATF 16949 &amp; ISO 9001:2015 Compliant Supply</span>
        </div>
      </div>
    </footer>
  );
}
