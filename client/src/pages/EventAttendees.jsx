import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getEventAttendees } from "../api/eventService";
import { formatDateTime } from "../utils/bookingText";

// A cell starting with = + - or @ can run as a formula when opened in Excel,
// so those get a leading apostrophe. Quotes are doubled, as CSV requires.
const csvCell = (value) => {
  let text = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

const downloadCsv = (title, attendees) => {
  const rows = [
    ["Name", "Email", "Tickets", "Booked on"],
    ...attendees.map((a) => [a.user?.name, a.user?.email, a.quantity, new Date(a.createdAt).toISOString()]),
  ];
  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");

  // The leading \ufeff makes Excel read names with accents correctly
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "event";
  link.href = url;
  link.download = `${slug}-attendees.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

function EventAttendees() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAttendees = async () => {
      try {
        setData(await getEventAttendees(id));
      } catch (err) {
        setError(err.response?.data?.message || "Could not load attendees");
      } finally {
        setLoading(false);
      }
    };
    fetchAttendees();
  }, [id]);

  if (loading) return <p>Loading attendees...</p>;
  if (error) return <p className="error">{error}</p>;

  const { event, attendees } = data;
  const totalTickets = attendees.reduce((sum, a) => sum + a.quantity, 0);

  return (
    <div>
      <p><Link to="/dashboard">Back to dashboard</Link></p>
      <div className="row">
        <h1>{event.title}</h1>
        {attendees.length > 0 && (
          <button type="button" onClick={() => downloadCsv(event.title, attendees)}>
            Export CSV
          </button>
        )}
      </div>
      <p className="muted">
        {attendees.length} {attendees.length === 1 ? "booking" : "bookings"} for {totalTickets}{" "}
        {totalTickets === 1 ? "ticket" : "tickets"}
      </p>

      {attendees.length === 0 ? (
        <div className="note">
          <p>No one has paid for this event yet.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Tickets</th>
                <th>Booked on</th>
              </tr>
            </thead>
            <tbody>
              {attendees.map((a) => (
                <tr key={a._id}>
                  <td>{a.user?.name}</td>
                  <td>{a.user?.email}</td>
                  <td>{a.quantity}</td>
                  <td>{formatDateTime(a.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default EventAttendees;