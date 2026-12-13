// server/models/Event.js
const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  venue: { type: String, required: true },
  date: { type: Date, required: true },
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
    price: { type: Number, required: true, min: 1 },
  totalCapacity: { type: Number, required: true, min: 1 },
  ticketsRemaining: { type: Number, required: true, min: 0 },
}, { timestamps: true });

eventSchema.index({ date: 1 });   // browsing upcoming events
module.exports = mongoose.model("Event", eventSchema);