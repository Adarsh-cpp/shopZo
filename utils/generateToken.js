const jwt = require("jsonwebtoken");

// Generate a token for the user
const generateToken = (user) => {
  return jwt.sign(
    { email: user.email, id: user._id }, // Payload
    process.env.JWT_SECRET || "shhhhhhh", // Secret from environment or fallback
    { expiresIn: "1h" } // Set token expiration time (e.g., 1 hour)
  );
};

module.exports.generateToken = generateToken;
