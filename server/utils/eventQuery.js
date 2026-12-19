const CATEGORIES = require("../constants/categories");
const CITIES = require("../constants/cities");

const DEFAULT_LIMIT = 9;
const MAX_LIMIT = 24;
const MAX_PAGE = 10000;

const SORTS = {
  date: { date: 1, _id: 1 },
  newest: { createdAt: -1, _id: 1 },
  "price-asc": { price: 1, _id: 1 },
  "price-desc": { price: -1, _id: 1 },
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const toPositiveInt = (value, fallback) => {
  if (typeof value !== "string") return fallback;
  const number = Number.parseInt(value, 10);
  return Number.isInteger(number) && number > 0 ? number : fallback;
};

// Turns the URL query (?search=...&city=...) into a safe database query.
// Anything unexpected (arrays, objects, unknown values) is ignored.
const parseEventQuery = (query = {}) => {
  const { search, category, city, available, sort } = query;

  const filter = { date: { $gte: new Date() } };

  if (typeof search === "string" && search.trim()) {
    const safe = escapeRegex(search.trim().slice(0, 60));
    filter.$or = [
      { title: { $regex: safe, $options: "i" } },
      { venue: { $regex: safe, $options: "i" } },
    ];
  }

  if (typeof category === "string" && CATEGORIES.includes(category)) {
    filter.category = category;
  }

  if (typeof city === "string" && CITIES.includes(city)) {
    filter.city = city;
  }

  if (available === "true") {
    filter.ticketsRemaining = { $gt: 0 };
  }

  const sortBy = typeof sort === "string" && Object.hasOwn(SORTS, sort) ? SORTS[sort] : SORTS.date;
  const limit = Math.min(toPositiveInt(query.limit, DEFAULT_LIMIT), MAX_LIMIT);
  const page = Math.min(toPositiveInt(query.page, 1), MAX_PAGE);

  return { filter, sortBy, limit, page };
};

module.exports = { parseEventQuery };