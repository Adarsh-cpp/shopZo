const express = require("express");
const router = express.Router();

router.get("/",(req,res) => {
  res.send("aaaaaaaaaa");
})

module.exports = router;