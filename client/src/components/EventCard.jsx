import { Link } from "react-router-dom";
import { formatDateTime } from "../utils/bookingText";
import { eventPlace } from "../utils/eventText";
import EventCover from "./EventCover";

function EventCard({ event }) {
  const soldOut = event.ticketsRemaining === 0;

  return (
    <article className="card event-tile">
      <EventCover event={event} />
      <div className="card-body">
        <h3>
          <Link className="stretched" to={`/events/${event._id}`}>{event.title}</Link>
        </h3>
        <p className="muted">{eventPlace(event)}</p>
        <p className="muted">{formatDateTime(event.date)}</p>
        <p className="muted">Organized by {event.organizer?.name}</p>
        <div className="row">
          <span className="price">₹{event.price}</span>
          <span className="muted">{soldOut ? "Sold out" : `${event.ticketsRemaining} left`}</span>
        </div>
      </div>
    </article>
  );
}

export default EventCard;