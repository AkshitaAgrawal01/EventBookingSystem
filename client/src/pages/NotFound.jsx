import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="card narrow">
      <h1>Page not found</h1>
      <p>The page you're looking for doesn't exist or has moved.</p>
      <Link className="btn" to="/events">Browse events</Link>
    </div>
  );
}

export default NotFound;