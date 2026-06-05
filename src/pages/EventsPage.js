import EventCard from '../components/EventCard';
import EVENTS from '../data/events';

export default function EventsPage() {
  return (
    <div className="section">
      <h2 className="section-title">Events &amp; Activities</h2>
      <p className="section-sub">Workshops, hackathons, and tech fests for all departments</p>
      <div className="grid-2">
        {EVENTS.map((e, i) => (
          <EventCard key={i} event={e} />
        ))}
      </div>
    </div>
  );
}
