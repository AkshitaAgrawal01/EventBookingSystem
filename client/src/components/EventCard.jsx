import { Link } from "react-router-dom";
import { formatDate } from "../utils/bookingText";

function EventCard({ event }) {
  return (
    <article className="card event-tile">
      <h3>{event.title}</h3>
      <p className="muted">{event.venue}</p>
      <p className="muted">{formatDate(event.date)}</p>
      <p className="muted">Organized by {event.organizer?.name}</p>
      <div className="row">
        <span className="price">₹{event.price}</span>
        <span className="muted">
          {event.ticketsRemaining === 0 ? "Sold out" : `${event.ticketsRemaining} left`}
        </span>
      </div>
      <Link className="btn" to={`/events/${event._id}`}>View details</Link>
    </article>
  );
}

export default EventCard;