# pulsefeed

Public Pulse video dashboard monorepo.

PulseFeed is a minimal open-source video feed platform that accepts uploads from the Pulse mobile app through `@mieweb/pulsevault`, indexes upload state in PostgreSQL, and exposes a public feed plus shareable video pages.

## Stack

- Frontend: Next.js App Router, React, Tailwind CSS
- Backend: Fastify, `@mieweb/pulsevault`, `pg`
- Database: PostgreSQL
- Storage: local filesystem via PulseVault local storage
- Infrastructure: Docker and Docker Compose

## Workspace layout

- `apps/backend`: Fastify API, PulseVault integration, PostgreSQL queries, SQL init
- `apps/frontend`: Next.js public landing page, feed, and `/video/[uuid]` pages
- `docker-compose.yml`: local runtime with `frontend`, `backend`, and `postgres`
- `.env.example`: shared environment contract for local and Docker usage

## Backend contract

- `POST /reserve`: returns `{ videoid }` and inserts an `uploading` row in PostgreSQL
- `POST /upload`: PulseVault TUS session creation
- `PATCH /upload/:id`: PulseVault chunk upload endpoint
- `GET /api/videos`: returns all `ready` videos sorted newest-first
- `GET /api/videos/:videoid`: returns one `ready` video for the share page
- `GET /:videoid`: PulseVault streaming endpoint used directly by HTML5 `<video>` tags

When an upload completes, the backend uses PulseVault's `onUploadComplete` hook to mark the PostgreSQL row as `ready` and attach the original filename and size.

## Environment variables

Copy `.env.example` to `.env` when running locally outside Docker.

- `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`: PostgreSQL container credentials
- `DATABASE_URL`: backend connection string
- `BACKEND_HOST`, `BACKEND_PORT`: Fastify bind address and port
- `BACKEND_PUBLIC_URL`: browser-facing Fastify origin used for video playback
- `BACKEND_CORS_ORIGINS`: comma-separated allowed web origins; requests without an `Origin` header remain allowed for native/mobile use
- `UPLOAD_DIR`: backend filesystem directory for PulseVault local storage
- `MAX_UPLOAD_SIZE_BYTES`: TUS upload cap
- `NEXT_PUBLIC_SITE_URL`: browser-facing frontend origin
- `NEXT_PUBLIC_BACKEND_URL`: browser-facing backend origin used in video `src` URLs
- `INTERNAL_BACKEND_URL`: server-side frontend fetch target, usually `http://backend:4000` in Docker

## Local development

Install dependencies:

```sh
npm install
```

Run the backend and frontend separately:

```sh
npm run dev:backend
npm run dev:frontend
```

Build both workspaces:

```sh
npm run build
```

## Docker

Start the full stack:

```sh
docker compose up --build
```

Services:

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:4000`
- PostgreSQL: `localhost:5432`

Persistent data:

- PostgreSQL data is stored in the named Docker volume `postgres-data`
- Uploaded videos persist in the host-mounted directory `./data/uploads`

## Upload flow

1. The Pulse app calls `POST /reserve` and receives a UUID.
2. The app opens a TUS upload session through `POST /upload` with that UUID in `Upload-Metadata`.
3. PulseVault writes the upload into local storage under the configured upload directory.
4. Once the final chunk lands and validation passes, `onUploadComplete` updates PostgreSQL to `ready`.
5. The frontend fetches `GET /api/videos` and renders each item using a direct `GET /:videoid` video source.

## Current scope

This repository intentionally stays minimal:

- No authentication
- No transcoding pipeline
- No moderation or admin dashboard
- No external object storage

It is designed as a clean starting point for a self-hosted public Pulse feed.
