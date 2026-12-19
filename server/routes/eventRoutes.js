const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const requireOrganizer = require("../middleware/roleMiddleware");
const {
  createEvent,
  getEvents,
  getEventById,
  getMyEvents,
  getEventAttendees,
} = require("../controllers/eventController");

router.get("/", getEvents);
router.get("/mine", protect, requireOrganizer, getMyEvents); // must come before "/:id"
router.get("/:id", getEventById);
router.get("/:id/attendees", protect, requireOrganizer, getEventAttendees);
router.post("/", protect, requireOrganizer, createEvent);

module.exports = router;