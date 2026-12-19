const mongoose = require("mongoose");
const CATEGORIES = require("../constants/categories");
const CITIES = require("../constants/cities");

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    city: { type: String, enum: CITIES, default: "Other" },
    category: { type: String, enum: CATEGORIES, default: "Other" },
    imageUrl: {
      type: String,
      trim: true,
      match: [/^https:\/\/\S+$/i, "Image link must be a valid https URL"],
    },
    date: { type: Date, required: true },
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    price: { type: Number, required: true, min: 1 },
    totalCapacity: { type: Number, required: true, min: 1 },
    ticketsRemaining: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

eventSchema.index({ date: 1 });
eventSchema.index({ category: 1, date: 1 });
eventSchema.index({ city: 1, date: 1 });

module.exports = mongoose.model("Event", eventSchema);