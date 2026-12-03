import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Layers,
  Shield,
  Scissors,
  Truck,
  CheckCircle2,
  Factory,
  Cpu,
  Car,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react';
import { apiRequest } from '../api/client';

const TAPE_CATEGORIES = [
  {
    title: 'VHB Acrylic Foam Tapes',
    desc: 'High-strength structural bonding for body side mouldings, spoilers, and roof ditch trims—replacing rivets and spot welds.',
    specs: '0.5mm – 2.0mm • Clear / Grey / Black',
  },
  {
    title: 'Harness & Wire Wrap Tapes',
    desc: 'PET fleece, PVC flame-retardant, and abrasion-resistant cloth tapes engineered for engine bay and cabin wiring harnesses.',
    specs: 'Up to 150°C • Noise & Abrasion Rated',
  },
  {
    title: 'High-Temp Masking Tapes',
    desc: 'Clean-removal crepe, fine-line, and polyimide masking tapes built for OEM e-coat, powder coat, and two-tone paint booths.',
    specs: '140°C – 260°C Bake Cycles • Zero Residue',
  },
  {
    title: 'NVH & Acoustic Tapes',
    desc: 'EPDM, polyurethane foam, and UHMW anti-squeak tapes that eliminate rattles, buzzes, and vibration in interior assemblies.',
    specs: 'Closed-Cell & Flocked • BS/FMVSS 302',
  },
  {
    title: 'Emblem & Trim Mounting',
    desc: 'Precision-slit PE foam and acrylic transfer tapes for OEM badges, pillar appliqués, and weatherstrip sealing.',
    specs: '6mm – 38mm • High Initial Tack',
  },
  {
    title: 'Surface Protection Films',
    desc: 'Low-tack UV-stable transit films and EV battery dielectric wraps protecting painted panels, chrome, and cell modules.',
    specs: '50µm – 200µm • Clean Peel',
  },
];

const INDUSTRIES = [
  {
    icon: Car,
    title: 'Tier 1 OEM Suppliers',
    desc: 'Direct-to-line adhesive rolls for bumper, dashboard, lighting, and seating module integrators.',
  },
  {
    icon: Factory,
    title: 'Tier 2 Component Makers',
    desc: 'Custom-width slit rolls for emblems, mirror housings, acoustic pads, and plastic trim moulders.',
  },
  {
    icon: Cpu,
    title: 'EV Battery & Harness',
    desc: 'Dielectric insulation, thermal barrier, and flame-retardant harness tapes for electric powertrains.',
  },
];

const CAPABILITIES = [
  {
    icon: Scissors,
    title: 'Precision Slitting & Custom Widths',
    desc: 'In-house lathe and rewind slitting from 6mm to 300mm widths with ±0.2mm tolerance.',
  },
  {
    icon: Layers,
    title: '200+ Industrial Tape Grades',
    desc: 'Multi-vendor bulk inventory across VHB, PET fleece, EPDM, polyimide, and transit films.',
  },
  {
    icon: Shield,
    title: 'Roll-Level Length Traceability',
    desc: 'Every roll carries a unique ID tracking original length, cuts issued, and remaining shelf metres.',
  },
  {
    icon: Truck,
    title: 'Just-in-Time Automotive Dispatch',
    desc: '24-hour dispatch readiness to major automotive hubs in Chennai, Pune, Manesar, and Sanand.',
  },
];

