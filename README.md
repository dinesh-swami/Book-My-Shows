# Book My Ticket

Production-style Book My Ticket assignment built on top of the provided starter idea. The backend keeps the original seat endpoints alive, adds JWT authentication, role-based access control, protected booking flow, duplicate-seat prevention, Drizzle ORM, PostgreSQL via Docker, and an optional React frontend.

## Stack

- Node.js + Express
- PostgreSQL + Docker Compose
- Drizzle ORM
- JWT authentication
- React + Vite frontend

## Project structure

```text
book-my-ticket/
├── client/          # React frontend
├── server/          # Express API + Drizzle schema + seed logic
├── docker-compose.yml
├── package.json     # Root workspace scripts
└── README.md
```

## Features

- User registration, login, logout, and current-user session lookup
- JWT-protected booking APIs
- Role-based authorization for admin-only dashboard endpoints
- Duplicate seat booking prevention using database transaction + row lock
- Booking history associated with the logged-in user
- Mock movie data with real seat inventory in PostgreSQL
- Legacy starter endpoints preserved:
  - `GET /seats`
  - `PUT /:id/:name` now requires auth and books the seat for the logged-in user
- Optional React frontend with:
  - register/login flow
  - user dashboard
  - admin panel
  - protected seat booking UI

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Start PostgreSQL with Docker

```bash
docker compose up -d db
```

### 3. Create environment files

Copy these two example files:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

If you are on PowerShell:

```powershell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

### 4. Push Drizzle schema and seed data

```bash
npm run db:push
npm run db:seed
```

### 5. Run the app

```bash
npm run dev
```

Apps will run on:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8080`

## Seeded admin

- Email: `admin@bookmyticket.local`
- Password: `Admin@123`

## Main API routes

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

### Movie and booking

- `GET /api/movies/active`
- `POST /api/bookings`
- `GET /api/bookings/me`

### Admin

- `GET /api/admin/dashboard`

### Legacy compatibility

- `GET /seats`
- `PUT /:id/:name`

## Example auth flow

### Register

```json
POST /api/auth/register
{
  "name": "Rahul",
  "email": "rahul@example.com",
  "password": "Password@123"
}
```

### Login

```json
POST /api/auth/login
{
  "email": "rahul@example.com",
  "password": "Password@123"
}
```

Use the returned JWT in:

```text
Authorization: Bearer <token>
```

### Book a seat

```json
POST /api/bookings
{
  "seatId": 4
}
```

## Notes

- Movie data is mocked, but bookings and users are persisted in PostgreSQL.
- Booking logic uses a transaction with `FOR UPDATE` to avoid duplicate seat bookings.
- The compatibility booking endpoint keeps the original route shape while enforcing the new auth rules.
- The React frontend is bonus functionality; backend remains the primary focus.
