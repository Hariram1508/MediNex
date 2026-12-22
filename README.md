# MediNex - PharmaPro

MediNex is a pharmacy administration app for managing medicines, stock, patients, prescriptions, sales, suppliers, and reports. The frontend is built with React and Vite; the API uses Express and MongoDB.

## Requirements

- Node.js 22 or newer and npm
- MongoDB, running locally or available through a connection URI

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

4. Open <http://localhost:5173>. During development, Vite proxies `/api` requests to the backend at `http://localhost:5000`.

There is no public admin registration. Provision an admin account before signing in; see [DEPLOYMENT.md](./DEPLOYMENT.md#admin-authentication) for the secure PowerShell instructions. Admin passwords must be at least 12 characters.
Email: admin@pharmapro.com
Password: admin123-yv40UhZPCPBBfeUw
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
