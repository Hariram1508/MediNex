# Authentication, Reports, and Deployment

## Admin authentication

- There is no public registration endpoint. Create the first admin from the backend directory after configuring `MONGO_URI`:

  ```powershell
  $env:ADMIN_EMAIL = Read-Host "Admin email"
  $securePassword = Read-Host "Admin password" -AsSecureString
  $passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
  try {
    $env:ADMIN_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
    npm run create-admin
  } finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
    Remove-Item Env:ADMIN_EMAIL, Env:ADMIN_PASSWORD -ErrorAction SilentlyContinue
  }
  ```

- Admin passwords must be at least 12 characters and are stored as bcrypt hashes.
- Set `JWT_SECRET` to a cryptographically random value of at least 32 characters. Tokens use HS256, have an 8-hour default expiry, and all data and report APIs require an active admin token.
- The browser keeps the access token in session storage; closing the tab ends that browser session. Login is rate-limited. Changing the password invalidates all existing access tokens.
- Keep `backend/.env` out of source control. Start from `backend/.env.example` and set a unique production `JWT_SECRET`, production `MONGO_URI`, and the exact browser origin in `CLIENT_URL` (for example `https://pharmacy.example.com`, not a hosting dashboard URL).
- Configure MongoDB as a replica set. Sales and stock movement changes run in transactions and require replica-set transaction support.
- The backend health check is `GET /healthz`; it returns `503` when MongoDB is unavailable. The root route only reports that the API process is running.

## Reset admin login

Run this from the backend directory after configuring `MONGO_URI`. It creates or updates the admin for the email you enter, removes other admin accounts, and leaves pharmacy records untouched. Existing sessions for removed accounts stop working.

```powershell
$env:ADMIN_EMAIL = Read-Host "New admin email"
$securePassword = Read-Host "New admin password" -AsSecureString
$passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
try {
  $env:ADMIN_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
  npm run reset-admin
} finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
  Remove-Item Env:ADMIN_EMAIL, Env:ADMIN_PASSWORD -ErrorAction SilentlyContinue
}
```

Use the email and password entered above to sign in. Passwords must contain at least 12 characters.

## Reports

`GET /api/reports?period=7d|30d|90d|12m` returns completed sales and inventory aggregates from MongoDB. The sales table and CSV contain at most the latest 100 completed sales in the selected period.

## Data and API integration

The authenticated frontend uses MongoDB-backed endpoints for medicines, patients, prescriptions, sales, inventory movements, suppliers, purchase orders, reports, and pharmacy settings. Sale totals and tax are calculated by the backend from saved medicine prices and tax rates; stock changes and stock movement history are recorded in the same transaction. Purchase-order receipt status is tracked separately: verify deliveries, then record received quantities in Inventory.

## Tests

Run backend tests and frontend checks:

```powershell
cd backend
npm test
cd ..\frontend
npm run lint
npm run build
```

## Docker Compose deployment

1. Copy `backend/.env.example` to `backend/.env`; set the production MongoDB URI, a random JWT secret, and the public frontend origin. Do not copy real values into source control.
2. Provision the admin using the command above with `ADMIN_EMAIL` and `ADMIN_PASSWORD` set for that one command.
3. Build and start the services:

   ```powershell
   docker compose up --build -d
   ```

4. Open `http://localhost:8080`, or set `WEB_PORT` to choose another host port. Nginx serves the frontend and proxies `/api` to the backend. MongoDB is expected to be provided by the configured `MONGO_URI`; it must support replica-set transactions.

Use HTTPS at the public reverse proxy in production, restrict database network access, and rotate the JWT secret to invalidate active sessions.

## Vercel frontend with Render backend

For a Vercel deployment, set the Vercel project's root directory to `frontend` and configure `VITE_API_URL` as the Render backend URL followed by `/api` (for example, `https://your-backend.onrender.com/api`). This variable is read during the Vite build, so redeploy after changing it. In Render, set `CLIENT_URL` to the frontend's actual Vercel deployment origin.
