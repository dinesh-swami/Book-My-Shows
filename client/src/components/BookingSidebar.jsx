export function BookingSidebar({ user, bookings }) {
  return (
    <aside className="panel sidebar">
      <div className="panel-header">
        <div>
          <p className="eyebrow">User panel</p>
          <h2>{user ? `${user.name}'s dashboard` : "Guest preview"}</h2>
        </div>
      </div>

      {user ? (
        <>
          <div className="profile-card">
            <strong>{user.name}</strong>
            <span>{user.email}</span>
            <span className="role-badge">{user.role}</span>
          </div>

          <div className="timeline">
            <h3>My bookings</h3>
            {bookings.length ? (
              bookings.map((booking) => (
                <article className="timeline-item" key={booking.id}>
                  <strong>{booking.seatLabel}</strong>
                  <span>{booking.movieTitle}</span>
                  <small>{new Date(booking.bookedAt).toLocaleString()}</small>
                </article>
              ))
            ) : (
              <p className="helper-text">No seats booked yet. Your first successful booking will appear here.</p>
            )}
          </div>
        </>
      ) : (
        <p className="helper-text">
          Register or login to access JWT-protected booking, saved history, and role-based features.
        </p>
      )}
    </aside>
  );
}
