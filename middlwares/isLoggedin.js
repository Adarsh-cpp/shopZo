const jwt = require("jsonwebtoken");
const userModel = require("../models/user-model");

module.exports.isLoggedin = async (req, res, next) => {
  try {
    // Allow newly signed-up user to proceed without being logged in
    if (req.session && req.session.isNewUser) {
      delete req.session.isNewUser; // Remove the flag after allowing the user
      return next();
    }

    // Check for token in cookies
    if (!req.cookies.token) {
      req.flash("error", "You need to Login first");
      return res.redirect("/");
    }

    // Verify the token
    const decoded = jwt.verify(req.cookies.token, process.env.JWT_SECRET); // Use JWT_SECRET instead of JWT_KEY

    // Fetch the user from the database
    const user = await userModel.findOne({ email: decoded.email }).select("-password");
    if (!user) {
      req.flash("error", "User not found");
      return res.redirect("/");
    }

    // Attach user to the request object for use in subsequent middleware or routes
    req.user = user;
    return next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      req.flash("error", "Session expired. Please login again.");
    } else if (err.name === "JsonWebTokenError") {
      req.flash("error", "Invalid token. Please login again.");
    } else {
      req.flash("error", "Something went wrong. Please try again.");
    }
    return res.redirect("/");
  }
};
