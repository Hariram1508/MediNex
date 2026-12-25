# MediNex - PharmaPro

MediNex is a pharmacy administration app for managing medicines, stock, patients, prescriptions, sales, suppliers, and reports. The frontend is built with React and Vite; the API uses Express and MongoDB.

## Requirements

- Node.js 22 or newer and npm
- MongoDB configured as a replica set (MongoDB Atlas works) and available through a connection URI. Sales and stock movements use transactions.

## Run locally

1. Configure the backend environment:

   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```

   Edit `backend/.env` and set `MONGO_URI` to your MongoDB database and `JWT_SECRET` to a unique random value of at least 32 characters. Keep this file private and out of source control.

2. In one terminal, install backend dependencies and start the API:

   ```powershell
   Set-Location backend
   npm ci
   npm run dev
   ```

3. In a second terminal, install frontend dependencies and start Vite:

   ```powershell
   Set-Location frontend
   npm ci
   npm run dev
   ```

4. Open <http://localhost:5173>. During development, Vite proxies `/api` requests to the backend at `http://127.0.0.1:5000`.

The dashboard, medicines, inventory, sales, patients, prescriptions, suppliers, purchase orders, reports, and pharmacy settings are backed by the authenticated API and MongoDB. Check backend availability at <http://localhost:5000/healthz>.

## Admin login
 Mail.id: admin@medinex.com
 password: admin12345678
There are no default login credentials or public registration. Create an admin account before signing in by following the [secure PowerShell setup](./DEPLOYMENT.md#admin-authentication).

- The email address you enter as **Admin email** is your login ID.
- Choose a password of at least 12 characters when prompted.
- Keep the credentials private; do not add them to this README or commit them to source control.
- To replace the existing admin login and remove other admin accounts while keeping medicines, patients, and sales, follow [Reset admin login](./DEPLOYMENT.md#reset-admin-login).

## Checks

Run these commands from their respective directories:

```powershell
Set-Location backend
npm test
```

```powershell
Set-Location frontend
npm run lint
npm run build
```

## Docker deployment

Configure `backend/.env`, provision an admin, then run:

```powershell
docker compose up --build -d
```

The app is served at <http://localhost:8080> by default. See [DEPLOYMENT.md](./DEPLOYMENT.md) for production guidance and configuration details.

## Project layout

- `backend/` — Express API, MongoDB models, authentication, and tests
- `frontend/` — React application
- `docker-compose.yml` — frontend and backend deployment services
- `DEPLOYMENT.md` — authentication, environment, reports, and deployment notes
