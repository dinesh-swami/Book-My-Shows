export function MovieHero({ movie, summary, isAuthenticated }) {
  return (
    <section className="hero-card">
      <div className="hero-copy">
        <p className="eyebrow">Mock movie data + real auth flow</p>
        <h1>{movie.title}</h1>
        <p className="hero-description">{movie.description}</p>

        <div className="pill-row">
          <span>{movie.showTime}</span>
          <span>{movie.language}</span>
          <span>{movie.durationMinutes} mins</span>
          <span>{movie.rating}</span>
        </div>

        <div className="summary-grid">
          <article>
            <strong>{summary.availableSeats}</strong>
            <span>Available seats</span>
          </article>
          <article>
            <strong>{summary.bookedSeats}</strong>
            <span>Booked seats</span>
          </article>
          <article>
            <strong>{summary.totalSeats}</strong>
            <span>Total seats</span>
          </article>
        </div>
      </div>

      <div className="hero-panel">
        <img alt={movie.title} src={movie.posterUrl} />
        <div className="hero-note">
          {isAuthenticated
            ? "You are logged in. Pick any available seat to create a protected booking."
            : "Browse the seat map freely, then login or register to unlock protected booking."}
        </div>
      </div>
    </section>
  );
}
