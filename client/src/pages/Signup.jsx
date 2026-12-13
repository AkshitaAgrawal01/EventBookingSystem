import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { signup } from "../api/authService";
import { useAuth } from "../context/useAuth";

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { setUser } = useAuth();
  const navigate = useNavigate();
  
  const location = useLocation();
  const from = location.state?.from;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const data = await signup(name, email, password, role);
      setUser(data.user);
      navigate(from ? `${from.pathname}${from.search}` : "/", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed");
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h1>Create your account</h1>
      {error && <p className="error">{error}</p>}

      <label>
        Name
        <input
          autoComplete="name"
          minLength={2}
          maxLength={50}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </label>

      <label>
        Email
        <input
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </label>

      <label>
        Password
        <input
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </label>

      <label>
        Account type
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="user">Attendee: I want to book events</option>
          <option value="organizer">Organizer: I want to create events</option>
        </select>
      </label>

      <button type="submit" disabled={submitting}>
        {submitting ? "Creating account..." : "Create account"}
      </button>

      <p className="muted">
        Already have an account? <Link to="/login" state={location.state}>Log in</Link>
      </p>
    </form>
  );
}

export default Signup;