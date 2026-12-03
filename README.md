# Property Ready Seal Co. — Website & Admin Portal

Marketing website, quote system and limited-scope admin portal for Property Ready Seal Co., a residential and commercial cleaning company in Mississauga, Ontario.

## Stack

| Layer | Technology |
|---|---|
| App | Next.js 16 (App Router, Server Components by default), React 19, strict TypeScript |
| Styling | Tailwind CSS 4, Cormorant Garamond + Manrope via `next/font` |
| Data | MongoDB Atlas + Mongoose 9 |
| Validation | Zod 4, shared by browser and server |
| Auth | Argon2id passwords (`@node-rs/argon2`), database-backed hashed session tokens |
| Uploads | Image binaries stored in MongoDB (`StoredUpload`), verified with `file-type` |
| Tests | Vitest + React Testing Library + mongodb-memory-server, Playwright |
| Icons | lucide-react |

## Local development

```bash
npm install
cp .env.example .env.local   # fill in real values
npm run db:seed              # creates the first admin, services and default FAQs
npm run dev                  # http://localhost:3000
```

The public site renders without a database: every public read falls back to the developer-defined content in `lib/site.ts`. The quote form and admin portal need `MONGODB_URI`.

## MongoDB Atlas setup

1. Create a cluster and a database (for example `property-ready-seal`).
2. Create a database user with **readWrite on that database only**.
3. Network access: allow Vercel's egress (for Vercel, `0.0.0.0/0` combined with a strong password is typical; use Atlas private endpoints on higher tiers).
4. Copy the `mongodb+srv://` connection string into `MONGODB_URI`.

Collections: `admins`, `adminsessions`, `storeduploads`, `uploadcleanups`, `quoterequests`, `services`, `galleryitems`, `testimonials`, `faqs`, `ratelimits`, `siteimages`. Sessions and rate-limit windows expire automatically through TTL indexes.

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `MONGODB_URI` | Yes | Atlas connection string (server-only) |
| `APP_URL` | Yes (prod) | Public URL, no trailing slash. Production: `https://www.propertyreadyseal.ca`. Used for canonical URLs, sitemap, robots.txt, schema, Open Graph and origin checks |
| `UPLOAD_MAX_BYTES` | No | Upload limit in bytes. Capped at 4 MB on Vercel, 8 MB elsewhere |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | Seed only | First admin account. Remove the password from the environment after seeding |
| `NEXT_PUBLIC_SOCIAL_URL` | No | Verified social profile URL. The footer link is hidden until it is set |
| `NOTIFY_WEBHOOK_URL` | No | Webhook (Zapier/Make/HighLevel) called on each new quote with the enquiry id and service only |

No variable holding a secret uses the `NEXT_PUBLIC_` prefix.

## Admin portal

- Sign in at `/admin/login`. There is no public registration; accounts are created only by `npm run db:seed`.
- **Quote Requests**: filter by status, search, paginate, view details, change status (New → Contacted → In Progress → Completed → Archived).
- **Services**: short description, photograph, visibility and order. Names, pages and layouts stay developer-controlled.
- **Gallery**: before/after photos, caption, category, optional YouTube/Vimeo link, publish/draft, reorder, delete.
- **Testimonials**: add genuine reviews only; the public section stays hidden until one is approved.
- **FAQs**: add, edit, reorder, publish/hide.
- **Website Images**: replace six fixed homepage/About image slots. Removing an upload restores the default.
- **Account**: change password. This signs out every other session.

## Image upload architecture

```
Browser (LocalImageField) --multipart--> POST /api/upload  (Node runtime)
   requireAdmin + same-origin check + rate limit
   folder whitelist, size check, magic-number check (file-type)
   name = <Date.now()>-<16 hex from crypto>.<ext from content>
   --> MongoDB StoredUpload { folder, filename, mimeType, size, data: Buffer }
<-- { url: "/api/uploads/<folder>/<filename>" }

GET /api/uploads/<folder>/<filename>  -> binary, Cache-Control: public, max-age=31536000, immutable
```

- Content documents store only the URL. Nothing is written to `public/` or the local disk.
- When an image is replaced or removed, the old binary is deleted only **after** the parent record is saved, and only if no other record references it (`lib/uploads.ts → releaseUpload`). Failed deletions are queued in `uploadcleanups`.
- The GET route buffers the whole image from its BSON document (at most 8 MB) before responding. Images are immutable, so the CDN and browsers cache them after the first request. Move to GridFS streaming if larger files are needed.
- The upload pipeline handles images only. Gallery videos use YouTube/Vimeo links.

