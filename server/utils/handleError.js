const handleError = (res, err) => {
  if (err.name === "ValidationError") {
    const message = Object.values(err.errors).map((e) => e.message).join(", ");
    return res.status(400).json({ message });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid ID" });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: "That value is already in use" });
  }

  console.error(err);
  res.status(500).json({ message: "Something went wrong. Please try again." });
};

module.exports = handleError;