# Shree Krishna Packers and Movers — Website

Simple stack, as requested:

- **Frontend:** plain HTML + CSS + JavaScript (no build step)
  - `index.html` — public website (hero, quote form, services, about, why-choose, process, calculator, reviews, FAQ, locations, contact, footer, floating WhatsApp/Call/Quote buttons)
  - `css/style.css`, `js/main.js` — styles and behaviour (mobile nav, form submission, WhatsApp links)
  - `admin.html` — admin dashboard (login, stats, search/filters, status updates, CSV export)
- **Backend:** Node.js + Express (`server/`)
- **Database:** MongoDB via Mongoose (enquiries collection)

## Configuration

1. Copy `server/.env.example` to `server/.env` and set:
   - `MONGODB_URI` — your MongoDB connection string (local or Atlas)
   - `ADMIN_USERNAME` / `ADMIN_PASSWORD` — admin dashboard credentials
2. Update the placeholders in `js/main.js` (`SITE_CONFIG`: phone, WhatsApp number with country code, email) with the real business contact details before publishing.

## Run

```bash
cd server
npm install
npm start
```

Open http://localhost:3000 for the website and http://localhost:3000/admin.html for the admin dashboard.

## API

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/enquiry` | Submit a moving enquiry (validates Indian mobile numbers, blocks duplicates for the same phone/route within 24h) |
| POST | `/api/admin/login` | Admin login, returns a bearer token |
| POST | `/api/admin/logout` | Invalidate the current admin token |
| GET | `/api/admin/stats` | Enquiry counts by status |
| GET | `/api/admin/enquiries` | List enquiries; supports `q`, `status`, `fromDate`, `toDate` filters |
| PATCH | `/api/admin/enquiries/:id/status` | Update an enquiry status (new/contacted/converted/cancelled) |
| GET | `/api/admin/enquiries/export` | Download all enquiries as CSV |

## Notes

- Admin auth uses in-memory bearer tokens with credentials from `.env`. For production, switch to hashed passwords and signed JWT sessions.
- Contact details, branch addresses and customer reviews are intentionally placeholders/demo content — replace them with verified business information before going live.
## Deploy on Render (frontend + backend from one service)

The Express server also serves the static frontend, so one Render web service hosts everything.

1. Push this folder to a GitHub repository (exclude `server/.env` and `node_modules`; keep `.env.example`).
2. In MongoDB Atlas: Network Access → add `0.0.0.0/0` (allow-any) or Render's outbound IPs, and rotate the DB password afterwards if you used allow-any.
3. On render.com: New → Web Service → connect the repo. If you keep the repo root at this folder, the root `package.json` works as-is; set Build Command `npm install`, Start Command `npm start`. Alternatively set Root Directory to `server/` and use its `package.json`. A `render.yaml` blueprint is included with the same settings.
4. Add Environment Variables in Render: `MONGODB_URI` (use the plain `mongodb+srv://.../shree_krishna_packers` string; Render's DNS handles SRV fine), `ADMIN_USERNAME`, `ADMIN_PASSWORD` (choose a strong one), `PORT=3000`.
5. Deploy. Verify `https://<your-app>.onrender.com/health`, the homepage, and `/admin.html`.
6. Optional: add a custom domain (Render → Settings → Custom Domains) and update the domain in `robots.txt`, `sitemap.xml`, the canonical/OG tags and the JSON-LD block in `index.html`.

## Google indexing checklist

- Buy a real domain; free `onrender.com` subdomains rank poorly.
- Google Search Console: add the domain property, verify DNS, submit `https://your-domain/sitemap.xml`, request indexing of the homepage.
- Create a Google Business Profile with the same name, phone (+91 74776 72522) and address; this drives local "packers and movers near me" results and reviews.
- Replace demo reviews with genuine customer reviews and keep `admin.html` out of the sitemap (already blocked in `robots.txt`).
- Add real content pages over time (city-wise service pages), which is what lifts rankings for competitive keywords like "packers and movers".
