# NEXORA Social Media — Full-stack starter

This package contains the social-media frontend, a Node.js/Express API, SQLite persistence, media uploads, JWT authentication, real-time notification/message events, and an administrator page. The original glassmorphism frontend styling has been retained.

## Requirements

- Node.js 20 or newer (Node 22 LTS recommended)
- npm
- VS Code (optional)

## Run locally (Windows / VS Code)

1. Extract this ZIP to a normal folder, for example `D:\NEXORA-SOCIAL`.
2. Open that folder in VS Code.
3. Open Terminal → New Terminal.
4. Run:

   ```powershell
   cd backend
   npm install
   Copy-Item .env.example .env
   ```

5. Open `backend/.env`. Set `JWT_SECRET` to a long random secret (at least 32 characters). Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` to your own administrator credentials. Use a strong, unique password. The first admin account is created automatically when the server starts if no admin exists yet.
6. Start the server:

   ```powershell
   npm start
   ```

7. Open the website at **http://localhost:4000**. Open the admin page at **http://localhost:4000/admin.html**.

The backend serves the frontend itself. For the full API-connected experience, open port 4000 rather than opening `index.html` directly or using Live Server. If you separately use Live Server on port 5500, the frontend has a development API URL for `http://localhost:4000`; keep the backend running as well.

## What is implemented

- Registration and login with bcrypt password hashing and signed JWT sessions
- User profile lookup/editing, bio and privacy setting, avatar upload endpoint
- Persistent posts, image/video uploads, editing/deletion, likes, comments and share links
- Follow/unfollow and follower/following lists
- 24-hour stories and story media upload endpoints
- Communities and join/leave membership
- Direct messages, conversation list, read state, Socket.IO message events
- Notifications for follows, likes and comments, plus Socket.IO notification events
- User search and combined people/posts/community search
- Admin overview, account listing, member disable/enable and post moderation endpoints
- SQLite database stored in `backend/data/nexora.sqlite`; uploaded media stored in `backend/uploads/`

## API overview

All API responses are JSON. Protected routes require `Authorization: Bearer <token>`.

| Area | Routes |
|---|---|
| Health | `GET /api/health` |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Users | `GET /api/users`, `GET /api/users/:username`, `PATCH /api/users/me`, `POST /api/users/:id/follow` |
| Posts | `GET /api/posts`, `POST /api/posts`, `POST /api/posts/upload`, `PATCH /api/posts/:id`, `DELETE /api/posts/:id` |
| Engagement | `POST /api/posts/:id/like`, `GET/POST /api/posts/:id/comments`, `POST /api/posts/:id/share` |
| Stories | `GET/POST /api/stories`, `POST /api/stories/media`, `DELETE /api/stories/:id` |
| Communities | `GET /api/communities`, `POST /api/communities/:id/join` |
| Messaging | `GET /api/conversations`, `GET/POST /api/messages/:userId` |
| Notifications | `GET /api/notifications`, `PATCH /api/notifications/read` |
| Admin | `GET /api/admin/overview`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/status`, `GET/DELETE /api/admin/posts` |

For multipart uploads, send a `file` field. Accepted media types: JPG, PNG, WEBP, GIF, MP4, WEBM and MOV. Maximum upload size is configured with `MAX_UPLOAD_MB` (default 40 MB).

## Important production checklist

This is a local full-stack starter, not a fully hardened public social network. Before putting it on the public internet:

- Use HTTPS and a strong private `JWT_SECRET`; never commit `.env`.
- Use managed PostgreSQL or another production database, automated backups and migrations instead of a single local SQLite file for multi-instance hosting.
- Move uploaded media to private object storage/CDN, add virus/content scanning, image/video processing and quotas.
- Add email verification, password reset, account recovery, report/block tools, moderation queues and abuse response procedures.
- Add pagination, feed ranking, privacy enforcement for follower-only/private posts, and rate limits for all write endpoints.
- Configure CORS to the exact deployed frontend domain.
- Review local privacy, data-retention and child-safety requirements before launch.

## Notes about the current UI

The existing home feed, post publishing, likes, comments, sharing, community membership, follows, search, notifications and basic text/media post uploads are connected to the API. The backend also provides profile, stories, direct-message, avatar and admin APIs. Some of those advanced screens still need their dedicated frontend controls wired to the endpoints; the API is ready for that next frontend pass. The UI's sample profile/story/message content is illustrative and should not be treated as saved account data.
