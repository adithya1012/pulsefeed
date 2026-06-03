# PulseFeed

PulseFeed is a scoped, self-hosted video feed app that uses [`@mieweb/pulsevault`](https://github.com/mieweb/pulsevault) as the ingest and storage layer for Pulse app uploads.

## What it includes

- PulseVault TUS upload + local filesystem storage integration
- Public welcome page and feed dashboard (no login)
- Admin stub login (env username/password) with a summary page
- Docker + Docker Compose setup with persistent video data volume

## Quick start

```bash
cp .env.example .env
docker compose up --build
```

App defaults to `http://localhost:3030`.

## Routes

### Pages

- `GET /` welcome page
- `GET /feed` public feed page
- `GET /admin` admin stub page

### Upload + playback (from `@mieweb/pulsevault`)

- `POST /upload`
- `PATCH | HEAD | DELETE /upload/:id`
- `GET /:videoid` stream finalized video
- `DELETE /:videoid` delete finalized video

### API

- `POST /reserve` returns `{ videoid }`
- `GET /api/videos` returns public feed metadata
- `GET /api/pair` returns a `pulsecam://` destination link and QR data URL
- `POST /api/admin/login` env-credential admin login
- `POST /api/admin/logout` clear admin cookie
- `GET /api/admin/summary` admin-only summary data

## Pairing the Pulse app

Open the welcome page (`/`) and use the **Pair the Pulse app** section to scan the QR code or open the `pulsecam://` configure link.

## Future work

- Replace admin env-credential stub with real authentication and authorization
- Implement real reported-issues backend panel
- Lock down upload lifecycle routes with PulseVault authorization hooks
- Optional transcoding pipeline for derivative formats
