import { useEffect, useState } from "react";
import { apiRequest } from "../lib/api.js";

export function AdminPage() {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/api/admin/dashboard")
      .then((response) => {
        setDashboard(response);
      })
      .catch((loadError) => {
        setError(loadError.message);
      });
  }, []);

  if (error) {
    return <div className="feedback error">{error}</div>;
  }

  if (!dashboard) {
    return <div className="state-card">Loading admin analytics...</div>;
  }

  return (
    <div className="stack">
      <section className="hero-card compact">
        <div className="hero-copy">
          <p className="eyebrow">Admin panel</p>
          <h1>Platform snapshot</h1>
          <p className="hero-description">
            Role-protected admin insights for users, bookings, and current seat inventory.
          </p>
        </div>

        <div className="summary-grid admin">
          <article>
            <strong>{dashboard.stats.users}</strong>
            <span>Total users</span>
          </article>
          <article>
            <strong>{dashboard.stats.admins}</strong>
            <span>Admins</span>
          </article>
          <article>
            <strong>{dashboard.stats.bookings}</strong>
            <span>Bookings</span>
          </article>
          <article>
            <strong>{dashboard.stats.availableSeats}</strong>
            <span>Seats left</span>
          </article>
        </div>
      </section>

      <div className="content-grid admin-grid">
        <section className="panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Users</p>
              <h2>Registered accounts</h2>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Bookings</p>
              <h2>Latest reservations</h2>
            </div>
          </div>
          <div className="timeline">
            {dashboard.bookings.length ? (
              dashboard.bookings.map((booking) => (
                <article className="timeline-item" key={booking.id}>
                  <strong>{booking.seatLabel}</strong>
                  <span>{booking.movieTitle}</span>
                  <small>{new Date(booking.bookedAt).toLocaleString()}</small>
                </article>
              ))
            ) : (
              <p className="helper-text">No bookings yet.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
