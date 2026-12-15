import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { BRAND } from "../config/brand";

function Footer() {
  const { user } = useAuth();

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <p className="brand">{BRAND}</p>
          <p className="muted">Browse events, book tickets, and pay securely.</p>
        </div>
        <nav aria-label="Footer" className="footer-links">
          <Link to="/events">Events</Link>
          {user ? <Link to="/my-bookings">My bookings</Link> : <Link to="/login">Log in</Link>}
        </nav>
      </div>
      <p className="muted footer-note">
        Demo project. Payments run in Stripe test mode, so use the test card
        4242 4242 4242 4242 with any future date and any CVC.
      </p>
    </footer>
  );
}

export default Footer;