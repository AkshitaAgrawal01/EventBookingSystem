const mongoose = require("mongoose");
const Event = require("../models/Event");
const Booking = require("../models/Booking");
const handleError = require("../utils/handleError");
const { validateEventInput } = require("../utils/validators");
const { parseEventQuery } = require("../utils/eventQuery");
const { buildStatsPipeline, mergeEventStats } = require("../utils/eventStats");

// CREATE: organizers only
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

// READ ALL: public, upcoming events, filtered, sorted and paginated
const getEvents = async (req, res) => {
  try {
    const { filter, sortBy, limit, page } = parseEventQuery(req.query);

    const [events, total] = await Promise.all([
      Event.find(filter)
        .sort(sortBy)
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("organizer", "name"),
      Event.countDocuments(filter),
    ]);

    res.status(200).json({
      events,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
      total,
    });
  } catch (err) {
    handleError(res, err);
  }
};

// READ ONE: public
const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate("organizer", "name");
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    res.status(200).json(event);
  } catch (err) {
    handleError(res, err);
  }
};

// ORGANIZER: my events with tickets sold, tickets held and revenue
const getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({ organizer: req.user.userId }).sort({ date: 1 }).lean();
    const stats = await Booking.aggregate(buildStatsPipeline(events.map((e) => e._id)));

    res.status(200).json(mergeEventStats(events, stats));
  } catch (err) {
    handleError(res, err);
  }
};

// ORGANIZER: who paid for one of my events
const getEventAttendees = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Being an organizer is not enough: it has to be YOUR event
    const event = await Event.findById(id).select("organizer title");
    if (!event || event.organizer.toString() !== req.user.userId) {
      return res.status(404).json({ message: "Event not found" });
    }

    const attendees = await Booking.find({ event: id, status: "paid" })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({ event: { _id: event._id, title: event.title }, attendees });
  } catch (err) {
    handleError(res, err);
  }
};

module.exports = { createEvent, getEvents, getEventById, getMyEvents, getEventAttendees };