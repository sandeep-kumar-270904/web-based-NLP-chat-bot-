import './EventCard.css';

export default function EventCard({ event, dark = false }) {
  return (
    <div className={`event-card${dark ? ' event-card--dark' : ''}`}>
      <span className="event-type">{event.type}</span>
      <h3 className="event-title">{event.title}</h3>
      <div className="event-date">📅 {event.date} &nbsp;·&nbsp; {event.dept}</div>
      <p className="event-desc">{event.desc}</p>
    </div>
  );
}
