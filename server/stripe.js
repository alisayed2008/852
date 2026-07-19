/**
 * Stripe Checkout session creation.
 * Keeps all payment-provider logic isolated from Express routing.
 */
require("dotenv").config();
const Stripe = require("stripe");

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_placeholder", {
  apiVersion: "2024-06-20",
});

const PUBLIC_URL = process.env.PUBLIC_URL || "http://localhost:3000";

/**
 * Create a Checkout Session for a given USD amount.
 * @param {number} amount - dollar amount (may be fractional, e.g. 0.01)
 * @returns {Promise<Stripe.Checkout.Session>}
 */
async function createCheckoutSession(amount) {
  const cents = Math.round(Number(amount) * 100);
  if (!Number.isFinite(cents) || cents < 50) {
    // Stripe minimum is $0.50 for USD. We allow $0.01 in the UI as a joke — clamp here.
    throw new Error("Amount must be at least $0.50 for Stripe to process it.");
  }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: "Donation for absolutely no reason",
            description: "Thank you for supporting nothing in particular.",
          },
          unit_amount: cents,
        },
        quantity: 1,
      },
    ],
    success_url: `${PUBLIC_URL}/success.html?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${PUBLIC_URL}/cancel.html`,
    metadata: { reason: "no_reason" },
  });

  return session;
}

module.exports = { stripe, createCheckoutSession };