export default function LandingPage() {
  const [form, setForm] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    category: 'VHB Acrylic Foam',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await apiRequest('/enquiries', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setFeedback({ type: 'success', text: res.message });
      setForm({
        name: '',
        company: '',
        email: '',
        phone: '',
        category: 'VHB Acrylic Foam',
        message: '',
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main>
      {/* Hero Section */}
      <section className="hero" id="overview">
        <div className="container hero-grid">
          <div>
            <span className="hero-badge">// TIER-1 &amp; TIER-2 OEM ADHESIVE PARTNER</span>
            <h1>Engineered Adhesive Tapes for Modern Automotive Manufacturing</h1>
            <p>
              Motobond Industries stocks 200+ industrial adhesive tape grades in bulk rolls—powering
              automotive branding, trim mounting, wire harnessing, and NVH dampening with real-time
              roll-level inventory control.
            </p>
            <div className="hero-cta">
              <Link to="/employee" className="btn btn-primary">
                Open Employee Portal
                <ArrowRight size={16} />
              </Link>
              <Link to="/admin" className="btn btn-navy">
                Open Admin Portal
              </Link>
              <a href="#contact" className="btn btn-outline">
                Request Bulk Quote
              </a>
            </div>
          </div>

          <div className="hero-stats-card">
            <h3>Motobond Live Operations Overview</h3>
            <div className="hero-stat-grid">
              <div className="hero-stat">
                <strong>200+</strong>
                <span>Active Tape SKUs</span>
              </div>
              <div className="hero-stat">
                <strong>6</strong>
                <span>Automotive Categories</span>
              </div>
              <div className="hero-stat">
                <strong>100%</strong>
                <span>Unique Roll ID Tracking</span>
              </div>
              <div className="hero-stat">
                <strong>24 hr</strong>
                <span>JIT OEM Dispatch</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Products & Categories */}
      <section className="section section-white" id="products">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Product Portfolio</span>
            <h2>Automotive Tape Categories</h2>
            <p>
              Sourced from qualified global and domestic manufacturers, slit to exact assembly-line
              specifications, and tracked down to the last metre.
            </p>
          </div>

          <div className="grid-3">
            {TAPE_CATEGORIES.map((cat) => (
              <article className="card card-hover" key={cat.title}>
                <div className="icon-box">
                  <Layers size={20} />
                </div>
                <h3 style={{ margin: '0 0 8px', fontSize: '1.08rem', color: 'var(--navy)' }}>
                  {cat.title}
                </h3>
                <p style={{ margin: '0 0 14px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  {cat.desc}
                </p>
                <span className="badge badge-info">{cat.specs}</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Industries Served */}
      <section className="section" id="industries">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Industries Served</span>
            <h2>Built for Tier 1 &amp; Tier 2 Automotive Supply Chains</h2>
            <p>
              From exterior emblem stickering to high-voltage EV battery insulation, our tapes meet
              stringent OEM peel, shear, and thermal aging standards.
            </p>
          </div>

          <div className="grid-3">
            {INDUSTRIES.map((item) => {
              const Icon = item.icon;
              return (
                <div className="card card-hover" key={item.title}>
                  <div className="icon-box">
                    <Icon size={20} />
                  </div>
                  <h3 style={{ margin: '0 0 8px', fontSize: '1.08rem', color: 'var(--navy)' }}>
                    {item.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="section section-white" id="capabilities">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Company Capabilities</span>
            <h2>Precision Converting &amp; Zero-Waste Roll Tracking</h2>
            <p>
              When operators cut specific lengths from a bulk roll, the remaining length is
              returned to the shelf with its exact metre balance updated immediately.
            </p>
          </div>

          <div className="grid-2">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <div className="card" key={cap.title} style={{ display: 'flex', gap: '16px' }}>
                  <div className="icon-box" style={{ flexShrink: 0, marginBottom: 0 }}>
                    <Icon size={20} />
                  </div>
                  <div>
                    <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', color: 'var(--navy)' }}>
                      {cap.title}
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                      {cap.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact & Enquiry */}
      <section className="section" id="contact">
        <div className="container grid-2" style={{ alignItems: 'start' }}>
          <div>
            <span className="section-eyebrow">Contact &amp; Enquiries</span>
            <h2 style={{ margin: '0 0 12px', fontSize: '2rem', color: 'var(--navy)' }}>
              Partner with Motobond Industries
            </h2>
            <p style={{ margin: '0 0 24px', color: 'var(--text-muted)' }}>
              Need custom roll widths, bulk OEM pricing, or technical datasheets? Send us your
              requirements and our industrial sales team will respond within one business day.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Phone size={18} color="var(--primary)" />
                <span>+91 44 2710 8840</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Mail size={18} color="var(--primary)" />
                <span>sales@motobondindustries.com</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <MapPin size={18} color="var(--primary)" />
                <span>Plot 14, Auto Ancillary Park, Oragadam, Chennai 602105</span>
              </div>
            </div>

            <div
              className="card"
              style={{ marginTop: '28px', background: 'var(--primary-soft)', borderColor: '#bfdbfe' }}
            >
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <CheckCircle2 size={20} color="var(--primary)" style={{ flexShrink: 0, marginTop: 2 }} />
                <div style={{ fontSize: '0.9rem', color: 'var(--navy)' }}>
                  <strong>Direct Portal Access:</strong> Evaluators and staff can open the{' '}
                  <Link to="/employee" style={{ color: 'var(--primary)', fontWeight: 600 }}>
                    Employee Portal
                  </Link>{' '}
                  or{' '}
                  <Link to="/admin" style={{ color: 'var(--primary)', fontWeight: 600 }}>
                    Admin Portal
                  </Link>{' '}
                  directly without login credentials.
                </div>
              </div>
            </div>
          </div>

          <form className="card" onSubmit={handleSubmit}>
            <h3 style={{ margin: '0 0 18px', color: 'var(--navy)' }}>Send an Enquiry</h3>

            {feedback.text && (
              <div className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`}>
                {feedback.text}
              </div>
            )}

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="enq-name">Your Name *</label>
                <input
                  id="enq-name"
                  className="input"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Karthik Subramanian"
                />
              </div>
              <div className="form-group">
                <label htmlFor="enq-company">Company *</label>
                <input
                  id="enq-company"
                  className="input"
                  required
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  placeholder="e.g. Bharat Auto Trim Ltd"
                />
              </div>
              <div className="form-group">
                <label htmlFor="enq-email">Work Email *</label>
                <input
                  id="enq-email"
                  type="email"
                  className="input"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="name@company.com"
                />
              </div>
              <div className="form-group">
                <label htmlFor="enq-phone">Phone</label>
                <input
                  id="enq-phone"
                  className="input"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98XXX XXXXX"
                />
              </div>
              <div className="form-group full">
                <label htmlFor="enq-category">Tape Category</label>
                <select
                  id="enq-category"
                  className="select"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {TAPE_CATEGORIES.map((c) => (
                    <option key={c.title} value={c.title}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group full">
                <label htmlFor="enq-message">Requirement Details *</label>
                <textarea
                  id="enq-message"
                  className="textarea"
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Specify tape width, roll length, monthly volume, or application..."
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ marginTop: '16px', width: '100%' }}
              disabled={submitting}
            >
              {submitting ? 'Sending Enquiry...' : 'Submit Enquiry'}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
