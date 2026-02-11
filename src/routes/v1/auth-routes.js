const express = require("express");

const router = express.Router();

router.post("/signin", (req, res) => {
  res.send("Login successfully");
});



module.exports = router;
