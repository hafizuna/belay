# Belay Homes — Real Estate Platform

Monorepo with a **Vite + React SPA** frontend and Express + Prisma + MySQL backend.

## Structure

```
belay/
├── frontend/   # Vite React SPA (react-router-dom)
└── backend/    # REST API, CMS, file uploads, lead CRM
```

## Setup

1. **Install dependencies**
   ```bash
   npm run install:all
   ```

2. **Configure MySQL** — copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL`.

3. **Run migrations & seed**
   ```bash
   cd backend
   npx prisma migrate deploy
   npm run db:seed
   ```

4. **Start dev servers** (frontend :3000, backend :3001)
   ```bash
   npm run dev
   ```

## Frontend build

```bash
cd frontend
npm run build
```

Output is a normal SPA under `frontend/dist/` (`index.html` + assets). No separate client/server bundles. Serve that folder with any static host and proxy `/api` + `/uploads` to the Node backend.

## Backend build

Stop the backend if it is running (`npm run dev`), then:

```bash
cd backend
npm run build
```

On Windows, `prisma generate` fails with **EPERM** if `tsx watch` / Node still has the Prisma engine DLL open — stop `npm run dev` first, then rebuild.

Production start:

```bash
cd backend
npm start
```

## Deploy on cPanel (Node.js App)

Typical setup: SPA on the main domain, API on a subdomain (e.g. `api.hellobelay.com`).

### 1. MySQL

Create a MySQL database + user in cPanel, then set `DATABASE_URL` in the app’s `.env`.

### 2. Upload backend

Upload the `backend/` folder (or clone the repo) to something like `~/belay-api/`. Include at least:

- `package.json` / `package-lock.json`
- `prisma/` (schema + migrations)
- `src/` (or pre-built `dist/` if you build locally)
- empty `uploads/` directory (writable)

Do **not** upload `node_modules` — install on the server.

### 3. Setup Node.js App (cPanel)

1. **Create** a Node.js application (Node **18+**).
2. Application root: your backend folder (e.g. `belay-api`).
3. Application URL: `api.hellobelay.com` (or your API subdomain).
4. Application startup file: `dist/index.js`
5. Environment variables (or `.env` in the app root):

```env
DATABASE_URL=mysql://USER:PASSWORD@localhost:3306/DB_NAME
JWT_SECRET=long-random-secret
CORS_ORIGIN=https://hellobelay.com,https://www.hellobelay.com
ADMIN_EMAIL=admin@belayhomes.et
ADMIN_PASSWORD=your-secure-password
```

`PORT` is usually injected by cPanel — do not hardcode it in the panel if it provides one.

### 4. Install, migrate, build on the server

In the Node.js app terminal / SSH (use the virtualenv `source` path cPanel shows):

```bash
npm install
npx prisma migrate deploy
npm run db:seed   # optional — creates admin + sample data
npm run build
```

`postinstall` runs `prisma generate` with Linux binaries (schema lists common cPanel/openssl targets). If Prisma still errors about the query engine, check OpenSSL on the host and adjust `binaryTargets` in `prisma/schema.prisma`.

### 5. Frontend

```bash
cd frontend
# .env
# VITE_API_URL=https://api.hellobelay.com
npm install
npm run build
```

Upload `frontend/dist/` to `public_html` (or the site document root). Ensure `VITE_API_URL` matches the API URL (no trailing slash).

### 6. Verify

- `https://api.hellobelay.com/api/health` → `{ "ok": true }`
- Site loads listings; admin login works
- Uploaded images appear under `https://api.hellobelay.com/uploads/...`

Make `uploads/` writable by the Node user (`chmod 755` or `775` as needed).


## Admin login

- Email: `admin@belayhomes.et`
- Password: `belay2026`

## CMS & CRM

- **Settings** — profile, contacts, socials, **logo / favicon**, **brand colors**
- **Page Content** — Home, Meet Advisor, About, Contact copy
- **Properties** — type-specific listing fields
- **Leads** — inquiry CRM
- **Media** — `backend/uploads/`

### Logo

Place `logo.png` or `logo.jpg` in `frontend/public/assets/`, or upload in **Admin → Settings → Branding**.
