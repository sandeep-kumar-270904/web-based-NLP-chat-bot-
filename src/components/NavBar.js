import { NavLink } from 'react-router-dom';
import './NavBar.css';

const LINKS = [
  { to: '/',            label: 'Home' },
  { to: '/departments', label: 'Departments' },
  { to: '/events',      label: 'Events' },
  { to: '/chat',        label: '💬 AI Assistant' },
  { to: '/admin',       label: 'Admin' },
  { to: '/contact',     label: 'Contact' },
];

export default function NavBar() {
  return (
    <nav className="navbar">
      <NavLink to="/" className="navbar-brand">
        <div className="navbar-logo">A</div>
        <div>
          <div className="navbar-title">ANITS</div>
          <div className="navbar-subtitle">Campus Assistant</div>
        </div>
      </NavLink>

      <div className="navbar-links">
        {LINKS.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `navbar-link${isActive ? ' active' : ''}`}
          >
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
