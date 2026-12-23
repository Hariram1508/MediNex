# PharmaPro Frontend

React application for the MediNex pharmacy administration app. It provides the admin interface for medicines, inventory, patients, prescriptions, sales, suppliers, and reports.

All operational screens use the authenticated backend API; API credentials are held in browser session storage and are not persisted across browser sessions.

## Requirements

- Node.js 22 or newer and npm
- The backend API running at `http://localhost:5000` for local development

## Install and run

```powershell
Set-Location frontend
npm ci
npm run dev
```

Open <http://localhost:5173>. Vite proxies `/api` requests to `http://127.0.0.1:5000` in development. Leave `VITE_API_URL` unset or set it to `/api` for local development; set it to the full backend URL only for deployments where the backend allows the frontend origin.

If port `5000` is already in use, set `PORT` in `backend/.env` and `VITE_API_PROXY_TARGET` in `frontend/.env.local` to the same backend origin, for example `http://127.0.0.1:5001`.

## Vercel deployment

Set the Vercel project root directory to `frontend` and add this environment variable in the project settings:

- `VITE_API_URL` — the backend origin with `/api` appended, for example `https://your-backend.onrender.com/api`

Vite embeds this value at build time, so redeploy after changing it. Do not use `API_URL`; Vite only exposes variables prefixed with `VITE_`. Set the backend's `CLIENT_URL` to the frontend's actual Vercel deployment origin (not the Vercel dashboard URL).

## Scripts

- `npm run dev` — start the Vite development server
- `npm run lint` — run ESLint
- `npm run build` — create the production bundle in `dist/`
- `npm run preview` — preview the production bundle locally

The admin access token is kept in browser session storage. See the repository's [DEPLOYMENT.md](../DEPLOYMENT.md) for authentication and deployment guidance.
