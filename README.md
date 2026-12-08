# Pathibhara Institute of Training and Skills

Production-ready website and content management system for a caregiver training institute in Damak-6, Jhapa, Nepal.

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Motion, TanStack Query
- **Backend:** FastAPI, SQLAlchemy 2, Alembic, Pydantic v2, SQLite (dev) / PostgreSQL (prod)
- **Auth:** JWT access + refresh tokens in HttpOnly cookies, role-based admin access

## Features

**Public website**
- Cinematic homepage driven by backend homepage sections
- Courses and services with categories, detail pages, modules, FAQs and JSON-LD
- Blog with categories, rich content and related posts
- Gallery with albums, categories, images/videos and lightbox
- Notices with pinned/priority items, attachments and optional timed website popup
- Contact page with map, social links and inquiry form; application form with course/service prefill
- SEO: dynamic metadata, Open Graph, sitemap, robots, skip link and 404 page

**Admin dashboard** (`/admin`)
- Secure login, guarded routes and super-admin user management
- Dashboard statistics, recent inquiries and audit activity
- CRUD for courses, services, blog posts, notices, testimonials
- Category managers for courses, services, blog and gallery
- Gallery albums and media management
- Inquiries with status, internal notes and stats
- Homepage sections (copy, imagery, CTA and structured JSON data)
- Contact information, site settings, media library and audit logs

## Project structure

```
backend/    FastAPI application, models, schemas, routers, migrations, seed
frontend/   Next.js application (public site + admin dashboard)
```

## Prerequisites

- Node.js **22+** for Next.js 16 (Node 20 cannot build the app)
- Python 3.12+
- PostgreSQL for production (SQLite works for local development)

## Backend setup

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env            # then edit values
alembic upgrade head
python -m app.scripts.seed --demo
uvicorn app.main:app --reload --port 8000
```

Default development admin (from `--demo` seed):

- Email: `admin@test.com`
- Password: `TestPassword123!`

Use a different `SECRET_KEY`, strong database password and unique admin credentials in production.

## Frontend setup

```bash
cd frontend
npm install
cp .env.example .env.local      # set API_PROXY_URL / NEXT_PUBLIC_API_URL
npm run dev
```

The frontend proxies `/api/*` and `/uploads/*` to the backend via `API_PROXY_URL` (default `http://127.0.0.1:8000`).

> Host Node 20 note: run the build with Node 22 explicitly, e.g.
> `npx -y node@22 ./node_modules/next/dist/bin/next build`.

## Quality checks

```bash
cd frontend
npm run lint
npx tsc --noEmit
npx -y node@22 ./node_modules/next/dist/bin/next build
```

Backend:

```bash
cd backend
source .venv/bin/activate
python -c "import app.main"
```

## Key environment variables

Backend (`backend/.env`):
- `DATABASE_URL` — SQLite or PostgreSQL connection string
- `SECRET_KEY`, `ACCESS_TOKEN_EXPIRE_MINUTES`, `REFRESH_TOKEN_EXPIRE_DAYS`
- `BACKEND_CORS_ORIGINS`, `PUBLIC_MEDIA_URL`, `UPLOAD_DIR`, `MAX_UPLOAD_SIZE_MB`
- `FIRST_SUPERUSER_EMAIL`, `FIRST_SUPERUSER_PASSWORD`

Frontend (`frontend/.env.local`):
- `API_PROXY_URL` — internal backend URL used by Next.js rewrites
- `NEXT_PUBLIC_API_URL` — public API base URL (default `/api/v1`)
- `NEXT_PUBLIC_SITE_URL` — canonical site URL

## Deployment notes

- Run the frontend on Node 22+; build and start with `next build && next start`.
- Serve the backend with Uvicorn/Gunicorn behind a reverse proxy and PostgreSQL.
- Ensure `UPLOAD_DIR` is persistent and writable; back up the database and uploads.
- Set secure cookies (`COOKIE_SECURE=true`) and HTTPS-only origins in production.
- Review legal copy (`/privacy`, `/terms`) and any accreditation claims before launch.
