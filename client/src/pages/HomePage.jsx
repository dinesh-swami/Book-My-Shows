import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookingSidebar } from "../components/BookingSidebar.jsx";
import { MovieHero } from "../components/MovieHero.jsx";
import { SeatGrid } from "../components/SeatGrid.jsx";
import { useAuth } from "../hooks/use-auth.js";
import { apiRequest } from "../lib/api.js";

export function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const [movieState, setMovieState] = useState(null);
  const [bookingState, setBookingState] = useState([]);
  const [pendingSeatId, setPendingSeatId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadMovie() {
    const response = await apiRequest("/api/movies/active");
    setMovieState(response);
  }

  async function loadBookings() {
    if (!isAuthenticated) {
      setBookingState([]);
      return;
    }

    const response = await apiRequest("/api/bookings/me");
    setBookingState(response.items);
  }

  useEffect(() => {
    loadMovie().catch((loadError) => {
      setError(loadError.message);
    });
  }, []);

  useEffect(() => {
    loadBookings().catch((loadError) => {
      setError(loadError.message);
    });
  }, [isAuthenticated]);

  async function handleBook(seatId) {
    if (!isAuthenticated) {
      setError("Please login before booking any seat.");
      return;
    }

    setPendingSeatId(seatId);
    setError("");
    setMessage("");

    try {
      const response = await apiRequest("/api/bookings", {
        method: "POST",
        body: JSON.stringify({ seatId }),
      });

      setMessage(`Seat ${response.booking.seatLabel} booked successfully.`);
      await Promise.all([loadMovie(), loadBookings()]);
    } catch (bookingError) {
      setError(bookingError.message);
    } finally {
      setPendingSeatId(null);
    }
  }

  if (!movieState) {
    return <div className="state-card">Loading movie and seat inventory...</div>;
  }

  return (
    <div className="stack">
      <MovieHero
        movie={movieState.movie}
        summary={movieState.summary}
        isAuthenticated={isAuthenticated}
      />

      {error ? <div className="feedback error">{error}</div> : null}
      {message ? <div className="feedback success">{message}</div> : null}

      {!isAuthenticated ? (
        <section className="cta-card">
          <div>
            <p className="eyebrow">Authentication required</p>
            <h2>Protected booking starts after login</h2>
            <p>
              Public users can inspect seat availability, but only authenticated users can create
              bookings. Admins can additionally access the analytics panel.
            </p>
          </div>
          <Link className="primary-button" to="/auth">
            Login or Register
          </Link>
        </section>
      ) : null}

      <div className="content-grid">
        <SeatGrid
          seats={movieState.movie.seats}
          pendingSeatId={pendingSeatId}
          onBook={handleBook}
          isAuthenticated={isAuthenticated}
        />
        <BookingSidebar bookings={bookingState} user={user} />
      </div>
    </div>
  );
}
