# AdamAngler (Next.js + Vercel)

This is a **Vercel-deployable Next.js (App Router)** version of the AdamAngler app.

- ✅ **No Base44 references** in runtime code
- ✅ **Own backend** via Next.js API routes (`/app/api/*`)
- ✅ **OpenAI-powered** features (chat + fish ID)
- ✅ Pages: Home, Identify Fish, Find Spots, Bait Guide, My Catches, Fish Encyclopedia

---

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Environment variables (local)
Create `.env.local`:

```bash
OPENAI_API_KEY=your_key_here
# Optional:
OPENAI_MODEL=gpt-4o-mini
OPENAI_VISION_MODEL=gpt-4o-mini
```

---

## Deploy to Vercel

1. Push this project to GitHub.
2. In Vercel, **Import Project** from GitHub.
3. Add Environment Variables:
   - `OPENAI_API_KEY` (required)
   - `OPENAI_MODEL` (optional)
   - `OPENAI_VISION_MODEL` (optional)
4. Deploy.

Build settings:
- Framework preset: **Next.js**
- Build command: `npm run build`
- Output: Next.js default

---

## Backend (No Base44)

All “backend” logic is implemented in Next API routes:

- `POST /api/chat` → Ontario assistant, fishing spots, bait guide, encyclopedia Q&A
- `POST /api/identify` → fish identification from an uploaded image (OpenAI vision)
- `GET/POST/DELETE /api/catches` → simple catch log storage

Storage is implemented in `src/lib/storage.js` using a JSON file in `/tmp`.

> If you want persistent storage on Vercel, swap this for a DB (Vercel Postgres / Supabase / MongoDB).

---

## Notes
- The app intentionally avoids giving “secret/private locations” and provides public + general guidance.
- For regulations, the AI gives general guidance and suggests checking local zone/rules.
