const mongoose = require("mongoose");
const config = require("config");
const dbgr = require("debug")("development:mongodb");


mongoose.connect(`${config.get("MONGODB_URI")}/shopZo`).then(() => {
  dbgr("connection successful");
}).catch((err) => {
  dbgr(err.message);
})

module.exports = mongoose.connection;