const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userModel = require("../models/user-model");
const { generateToken } = require("../utils/generateToken");

module.exports.registerUser = async (req, res) => {
  try {
    let { fullname, email, password } = req.body;

    let user = await userModel.findOne({ email });
    if (user) {
      req.flash("error", "User already exists");
      return res.redirect("/");
    }

    // Use async/await for bcrypt functions
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    // Create the new user
    user = await userModel.create({
      fullname,
      email,
      password: hash,
    });

    req.session.isNewUser = true; // To allow newly signed-up users

    // Generate token and set it in the cookie
    const token = generateToken(user);
    res.cookie("token", token);

    res.redirect("/shop");
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

module.exports.loginUser = async (req, res) => {
  try {
    let { email, password } = req.body;

    // Find the user by email
    const user = await userModel.findOne({ email });
    if (!user) {
      req.flash("error", "Email or Password Incorrect");
      return res.redirect("/");
    }

    // Compare the entered password with the stored hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    if (isMatch) {
      const token = generateToken(user);
      res.cookie("token", token);
      return res.redirect("/shop");
    } else {
      req.flash("error", "Email or Password Incorrect");
      return res.redirect("/");
    }
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

module.exports.logoutUser = (req, res) => {
  // Clear the authentication token cookie properly
  res.clearCookie("token");
  return res.redirect("/");
};
