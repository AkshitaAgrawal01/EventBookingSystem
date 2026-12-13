const MIN_PRICE = 1;
const MAX_PRICE = 100000;
const MAX_CAPACITY = 100000;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isText = (value, min, max) => {
  if (typeof value !== "string") return false;
  const length = value.trim().length;
  return length >= min && length <= max;
};

const validateSignup = ({ name, email, password } = {}) => {
  if (!isText(name, 2, 50)) return { error: "Name must be 2 to 50 characters" };

  if (typeof email !== "string" || email.length > 254 || !EMAIL_PATTERN.test(email.trim())) {
    return { error: "Enter a valid email address" };
  }

  if (typeof password !== "string" || password.length < 8 || password.length > 72) {
    return { error: "Password must be 8 to 72 characters" };
  }

  return { data: { name: name.trim(), email: email.trim().toLowerCase(), password } };
};

const validateLogin = ({ email, password } = {}) => {
  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    return { error: "Email and password are required" };
  }

  return { data: { email: email.trim().toLowerCase(), password } };
};

const validateEventInput = ({ title, description, venue, date, price, totalCapacity } = {}) => {
  if (!isText(title, 3, 100)) return { error: "Title must be 3 to 100 characters" };
  if (!isText(description, 10, 2000)) return { error: "Description must be 10 to 2000 characters" };
  if (!isText(venue, 2, 150)) return { error: "Venue must be 2 to 150 characters" };

  if (typeof date !== "string") return { error: "Enter a valid date" };
  const eventDate = new Date(date);
  if (Number.isNaN(eventDate.getTime())) return { error: "Enter a valid date" };
  if (eventDate <= new Date()) return { error: "Event date must be in the future" };

  if (!Number.isInteger(price) || price < MIN_PRICE || price > MAX_PRICE) {
    return { error: `Price must be a whole number from ₹${MIN_PRICE} to ₹${MAX_PRICE}` };
  }

  if (!Number.isInteger(totalCapacity) || totalCapacity < 1 || totalCapacity > MAX_CAPACITY) {
    return { error: `Capacity must be a whole number from 1 to ${MAX_CAPACITY}` };
  }

  return {
    data: {
      title: title.trim(),
      description: description.trim(),
      venue: venue.trim(),
      date: eventDate,
      price,
      totalCapacity,
    },
  };
};

module.exports = { validateSignup, validateLogin, validateEventInput };