const jwt = require("jsonwebtoken");

// Generate JWT authentication token
const generateToken = (userId) => {
  return jwt.sign(
    {
      id: userId
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d"
    }
  );
};

module.exports = generateToken;
