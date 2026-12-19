import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getMyEvents } from "../api/eventService";
import { formatDateTime } from "../utils/bookingText";
import { eventPlace } from "../utils/eventText";
import { formatMoney } from "../utils/money";

function CapacityBar({ event }) {
  const soldPct = Math.min(100, (event.sold / event.totalCapacity) * 100);
  const heldPct = Math.min(100 - soldPct, (event.held / event.totalCapacity) * 100);

  return (
    <div className="capacity">
      <div className="bar" aria-hidden="true">
        <span className="bar-sold" style={{ width: `${soldPct}%` }} />
        <span className="bar-held" style={{ width: `${heldPct}%` }} />
      </div>
      <p className="muted">
        {event.sold} sold, {event.held} held, {event.ticketsRemaining} left of {event.totalCapacity}
      </p>
    </div>
  );
}

function EventRow({ event }) {
  return (
    <article className="card">
      <div className="row">
        <h3>
          <Link to={`/events/${event._id}`}>{event.title}</Link>
        </h3>
        <span className="muted">{formatDateTime(event.date)}</span>
      </div>
      <p className="muted">{eventPlace(event)}</p>
      <CapacityBar event={event} />
      <div className="row">
        <span className="price">{formatMoney(event.revenue)}</span>
        <Link className="btn" to={`/dashboard/events/${event._id}/attendees`}>Attendees</Link>
      </div>
    </article>
  );
}

function Dashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [now] = useState(() => Date.now());

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setEvents(await getMyEvents());
      } catch (err) {
        setError(err.response?.data?.message || "Could not load your events");
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  if (loading) return <p>Loading dashboard...</p>;
  if (error) return <p className="error">{error}</p>;

  const upcoming = events.filter((e) => new Date(e.date).getTime() >= now);
  const past = events.filter((e) => new Date(e.date).getTime() < now).reverse();
  const totalSold = events.reduce((sum, e) => sum + e.sold, 0);
  const totalRevenue = events.reduce((sum, e) => sum + e.revenue, 0);

  return (
    <div>
      <div className="row">
        <h1>Dashboard</h1>
        <Link className="btn" to="/create-event">Create event</Link>
      </div>

      <dl className="summary">
        <div>
          <dt>Upcoming events</dt>
          <dd>{upcoming.length}</dd>
        </div>
        <div>
          <dt>Tickets sold</dt>
          <dd>{totalSold}</dd>
        </div>
        <div>
          <dt>Revenue</dt>
          <dd>{formatMoney(totalRevenue)}</dd>
        </div>
      </dl>

      {events.length === 0 && (
        <div className="note">
          <p>You haven't created any events yet.</p>
          <Link className="btn" to="/create-event">Create your first event</Link>
        </div>
      )}

      {upcoming.length > 0 && (
        <>
          <h2 className="section-title">Upcoming</h2>
          <div className="stack wide">
            {upcoming.map((event) => (
              <EventRow key={event._id} event={event} />
            ))}
          </div>
        </>
      )}

      {past.length > 0 && (
        <>
          <h2 className="section-title">Past events</h2>
          <div className="stack wide">
            {past.map((event) => (
              <EventRow key={event._id} event={event} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;