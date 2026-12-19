import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createEvent } from "../api/eventService";
import { CATEGORIES } from "../utils/categories";
import { CITIES } from "../utils/cities";
import EventCover from "../components/EventCover";

// <input type="datetime-local"> wants "2027-03-20T19:30" in the user's own time zone
const toLocalInputValue = (date) => {
  const shifted = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return shifted.toISOString().slice(0, 16);
};

function CreateEvent() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    venue: "",
    city: "",
    category: "",
    imageUrl: "",
    startsAt: "",
    price: "",
    totalCapacity: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [earliestStart] = useState(() => toLocalInputValue(new Date()));

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const price = Number(form.price);
    const totalCapacity = Number(form.totalCapacity);
    const startDate = new Date(form.startsAt);
    const imageUrl = form.imageUrl.trim();

    if (Number.isNaN(startDate.getTime())) {
      setError("Enter a valid date and time");
      return;
    }
    if (startDate <= new Date()) {
      setError("Event start must be in the future");
      return;
    }
    if (imageUrl && !imageUrl.startsWith("https://")) {
      setError("Image link must start with https://");
      return;
    }
    if (!Number.isInteger(price) || price < 1 || price > 100000) {
      setError("Price must be a whole number from ₹1 to ₹100000");
      return;
    }
    if (!Number.isInteger(totalCapacity) || totalCapacity < 1 || totalCapacity > 100000) {
      setError("Capacity must be a whole number from 1 to 100000");
      return;
    }

    setSubmitting(true);

    try {
      const event = await createEvent({
        title: form.title,
        description: form.description,
        venue: form.venue,
        city: form.city,
        category: form.category,
        imageUrl,
        date: startDate.toISOString(),
        price,
        totalCapacity,
      });
      navigate(`/events/${event._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not create event");
      setSubmitting(false);
    }
  };

  return (
    <form className="form-wide" onSubmit={handleSubmit}>
      <h1>Create event</h1>
      {error && <p className="error">{error}</p>}

      <label>
        Title
        <input name="title" maxLength={100} value={form.title} onChange={handleChange} required />
      </label>

      <label>
        Description
        <textarea
          name="description"
          maxLength={2000}
          value={form.description}
          onChange={handleChange}
          required
        />
      </label>

      <div className="field-row">
        <label>
          Category
          <select name="category" value={form.category} onChange={handleChange} required>
            <option value="">Choose a category</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>

        <label>
          City
          <select name="city" value={form.city} onChange={handleChange} required>
            <option value="">Choose a city</option>
            {CITIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>

      <label>
        Venue
        <input name="venue" maxLength={150} value={form.venue} onChange={handleChange} required />
      </label>

      <label>
        Starts at
        <input
          name="startsAt"
          type="datetime-local"
          min={earliestStart}
          value={form.startsAt}
          onChange={handleChange}
          required
        />
      </label>

      <label>
        Cover image link (optional)
        <input
          name="imageUrl"
          type="url"
          placeholder="https://..."
          value={form.imageUrl}
          onChange={handleChange}
        />
      </label>
      {form.imageUrl.trim() && (
        <div className="preview">
          <EventCover
            key={form.imageUrl}
            event={{ imageUrl: form.imageUrl.trim(), category: form.category || "Other" }}
          />
        </div>
      )}

      <div className="field-row">
        <label>
          Price per ticket (₹)
          <input
            name="price"
            type="number"
            min="1"
            max="100000"
            step="1"
            value={form.price}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Total tickets
          <input
            name="totalCapacity"
            type="number"
            min="1"
            max="100000"
            step="1"
            value={form.totalCapacity}
            onChange={handleChange}
            required
          />
        </label>
      </div>

      <button type="submit" disabled={submitting}>
        {submitting ? "Creating..." : "Create event"}
      </button>
    </form>
  );
}

export default CreateEvent;