/**
 * Stripe webhook handler.
 * MUST receive the raw request body to verify the signature.
 */
require("dotenv").config();
const { stripe } = require("./stripe");
const { recordDonation } = require("./database");

const WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || "";

/**
 * Express handler. Expects `req.body` to be a raw Buffer (see server.js mount).
 */
async function handleWebhook(req, res) {
  const signature = req.headers["stripe-signature"];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, signature, WEBHOOK_SECRET);
  } catch (err) {
    console.error("[webhook] signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      const amount = (session.amount_total || 0) / 100;

      recordDonation({
        amount,
        sessionId: session.id,
        country: session.customer_details?.address?.country || null,
        anonymousName:
          session.customer_details?.name ||
          `Legend #${Math.floor(Math.random() * 9999)}`,
      });

      console.log(`[webhook] recorded donation $${amount} (${session.id})`);
    }
    res.json({ received: true });
  } catch (err) {
    console.error("[webhook] processing error:", err);
    res.status(500).json({ error: "webhook processing failed" });
  }
}

module.exports = { handleWebhook };
