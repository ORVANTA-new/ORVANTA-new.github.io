# AETHER PULSE — News & Information Portal

Premium responsive news publication with a FastAPI + SQLite backend.

## Included
- Responsive editorial homepage, animated 3D-style globe, breaking-news ticker, category browsing and live search
- Article detail reader, reading list/bookmarks, reader accounts, comments and newsletter subscriptions
- Admin editorial desk: dashboard metrics, publish/edit/delete articles, cover image uploads
- SQLite database, PBKDF2 password hashing, signed session tokens, API validation and upload restrictions
- Seeded sample stories; frontend has graceful sample-data fallback for static portfolio previews

## Run
Python 3.10+ required.

```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env
uvicorn main:app --reload --port 8000
```
Open http://127.0.0.1:8000. The server also serves the frontend and `/admin`.

Default local editor account (change before public deployment):
- Email: `editor@aetherpulse.local`
- Password: `PulseDemo!2026`

Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and a long random `APP_SECRET` in `backend/.env` before first launch.

## API
`GET /api/health`, `GET /api/articles`, `GET /api/articles/{slug}`, `GET /api/categories`, `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/articles/{id}/bookmark`, `GET /api/bookmarks`, `GET/POST /api/articles/{id}/comments`, `POST /api/newsletter`, `GET /api/admin/overview`, `GET/POST /api/admin/articles`, `PUT/DELETE /api/admin/articles/{id}`, `POST /api/admin/upload`.

Portfolio note: source includes backend functionality. Backend-dependent features need the FastAPI server running; sample stories keep the frontend visually populated in a static preview.


## ORVANTA Website Development preview
The HTML now uses relative asset paths (`assets/style.css`, `assets/app.js`, `assets/admin.js`) so assets resolve inside ORVANTA's `/website-preview/{site_id}/` route.
The public homepage has built-in sample stories when `/api` is not reachable, so the visual portfolio preview can still render without running the backend.
For live authentication, comments, bookmarks, newsletter subscriptions and editorial publishing, deploy the FastAPI backend and configure the frontend API base for that deployment.
