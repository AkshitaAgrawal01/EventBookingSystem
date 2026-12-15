import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { logout as logoutService } from "../api/authService";
import { BRAND } from "../config/brand";

function Navbar() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutService();
    setUser(null);
    navigate("/login");
  };

  return (
    <nav className="nav">
      <Link to="/" className="brand">{BRAND}</Link>
      <div className="nav-links">
        <NavLink to="/events">Events</NavLink>
        {user ? (
          <>
            <NavLink to="/my-bookings">My bookings</NavLink>
            {user.role === "organizer" && <NavLink to="/create-event">Create event</NavLink>}
            <span className="user-chip">
              <span className="avatar" aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span>
              <span>
                {user.name}
                <small className="muted">{user.role === "organizer" ? "Organizer" : "Attendee"}</small>
              </span>
            </span>
            <button onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Log in</NavLink>
            <NavLink to="/signup">Sign up</NavLink>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;