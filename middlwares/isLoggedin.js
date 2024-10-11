const jwt = require("jsonwebtoken");
const userModel = require("../models/user-model");

module.exports.isLoggedin = async (req, res, next) => {
  // Check if the user has signed up recently but hasn't logged in
  if (req.session && req.session.isNewUser) {
    return next(); // Allow the newly signed up user to proceed without being logged in
  }

  // Check if the user is logged in via a valid token
  if (!req.cookies.token) {
    req.flash("error", "You need to Login first");
    return res.redirect("/");
  } else {
    try {
      let decoded = jwt.verify(req.cookies.token, process.env.JWT_KEY);
      let user = await userModel.findOne({ email: decoded.email }).select("-password");

      if (!user) {
        req.flash("error", "User not found");
        return res.redirect("/");
      }

      req.user = user; // Attach the user object to the request
      return next(); // Proceed to the next middleware or route handler
    } catch (err) {
      req.flash("error", "Something went wrong");
      return res.redirect("/");
    }
  }
};
