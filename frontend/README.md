# PharmaPro Frontend

React application for the MediNex pharmacy administration app. It provides the admin interface for medicines, inventory, patients, prescriptions, sales, suppliers, and reports.

## Requirements

- Node.js 22 or newer and npm
- The backend API running at `http://localhost:5000` for local development

## Install and run

```powershell
Set-Location frontend
npm ci
npm run dev
```

Open <http://localhost:5173>. Vite proxies `/api` requests to `http://localhost:5000` in development. The API base URL defaults to `/api`; set `VITE_API_URL` at build time when the frontend must use a different API origin.

## Scripts

- `npm run dev` — start the Vite development server
- `npm run lint` — run ESLint
- `npm run build` — create the production bundle in `dist/`
- `npm run preview` — preview the production bundle locally

The admin access token is kept in browser session storage. See the repository's [DEPLOYMENT.md](../DEPLOYMENT.md) for authentication and deployment guidance.
