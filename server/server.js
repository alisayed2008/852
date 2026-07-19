/**
 * Donate For No Reason — Express server.
 *
 * Serves the static frontend, exposes a small JSON API, integrates Stripe
 * Checkout, and receives Stripe webhooks.
 */
require("dotenv").config();

const path = require("path");
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const compression = require("compression");
const rateLimit = require("express-rate-limit");

const { createCheckoutSession } = require("./stripe");
const { handleWebhook } = require("./webhook");
const { getStats, incrementAlmostDonors } = require("./database");

const app = express();
const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, "..");

/* ------------------------------------------------------------------ */
/*  Webhook MUST be mounted BEFORE any JSON body parser so we can     */
/*  verify the raw signature.                                         */
/* ------------------------------------------------------------------ */
app.post(
  "/api/webhook",
  express.raw({ type: "application/json" }),
  handleWebhook
);

/* ------------------------------------------------------------------ */
/*  Global middleware                                                 */
/* ------------------------------------------------------------------ */
app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        "default-src": ["'self'"],
        "script-src": ["'self'", "'unsafe-inline'", "https://js.stripe.com"],
        "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        "font-src": ["'self'", "https://fonts.gstatic.com"],
        "img-src": ["'self'", "data:", "https:"],
        "media-src": ["'self'"],
        "connect-src": ["'self'", "https://api.stripe.com"],
        "frame-src": ["https://js.stripe.com", "https://hooks.stripe.com"],
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);
app.use(cors());
app.use(compression());
app.use(express.json({ limit: "10kb" }));

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api/", apiLimiter);

/* ------------------------------------------------------------------ */
/*  API                                                               */
/* ------------------------------------------------------------------ */
app.get("/api/stats", (_req, res) => {
  try {
    res.json(getStats());
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "failed to load stats" });
  }
});

app.post("/api/create-checkout-session", async (req, res) => {
  try {
    const amount = Number(req.body?.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ error: "Invalid amount" });
    }
    const session = await createCheckoutSession(amount);
    incrementAlmostDonors();
    res.json({ url: session.url, id: session.id });
  } catch (err) {
    console.error("[checkout] error:", err.message);
    res.status(400).json({ error: err.message });
  }
});

/* ------------------------------------------------------------------ */
/*  Static files & pages                                              */
/* ------------------------------------------------------------------ */
app.use(
  express.static(ROOT, {
    extensions: ["html"],
    maxAge: "1h",
    setHeaders: (res, filePath) => {
      if (filePath.endsWith(".html")) res.setHeader("Cache-Control", "no-cache");
    },
  })
);

app.get("/", (_req, res) => res.sendFile(path.join(ROOT, "index.html")));
app.get("/success", (_req, res) => res.sendFile(path.join(ROOT, "success.html")));
app.get("/cancel", (_req, res) => res.sendFile(path.join(ROOT, "cancel.html")));

app.use((_req, res) => {
  res.status(404).sendFile(path.join(ROOT, "404.html"));
});

app.listen(PORT, () => {
  console.log(`\n  Donate For No Reason  →  http://localhost:${PORT}\n`);
});
