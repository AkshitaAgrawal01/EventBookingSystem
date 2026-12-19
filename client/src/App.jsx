import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useAuth } from "./context/useAuth";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import BrowseEvents from "./pages/BrowseEvents";
import EventDetails from "./pages/EventDetails";
import MyBookings from "./pages/MyBookings";
import BookingDetails from "./pages/BookingDetails";
import CreateEvent from "./pages/CreateEvent";
import Dashboard from "./pages/Dashboard";
import EventAttendees from "./pages/EventAttendees";
import BookingSuccess from "./pages/BookingSuccess";
import BookingCancelled from "./pages/BookingCancelled";
import NotFound from "./pages/NotFound";

function App() {
  const { loading } = useAuth();

  if (loading) return <p className="page">Loading...</p>;

  return (
    <BrowserRouter>
      <Navbar />
      <main className="page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/events" element={<BrowseEvents />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/events/:id" element={<EventDetails />} />
          <Route
            path="/my-bookings"
            element={<ProtectedRoute><MyBookings /></ProtectedRoute>}
          />
          <Route
            path="/my-bookings/:id"
            element={<ProtectedRoute><BookingDetails /></ProtectedRoute>}
          />
          <Route
            path="/create-event"
            element={<ProtectedRoute role="organizer"><CreateEvent /></ProtectedRoute>}
          />
          <Route
            path="/dashboard"
            element={<ProtectedRoute role="organizer"><Dashboard /></ProtectedRoute>}
          />
          <Route
            path="/dashboard/events/:id/attendees"
            element={<ProtectedRoute role="organizer"><EventAttendees /></ProtectedRoute>}
          />
          <Route
            path="/booking-success"
            element={<ProtectedRoute><BookingSuccess /></ProtectedRoute>}
          />
          <Route
            path="/booking-cancelled"
            element={<ProtectedRoute><BookingCancelled /></ProtectedRoute>}
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </BrowserRouter>
  );
}

export default App;
///////seeonce