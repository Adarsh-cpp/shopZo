const mongoose = require("mongoose");
const config = require("config");
const dbgr = require("debug")("development:mongoose");

const mongoURI = config.get("MONGODB_URI");


mongoose
  .connect(mongoURI)
  .then(() => {
    dbgr("MongoDB connected successfully");
  })
  .catch((err) => {
    dbgr(`MongoDB connection error: ${err.message}`);
  });

module.exports = mongoose.connection;
