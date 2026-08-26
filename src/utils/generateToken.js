const jwt = require("jsonwebtoken");

const generateAccessToken = (user) => {
  const secret =
    user.role === "admin"
      ? process.env.ADMIN_JWT_SECRET
      : process.env.JWT_SECRET;

  return jwt.sign(
    {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    secret,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRE,
    }
  );
};

const generateRefreshToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRE,
    }
  );
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
};