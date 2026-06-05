import { useNavigate } from 'react-router-dom';
import EventCard from '../components/EventCard';
import DepartmentCard from '../components/DepartmentCard';
import DEPARTMENTS from '../data/departments';
import EVENTS from '../data/events';
import './HomePage.css';

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div>
      {/* ── Hero ── */}
      <section className="hero">
        <div className="hero-badge">Est. 2001 · NAAC Accredited · JNTUK Affiliated</div>
        <h1 className="hero-h1">
          Anil Neerukonda Institute of<br />
          <span className="hero-highlight">Technology &amp; Sciences</span>
        </h1>
        <p className="hero-sub">Shaping Future Engineers in Visakhapatnam, Andhra Pradesh</p>

        <div className="hero-btns">
          <button className="btn-primary" onClick={() => navigate('/chat')}>
            💬 Ask AI Assistant
          </button>
          <button className="btn-outline" onClick={() => navigate('/departments')}>
            Explore Departments
          </button>
        </div>

        <div className="hero-stats">
          {[
            { num: '6,000+', label: 'Students' },
            { num: '200+',   label: 'Faculty' },
            { num: '20+',    label: 'Years' },
            { num: '8',      label: 'Departments' },
          ].map(s => (
            <div className="hero-stat" key={s.label}>
              <div className="hero-stat-num">{s.num}</div>
              <div className="hero-stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Departments preview ── */}
      <section className="section">
        <h2 className="section-title">Our Departments</h2>
        <p className="section-sub">World-class infrastructure and research facilities</p>
        <div className="grid-3">
          {DEPARTMENTS.slice(0, 3).map(d => (
            <DepartmentCard key={d.code} dept={d} />
          ))}
        </div>
        <div style={{ marginTop: 24 }}>
          <button className="btn-primary" onClick={() => navigate('/departments')}>
            View All Departments →
          </button>
        </div>
      </section>

      {/* ── Events preview ── */}
      <section className="home-events-section">
        <div className="section" style={{ maxWidth: 1200, margin: '0 auto' }}>
          <h2 className="section-title" style={{ color: 'white' }}>Upcoming Events</h2>
          <p className="section-sub" style={{ color: 'rgba(255,255,255,0.5)' }}>
            Stay updated with campus activities
          </p>
          <div className="grid-2">
            {EVENTS.slice(0, 2).map((e, i) => (
              <EventCard key={i} event={e} dark />
            ))}
          </div>
          <div style={{ marginTop: 24 }}>
            <button className="btn-outline" onClick={() => navigate('/events')}>
              View All Events →
            </button>
          </div>
        </div>
      </section>

      {/* ── AI CTA ── */}
      <section className="section home-cta">
        <div className="cta-inner">
          <div className="cta-icon">🤖</div>
          <h2 className="cta-title">Have a Question?</h2>
          <p className="cta-desc">
            Ask our AI assistant in English, Telugu, Hindi, or any language — and get instant answers
            about admissions, fees, timetables, events, and more.
          </p>
          <button className="btn-primary" onClick={() => navigate('/chat')}>
            Start Chatting →
          </button>
        </div>
      </section>
    </div>
  );
}
