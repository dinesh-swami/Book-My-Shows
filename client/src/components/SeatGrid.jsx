export function SeatGrid({ seats, pendingSeatId, onBook, isAuthenticated }) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Seat Map</p>
          <h2>Protected booking zone</h2>
        </div>
        <div className="legend">
          <span className="legend-pill available">Available</span>
          <span className="legend-pill booked">Booked</span>
        </div>
      </div>

      <div className="screen-banner">Cinema screen</div>

      <div className="seat-grid">
        {seats.map((seat) => {
          const isBooked = seat.status === "booked";
          const isPending = pendingSeatId === seat.id;

          return (
            <button
              key={seat.id}
              className={`seat ${isBooked ? "booked" : "available"}`}
              disabled={isBooked || isPending || !isAuthenticated}
              title={isBooked ? `Booked by ${seat.bookedByName}` : `Book seat ${seat.seatLabel}`}
              type="button"
              onClick={() => onBook(seat.id)}
            >
              <strong>{seat.seatLabel}</strong>
              <span>
                {isBooked ? seat.bookedByName : isPending ? "Booking..." : "Tap to book"}
              </span>
            </button>
          );
        })}
      </div>

      {!isAuthenticated ? (
        <p className="helper-text">Login is required before any booking request is sent.</p>
      ) : null}
    </section>
  );
}
