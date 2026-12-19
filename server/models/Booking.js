const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      validate: { validator: Number.isInteger, message: "Quantity must be a whole number" },
    },
    // The ticket price at the moment of booking, so later price changes don't rewrite history
    unitPrice: { type: Number, min: 1 },
    status: {
      type: String,
      enum: ["pending", "paid", "cancelled", "failed"],
      default: "pending",
    },
    stripeSessionId: { type: String },
    expiresAt: { type: Date, required: true },
    cancelReason: { type: String, enum: ["expired"] },
    cancelledAt: { type: Date },
  },
  { timestamps: true }
);

bookingSchema.index({ status: 1, expiresAt: 1 }); // expiry job
bookingSchema.index({ user: 1, createdAt: -1 }); // "my bookings"
bookingSchema.index({ event: 1, status: 1 }); // organizer dashboard

module.exports = mongoose.model("Booking", bookingSchema);