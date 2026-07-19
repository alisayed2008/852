# Donate For No Reason

> A minimal, Apple-style website that asks people to donate money for absolutely no reason. Because why not.

Node.js + Express + SQLite + Stripe Checkout. Production-ready, ridiculous by design.

---

## Features

- ✨ Minimal Apple-inspired design (light + dark mode)
- 🎲 100+ randomly rotating funny subtitles
- 💸 Real Stripe Checkout ($1 / $5 / $100 / Custom / eventually $0.01)
- 🏃 Runaway $100 button
- 🏆 Achievement popup on first donation
- 🎉 Confetti + applause on $100 donations
- 📊 Live SQLite-backed stats: donors, almost-donors, total money wasted, largest / average, latest donor
- 🔔 Modern queued toast system
- ⌨️ Keyboard shortcuts (1, 5, ESC)
- 🎵 Delayed background music, timed prompts (1 / 3 / 5 / 10 minutes)
- 🔒 Helmet, CORS, compression, rate-limiting, verified Stripe webhooks
- 🧭 SEO tags, OpenGraph, Twitter cards, sitemap, robots.txt, 404 page

## Project structure

```
.
├── index.html          # main page
├── success.html        # post-payment
├── cancel.html         # cancelled payment
├── 404.html
├── style.css
├── script.js
├── robots.txt
├── sitemap.xml
├── server/
│   ├── server.js       # Express app + API + static hosting
│   ├── stripe.js       # Checkout session creation
│   ├── webhook.js      # Verified Stripe webhook handler
│   └── database.js     # SQLite schema + queries
├── database/           # SQLite file lives here (auto-created)
├── sounds/             # song.mp3, click.mp3, achievement.mp3, applause.mp3 (add your own)
├── images/             # favicon.png (add your own)
├── confetti/           # optional confetti assets
├── package.json
├── .env.example
└── README.md
```

## Setup

### 1. Install

```bash
cd donate-app
npm install
```

Node.js 18+ is required (better-sqlite3 needs a matching prebuilt binary; you may need `python3` + build tools on some systems).

### 2. Environment

Copy the example env file and fill in your Stripe keys:

```bash
cp .env.example .env
```

```dotenv
PORT=3000
NODE_ENV=development
PUBLIC_URL=http://localhost:3000

STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

Get keys → https://dashboard.stripe.com/apikeys

### 3. Add media

Drop your audio files under `sounds/` and a favicon into `images/favicon.png`.

| File | Used for |
|------|----------|
| `sounds/song.mp3` | Background music after 1 min |
| `sounds/click.mp3` | Button click blip |
| `sounds/achievement.mp3` | First-donation popup |
| `sounds/applause.mp3` | $100 donation |

Missing files just fail silently — the site still works.

### 4. Run

```bash
npm start        # production
npm run dev      # with nodemon
```

Visit http://localhost:3000

## Stripe webhook (local development)

Install the Stripe CLI: https://stripe.com/docs/stripe-cli

```bash
stripe login
stripe listen --forward-to localhost:3000/api/webhook
```

The CLI prints a `whsec_...` secret. Paste it into `.env` as `STRIPE_WEBHOOK_SECRET` and restart the server.

Test a payment:

```bash
stripe trigger checkout.session.completed
```

Or run a real test-mode checkout from the site with card `4242 4242 4242 4242`, any future expiry, any CVC.

## Stripe webhook (production)

1. Dashboard → Developers → Webhooks → Add endpoint
2. URL: `https://your-domain.com/api/webhook`
3. Event: `checkout.session.completed`
4. Copy the signing secret into `STRIPE_WEBHOOK_SECRET`

## API

### `GET /api/stats`

```json
{
  "donors": 42,
  "almostDonors": 137,
  "totalMoney": 419.42,
  "largestDonation": 100,
  "averageDonation": 9.98,
  "latestDonation": { "amount": 5, "name": "Anonymous Legend", "date": "2025-01-01 12:00:00" }
}
```

### `POST /api/create-checkout-session`

Body: `{ "amount": 5 }` — returns `{ "url": "https://checkout.stripe.com/..." }`.

### `POST /api/webhook`

Stripe-signed. Do not call by hand.

## Database

SQLite lives at `database/database.sqlite` and is created on first boot.

```sql
CREATE TABLE donations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  amount REAL NOT NULL,
  date TEXT NOT NULL DEFAULT (datetime('now')),
  session_id TEXT UNIQUE,
  country TEXT,
  anonymous_name TEXT
);

CREATE TABLE counters (
  key TEXT PRIMARY KEY,
  value INTEGER NOT NULL DEFAULT 0
);
```

## Deployment

Any Node host works — Fly.io, Render, Railway, a VPS, etc. Requirements:

- Node.js 18+
- Persistent filesystem for `database/database.sqlite` (or swap the driver)
- Public HTTPS URL (Stripe webhooks require it)
- Environment variables set in the host dashboard
- `PUBLIC_URL` set to your live domain so Stripe success/cancel URLs resolve

Example (Fly.io):

```bash
fly launch
fly secrets set STRIPE_SECRET_KEY=... STRIPE_WEBHOOK_SECRET=... PUBLIC_URL=https://yourapp.fly.dev
fly deploy
```

## Security notes

- Webhook signatures verified with `stripe.webhooks.constructEvent`.
- `express.raw` is mounted only on `/api/webhook`; other routes use JSON parsing.
- `helmet` sets a strict CSP that allows Stripe scripts/frames.
- `express-rate-limit` caps `/api/*` at 60 requests / minute / IP.
- Stripe secrets are never sent to the client.
- Amount is validated server-side; UI-side prompts are advisory only.

## License

MIT. Absurdity is free.
