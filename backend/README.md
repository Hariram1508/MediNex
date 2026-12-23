# PharmaPro Backend

Express API for the MediNex pharmacy administration app. It stores data in MongoDB and protects application data endpoints with admin authentication.

## Requirements

- Node.js 22 or newer and npm
- MongoDB configured as a replica set; sales and stock movements use MongoDB transactions

## Configuration

From the repository root, copy the example configuration:

```powershell
Copy-Item backend\.env.example backend\.env
```

Set these values in `backend/.env`:

- `MONGO_URI` — MongoDB connection URI
- `JWT_SECRET` — unique random secret of at least 32 characters
- `CLIENT_URL` — allowed frontend origin, such as `http://localhost:5173`
- `PORT` — API port; defaults to `5000`
- `JWT_EXPIRES_IN` — token lifetime; defaults to `8h`

Never commit `backend/.env` or use example secrets in production.

## Install and run

```powershell
Set-Location backend
npm ci
npm run dev
```

The API listens on port `5000` by default. Use `npm start` for the production start command.
The database health endpoint is `GET /healthz`; it returns `503` until MongoDB is connected.

## Admin authentication

- `POST /api/auth/login` authenticates an admin and returns an access token.
- `GET /api/auth/me` returns the authenticated admin.
- `POST /api/auth/change-password` changes the password and invalidates existing access tokens.
- There is no public registration route.
- Provision an admin using `npm run create-admin`; see [DEPLOYMENT.md](../DEPLOYMENT.md#admin-authentication) for the secure command.
- Passwords must contain at least 12 characters and are stored as bcrypt hashes. Provisioning an email that already exists updates that account's password.

Login is rate-limited. Protected API routes require an active admin token.

## Tests

```powershell
npm test
```
