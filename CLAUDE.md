# Instructions for AI tools

A meeting room booking app for office staff, who find a free room, book it, and cancel if plans change.

Read `docs/domain-guide.md` before changing any behaviour. It holds the rules and their examples. For example, 10:00 to 11:00 and 10:30 to 11:30 in the same room must be rejected with a 409, but 11:00 to 12:00 is fine.

If a rule is missing or unclear, ask. Do not guess a rule.

## Run and test

Setup is in `README.md`. From the repo root:

| Task | Command |
|---|---|
| Start the database | `docker compose up -d --wait` |
| Run the backend (port 8080) | `cd backend && ./mvnw spring-boot:run` |
| Test the backend (Docker must be running) | `cd backend && ./mvnw test` |
| Format / check Java | `cd backend && ./mvnw spotless:apply` / `./mvnw spotless:check` |
| Run the frontend (port 5173) | `cd frontend && npm run dev` |
| Test the frontend | `cd frontend && npm test` |
| Lint / format the frontend | `cd frontend && npm run lint` / `npm run format` |

## Conventions

### All code

- Clear names like `availableRooms`. Not data, info, temp, item, value or val.
- True/false names start with is, has, can or should.
- One job per function. Return early instead of nesting ifs.
- Named constants instead of unexplained numbers or strings.
- No empty catch blocks. Never show technical error details to users.
- Comments explain why, not what. No commented-out code.

### React (`frontend/src`)

- Small components grouped by feature: `features/rooms`, `features/bookings`.
- Use ids as list keys, not the array index.
- Name handlers `handleSubmit` inside a component and `onSubmit` when passed as a prop.
- Disable the Save button while the request is running.
- Colours live only in `styles/variables.css`. Use the variables everywhere else.
- Show loading, empty, success and error states wherever data loads.
- Tests use `getByRole` or `getByLabelText`, and `userEvent`.

### Spring Boot (`backend/src/main/java/com/example/roombooking`)

- Packages: controller, service, repository, dto, model, exception.
- Business logic goes in services only, including the overlap check.
- Never return an entity from an API. Use DTOs, validated with `@Valid`, `@NotNull` and `@NotBlank`.
- One `@RestControllerAdvice` returns every error as code, message and timestamp, with no stack trace.
- Specific exceptions, such as `RoomNotFoundException` (404) and `BookingConflictException` (409).
- Lowercase, versioned URLs such as `/api/v1/rooms`. Use 200, 201, 204, 400, 404 and 409.
- Constructor injection in application code. Secrets come from environment variables.
- Unit tests for services and a MockMvc test for each API. Names like `shouldRejectBookingWhenTimesOverlap`, Arrange-Act-Assert, one case per test.

### Database

- Every table change is a new Flyway file in `backend/src/main/resources/db/migration`.
- Use foreign keys, NOT NULL and checks. Store times in UTC.

### Git

- One branch per piece of work, such as `feature/room-list` or `fix/overlap-check`.
- Commit messages like `feat(booking): reject overlapping bookings`.
- One pull request per feature, using the template.

## Out of scope

Spring Security, pagination, caching, mapper libraries and strict TypeScript settings.

## Do not touch

- `.env`: never read it, print it or commit it.
- Flyway files already merged to `main`: add a new one instead.
- The rules in `docs/domain-guide.md`, unless asked to change them.
- The entries in `docs/ai-log.md`, unless the repo owner asks. Never invent a prompt or a result.
- `main`: never push to it or merge a pull request.

Never put passwords or real people's details in code, tests, sample rows or prompts.
