import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { getEventById } from "../api/eventService";
import { createBooking, createCheckoutSession } from "../api/bookingService";
import { useAuth } from "../context/useAuth";
import { formatDateTime } from "../utils/bookingText";
import { eventPlace } from "../utils/eventText";
import EventCover from "../components/EventCover";

const MAX_PER_BOOKING = 10;

function EventDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState("");

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setEvent(await getEventById(id));
      } catch (err) {
        setError(err.response?.data?.message || "Could not load event");
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  // Coming back from Stripe with the Back button restores this page from cache
  useEffect(() => {
    const handlePageShow = (e) => {
      if (e.persisted) setSubmitting(false);
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  const handleBook = async () => {
    if (!user) {
      navigate("/login", { state: { from: location } });
      return;
    }

    const maxAllowed = Math.min(event.ticketsRemaining, MAX_PER_BOOKING);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > maxAllowed) {
      setBookingError(`Choose between 1 and ${maxAllowed} tickets`);
      return;
    }

    setBookingError("");
    setSubmitting(true);

    try {
      const booking = await createBooking(id, quantity);
      const { checkoutUrl } = await createCheckoutSession(booking._id);
      window.location.assign(checkoutUrl);
    } catch (err) {
      setBookingError(err.response?.data?.message || "Booking failed");
      setSubmitting(false);
    }
  };

  if (loading) return <p>Loading event...</p>;
  if (error) return <p className="error">{error}</p>;

  const soldOut = event.ticketsRemaining === 0;
  const isOwnEvent = user && event.organizer?._id === user.id;

  return (
    <div className="card detail media">
      <EventCover event={event} />
      <div className="card-body">
        <h1>{event.title}</h1>
        <p className="description">{event.description}</p>

        <dl className="facts">
          <dt>When</dt>
          <dd>{formatDateTime(event.date)}</dd>
          <dt>Where</dt>
          <dd>{eventPlace(event)}</dd>
          <dt>Organizer</dt>
          <dd>{event.organizer?.name}</dd>
        </dl>

        <div className="row">
          <span className="price">₹{event.price}</span>
          <span className="muted">
            {soldOut ? "Sold out" : `${event.ticketsRemaining} tickets left`}
          </span>
        </div>

        {isOwnEvent ? (
          <p className="note">You're organizing this event, so you can't book tickets for it.</p>
        ) : (
          !soldOut && (
            <div className="book">
              <label>
                Tickets
                <input
                  type="number"
                  min="1"
                  max={Math.min(event.ticketsRemaining, MAX_PER_BOOKING)}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                />
              </label>
              <p>Total: ₹{event.price * quantity}</p>
              {bookingError && <p className="error">{bookingError}</p>}
              <button onClick={handleBook} disabled={submitting}>
                {submitting ? "Redirecting to payment..." : "Book now"}
              </button>
            </div>
          )
        )}
      </div>
    </div>
  );
}

export default EventDetails;