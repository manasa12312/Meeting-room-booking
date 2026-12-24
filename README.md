# Meeting Room Booking

A web app for finding a free meeting room, booking it, and cancelling a booking you no longer need.

The rules are in [docs/domain-guide.md](docs/domain-guide.md). You can view, search and filter rooms, see a room's free and booked times for a date, book a free time, and see or cancel your own bookings.

There is no login. "My bookings" finds bookings by email, so anyone who knows an email can see and cancel that person's bookings. The email is also part of the URL the app calls, so it can end up in server logs. This is fine for a practice project with made-up people, but a real office would need a login.

- Frontend: React (JavaScript) and Vite, in `frontend/`
- Backend: Java and Spring Boot, in `backend/`
- Database: PostgreSQL

## What to install

- Java 21 (JDK)
- Node.js 22.22.2 or newer in version 22, or 24.15 or newer in version 24
- Docker Desktop, or Docker with Docker Compose. It runs the database, and the backend tests use it too

You don't need to install Maven or PostgreSQL.

## Set up

Run these from the repo root. They work in macOS, Linux and Git Bash on Windows.

1. Create your settings file, then open `.env` and choose your own `DB_PASSWORD`:

   ```bash
   cp .env.example .env
   ```

2. Install the frontend packages:

   ```bash
   cd frontend && npm install
   ```

## Run the app

Use a separate terminal for the backend and the frontend, each starting from the repo root.

1. Start the database:

   ```bash
   docker compose up -d --wait
   ```

2. Start the backend on http://localhost:8080:

   ```bash
   cd backend && ./mvnw spring-boot:run
   ```

3. Start the frontend, then open http://localhost:5173:

   ```bash
   cd frontend && npm run dev
   ```

To stop the database, run `docker compose down`. Your bookings are kept for next time.

The office time zone is `OFFICE_TIME_ZONE` in `.env`. It is Bangalore time (`Asia/Kolkata`) if you leave it out.

If you change `DB_NAME`, `DB_USERNAME` or `DB_PASSWORD` after the first start, run `docker compose down -v` before starting again. This deletes everything in the development database.

## Run the tests

Docker must be running for the backend tests. They create their own temporary database, so your bookings are safe.

```bash
cd backend && ./mvnw test
```

```bash
cd frontend && npm test
```

## Check the code style

```bash
cd backend && ./mvnw spotless:check
```

```bash
cd frontend && npm run lint && npm run format:check
```

To fix formatting, run `./mvnw spotless:apply` in `backend/` or `npm run format` in `frontend/`. In VS Code, the frontend is linted and formatted on save if you install the recommended extensions. Java is formatted only by the command.

## The API

| Request | What it does | Answers |
|---|---|---|
| `GET /api/v1/rooms` | Lists all rooms | 200 |
| `GET /api/v1/rooms/{id}/availability?date=2026-12-28` | Shows a room's free and booked times. Without a date, it uses today | 200, 400, 404 |
| `POST /api/v1/bookings` | Books a room | 201, 400, 404, 409 |
| `GET /api/v1/bookings?organizerEmail=` | Lists one person's upcoming and past bookings | 200, 400 |
| `DELETE /api/v1/bookings/{id}?organizerEmail=` | Cancels a booking. It is kept and marked as cancelled | 204, 400, 404, 409 |

Every error has the same shape: a `code`, a `message` that is safe to show to users, and a `timestamp`.

## How we stop two people booking the same slot

Checking for overlaps is not enough by itself. If two requests check at the same moment, both see the time as free, and both could save.

So `BookingService.createBooking` works in this order, inside one database transaction:

1. Lock the room's row (`SELECT ... FOR UPDATE`, in `RoomRepository.findByIdAndLock`).
2. Look for bookings that overlap.
3. Save the booking, or answer with a 409.

The lock lasts until the transaction ends. A second request for the same room waits at step 1. When it continues, it sees the first booking at step 2 and gets a 409. Requests for other rooms do not wait.
