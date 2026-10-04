# tmpdrop

Share text, code and files through a link that deletes itself. No accounts.

**Paste → Upload → Share → Auto-delete**

- **Text and code.** Plain text, or Monaco (the VS Code editor) with highlighting for 30 languages.
- **Files.** Drag and drop, paste from the clipboard, or browse. Uploads stream to disk with live progress.
- **Expiry.** 1 hour, 6 hours, 24 hours or 7 days. A cleanup job deletes expired files and records every 10 minutes, and an expired share is also deleted the moment someone tries to open it.
- **Burn after reading.** Limit a share to 1, 5 or 10 views. After the last view, files stay downloadable for 15 minutes and are then deleted.
- **Password protection.** Passwords are hashed with bcrypt, and unlock attempts are rate limited.
- **Sharing.** Copy the link or scan a QR code. Images and PDFs preview in the page. `GET /api/shares/<id>/raw` returns the text for `curl`.
- **Owner delete.** The browser that created a share keeps a delete token, so its creator can remove it early.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| UI | Tailwind CSS v4, shadcn/ui on Base UI, Motion, Lucide, Sonner |
| Graphics | Custom WebGL fragment shader (domain-warped fbm aurora) |
| Editor | Monaco via `@monaco-editor/react` |
| Metadata | SQLite via `better-sqlite3` (schema maps 1:1 to PostgreSQL) |
| Object storage | Local disk, behind a 4-function interface (`src/lib/server/storage.ts`) |

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

Runtime data (database, uploads, generated secret) goes to `./data`, which git ignores. See `.env.example` for configuration.

## How it works

```
POST /api/shares                  create share (pending if files follow) → id, uploadToken, ownerToken
PUT  /api/shares/:id/files?name=  stream one file (Bearer uploadToken)
POST /api/shares/:id/finalize     mark share ready
POST /api/shares/:id/open         consume a view (+ password) → content + signed download URLs
GET  /api/shares/:id/files/:fid   download (requires signed, expiring ?t= token)
DELETE /api/shares/:id            delete early (x-owner-token)
GET  /api/cron/cleanup            sweep expired shares (Bearer CRON_SECRET)
```

- Plain shares render on the server. Password-protected and view-limited shares open with an explicit POST, so link previews and prefetchers can't use up views.
- File downloads need an HMAC-signed token. The token is issued only when a view is consumed and expires within an hour.
- Downloads are served as `application/octet-stream` with `nosniff` and a sandboxing CSP. Only raster images and PDFs are served inline.

## Limits

| | |
| --- | --- |
| Max file | 100 MB |
| Max share | 500 MB, 20 files |
| Max text | 5 MB |
| Max expiration | 7 days |
| Rate limit | 10 shares/min/IP |

Executables are rejected by extension (`.exe`, `.msi`, `.bat`, `.apk`, …) and by content (PE `MZ` and ELF headers), so a renamed binary is also rejected. Limits live in `src/lib/config.ts`.

## Deploying

This runs as one long-lived Node process (for example on a VPS, Fly.io, Railway or Render) with a persistent volume for `TMPDROP_DATA_DIR`. To scale beyond a single instance:

1. Replace `src/lib/server/db.ts` with PostgreSQL. The schema carries over unchanged.
2. Replace the functions in `src/lib/server/storage.ts` with S3 or R2 calls.
3. Move the in-memory rate limiter to Redis.
4. Call `/api/cron/cleanup` from a scheduler instead of relying on the in-process interval.