### Upload size limits (important)

- The application limit is up to **8 MB** per image.
- **Vercel Functions reject request bodies over 4.5 MB** at the platform level. No configuration variable changes that limit. On Vercel (`VERCEL` is set), the effective limit is therefore capped at **4 MB**, which leaves room for multipart overhead.
- To accept full 8 MB uploads while keeping Vercel as the frontend host, deploy a small authenticated Node.js upload service (for example on Railway, Fly.io or Render) that runs the same `storeImage()` logic against the same Atlas database, and point `LocalImageField` at it. Images are still stored in MongoDB.

## Security summary

- Argon2id password hashing; equal-cost responses for unknown emails.
- 32-byte random session tokens; only their SHA-256 is stored. HttpOnly, `SameSite=Strict`, `Secure` + `__Host-` prefix in production; 8-hour expiry; revoked on logout and on password change.
- `requireAdmin()` is called by every protected Route Handler; `requireAdminPage()` by every admin page.
- Origin/Referer verification on every state-changing request (CSRF), together with SameSite=Strict cookies.
- Persistent MongoDB rate limits: login (per IP and per account), quote form, uploads, password changes.
- Strict Zod schemas (unknown keys rejected), body size caps, and explicit `$set` of validated fields only. Search input is regex-escaped.
- Security headers in `next.config.ts`: CSP (only the Google Maps/Forms and video embeds are allowed in frames), HSTS, nosniff, Referrer-Policy, Permissions-Policy, `frame-ancestors 'none'`.
- CSP keeps `'unsafe-inline'` for scripts because Next.js hydration uses inline scripts. Moving to nonces would need `proxy.ts` and fully dynamic rendering.

## SEO

Per-page metadata and canonical URLs (`lib/seo.ts`), Open Graph image (`app/opengraph-image.tsx`), `sitemap.xml`, `robots.txt`, and JSON-LD for HousekeepingService/LocalBusiness, Organization, Service, BreadcrumbList, FAQPage (on `/faq`) and Article. Only supplied facts are used: no street address, opening hours, ratings or founding year.

## Content policies built in

- **No public prices.** The pricing page explains custom quotes. To publish prices once approved, add them to `services` in `lib/site.ts` and render them in `app/(site)/pricing/page.tsx`.
- **No fabricated reviews, gallery photos, team members or credentials.** Empty states explain that genuine content is coming.
- All photography and the logo are the business's own files in `public/images/` (mapped in `lib/site.ts → photos`). Selected images can be replaced from the admin.

## Testing

```bash
npm run typecheck
npm run lint
npm test            # Vitest: unit, component and integration (in-memory MongoDB)
npm run test:e2e    # builds, then Playwright against a throwaway MongoDB + seeded admin
npm run build
```

Integration and e2e tests never connect to `MONGODB_URI`; they use `mongodb-memory-server`.

## Deploying to Vercel

1. Import the repository in Vercel (framework: Next.js).
2. Set `MONGODB_URI`, `APP_URL` and optionally `UPLOAD_MAX_BYTES=4194304`, `NEXT_PUBLIC_SOCIAL_URL` and `NOTIFY_WEBHOOK_URL`.
3. Deploy, then run `npm run db:seed` once from your machine against the production `MONGODB_URI` to create the admin.
4. Sign in at `https://<domain>/admin/login`. Change the password if the seed password was shared.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Quote form says "Something went wrong" | Check `MONGODB_URI` and Atlas network access; see the function logs |
| "Request origin could not be verified" | `APP_URL` must match the domain in the browser exactly (including `www`) |
| Upload fails with "too large" | You are on Vercel's 4 MB cap; resize the image or see the upload-ingress note above |
| Admin redirects to login straight away | Session expired (8 h) or the cookie was blocked; production requires HTTPS for the `__Host-` cookie |
| Images show the PRS placeholder | The referenced upload was deleted, or it is a legacy `/uploads/...` path |

## Future: payments

Payments are intentionally not implemented. Quote requests carry their own lifecycle, so a Stripe Checkout session can later be attached to a confirmed quote, through a new `Payment` model and webhook route, without changing the quote or booking flow.
