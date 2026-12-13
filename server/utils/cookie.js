const isProduction = process.env.NODE_ENV === "production";

const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
};

const setAuthCookie = (res, token) => {
  res.cookie("token", token, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
};

const clearAuthCookie = (res) => {
  res.clearCookie("token", cookieOptions);
};

module.exports = { setAuthCookie, clearAuthCookie };