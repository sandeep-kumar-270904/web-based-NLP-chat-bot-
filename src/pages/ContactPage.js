import './ContactPage.css';

const CONTACT_ITEMS = [
  { icon: '📍', label: 'Address',      value: 'Sangivalasa, Bheemunipatnam Mandal\nVisakhapatnam – 531162, Andhra Pradesh' },
  { icon: '📞', label: 'Phone',        value: '+91-891-2841111\n+91-891-2841114' },
  { icon: '📧', label: 'Email',        value: 'info@anits.edu.in\nprincipal@anits.edu.in' },
  { icon: '🌐', label: 'Website',      value: 'www.anits.edu.in' },
  { icon: '🕘', label: 'Office Hours', value: 'Monday – Saturday\n9:00 AM – 5:00 PM' },
];

const KEY_CONTACTS = [
  { role: 'Principal',     name: 'Prof. V Rajyalakshmi',   email: 'principal@anits.edu.in' },
  { role: 'IIC Convenor',  name: 'Dr. P Murugapandiyan',   email: 'iic@anits.edu.in' },
  { role: 'CSE HOD',       name: 'Prof. M RekhaSundari',   email: 'cse@anits.edu.in' },
  { role: 'ECE HOD',       name: 'Dr. K Sreelakshmi',      email: 'ece@anits.edu.in' },
  { role: 'Admissions',    name: 'Admissions Office',       email: 'admissions@anits.edu.in' },
  { role: 'Placements',    name: 'T&P Cell',                email: 'placements@anits.edu.in' },
];

export default function ContactPage() {
  return (
    <div className="section">
      <h2 className="section-title">Contact Us</h2>
      <p className="section-sub">Reach the ANITS administration team</p>

      <div className="contact-grid">
        {/* Left: contact details */}
        <div className="contact-details">
          {CONTACT_ITEMS.map((item, i) => (
            <div className="contact-item" key={i}>
              <div className="contact-icon">{item.icon}</div>
              <div>
                <div className="contact-label">{item.label}</div>
                <div className="contact-value" style={{ whiteSpace: 'pre-line' }}>{item.value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Right: key contacts table */}
        <div className="card key-contacts">
          <h3 className="key-contacts-title">Key Contacts</h3>
          {KEY_CONTACTS.map((c, i) => (
            <div
              key={i}
              className="key-contact-row"
              style={{ borderBottom: i < KEY_CONTACTS.length - 1 ? '1px solid var(--border)' : 'none' }}
            >
              <div className="key-contact-role">{c.role}</div>
              <div className="key-contact-name">{c.name}</div>
              <a href={`mailto:${c.email}`} className="key-contact-email">{c.email}</a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
