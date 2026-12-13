// server/controllers/eventController.js
const handleError = require("../utils/handleError");
const Event = require("../models/Event");
const { validateEventInput } = require("../utils/validators");

// CREATE — organizer only
const createEvent = async (req, res) => {
  try {
    const { error, data } = validateEventInput(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const event = await Event.create({
      ...data,
      ticketsRemaining: data.totalCapacity,
      organizer: req.user.userId,
    });

    res.status(201).json(event);
  } catch (err) {
    handleError(res, err);
  }
};

// READ ALL — public, upcoming events only
const getEvents = async (req, res) => {
  try {
    const events = await Event.find({ date: { $gte: new Date() } })
      .populate("organizer", "name")
      .sort({ date: 1 });
    res.status(200).json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// READ ONE — public
const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate("organizer", "name");
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    res.status(200).json(event);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createEvent, getEvents, getEventById };