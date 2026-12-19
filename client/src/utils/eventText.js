// client/src/utils/eventText.js
// "Venue, City", leaving out the city when it is just "Other"
export const eventPlace = (event) =>
  event.city && event.city !== "Other" ? `${event.venue}, ${event.city}` : event.venue;