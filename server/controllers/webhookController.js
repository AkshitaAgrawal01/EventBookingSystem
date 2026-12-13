const mongoose = require("mongoose");
const stripe = require("../config/stripe");
const Booking = require("../models/Booking");

const handleStripeWebhook = async (req, res) => {
  const signature = req.headers["stripe-signature"];

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error("Webhook signature check failed:", err.message);
    return res.status(400).send("Invalid signature");
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const bookingId = session.metadata?.bookingId;

    if (!bookingId || !mongoose.isValidObjectId(bookingId)) {
      console.warn(`Session ${session.id} has no booking id, ignoring`);
      return res.status(200).json({ received: true });
    }

    if (session.payment_status !== "paid") {
      console.warn(`Session ${session.id} finished but is not paid, ignoring`);
      return res.status(200).json({ received: true });
    }

    try {
      const updated = await Booking.findOneAndUpdate(
        { _id: bookingId, status: "pending" },
        { status: "paid", stripeSessionId: session.id }
      );

      if (!updated) {
        const booking = await Booking.findById(bookingId);
        if (!booking || booking.status !== "paid") {
          console.error(
            `REFUND NEEDED: session ${session.id} was paid but booking ${bookingId} is ${booking ? booking.status : "missing"}`
          );
        }
      }
    } catch (err) {
      console.error("Could not update booking after payment:", err.message);
      return res.status(500).json({ message: "Temporary error" });
    }
  }

  res.status(200).json({ received: true });
};

module.exports = handleStripeWebhook;