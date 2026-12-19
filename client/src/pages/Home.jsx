import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getEvents } from "../api/eventService";
import { useAuth } from "../context/useAuth";
import EventCard from "../components/EventCard";
import { eventPlace } from "../utils/eventText";

const STEPS = [
  {
    title: "Pick an event",
    text: "Browse what's coming up and choose how many tickets you need.",
  },
  {
    title: "We hold your tickets",
    text: "They're reserved for 10 minutes while you pay, so nobody can take them from you.",
  },
  {
    title: "Pay and you're in",
    text: "Checkout is handled by Stripe. Your booking is confirmed as soon as the payment clears.",
  },
];

function NextUpTicket({ event }) {
  const date = new Date(event.date);
  const day = date.toLocaleDateString(undefined, { day: "numeric" });
  const month = date.toLocaleDateString(undefined, { month: "short" });
  const time = date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

  return (
    <Link to={`/events/${event._id}`} className="ticket">
      <div className="ticket-main">
        <p className="muted">Next up</p>
        <h2>{event.title}</h2>
        <p className="muted">{eventPlace(event)}</p>
        <p className="price">₹{event.price}</p>
      </div>
      <time className="ticket-stub" dateTime={event.date}>
        <span className="stub-day">{day}</span>
        <span className="stub-month">{month}</span>
        <span className="stub-time">{time}</span>
      </time>
    </Link>
  );
}

function Home() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error

  useEffect(() => {
    let cancelled = false;

    const loadEvents = async () => {
      try {
        const data = await getEvents({ limit: 4 });
        if (!cancelled) {
          setEvents(data.events);
          setStatus("ready");
        }
      } catch {
        if (!cancelled) setStatus("error");
      }
    };

    loadEvents();
    return () => {
      cancelled = true;
    };
  }, []);

  const [nextEvent, ...others] = events;
  const comingUp = others.slice(0, 3);

  const canHost = !user || user.role === "organizer";
  const hostLink = user ? "/create-event" : "/signup";
  const hostLabel = user ? "Create an event" : "Host an event";

  return (
    <div>
      <section className="hero">
        <div>
          <h1>Find an event worth going to.</h1>
          <p className="lead">
            Pick your tickets, pay securely, and we hold them for you while you check out.
          </p>
          <div className="actions">
            <Link className="btn" to="/events">Browse events</Link>
            {canHost && <Link className="btn ghost" to={hostLink}>{hostLabel}</Link>}
          </div>
        </div>

        <div>
          {status === "loading" && <div className="ticket ticket-loading" aria-hidden="true" />}
          {status === "ready" && nextEvent && <NextUpTicket event={nextEvent} />}
          {status === "ready" && !nextEvent && (
            <div className="ticket">
              <div className="ticket-main">
                <h2>No events yet</h2>
                <p className="muted">Check back soon, or be the first to host one.</p>
              </div>
            </div>
          )}
        </div>
      </section>

      {status === "error" && (
        <p className="error">We couldn't load events right now. Please try again in a moment.</p>
      )}

      {comingUp.length > 0 && (
        <section className="section">
          <div className="row">
            <h2>Coming up</h2>
            <Link to="/events">See all events</Link>
          </div>
          <div className="grid">
            {comingUp.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        </section>
      )}

      <section className="section how">
        <h2>How it works</h2>
        <ol className="steps">
          {STEPS.map((step) => (
            <li key={step.title}>
              <div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {canHost && (
        <section className="card host">
          <div>
            <h2>Hosting something?</h2>
            <p className="muted">
              Create an event in a minute: set the date, the price, and how many tickets you want to sell.
            </p>
          </div>
          <Link className="btn" to={hostLink}>{hostLabel}</Link>
        </section>
      )}
    </div>
  );
}

export default Home;