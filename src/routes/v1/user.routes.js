const express = require("express");
const { UserController } = require("../../controllers");
const { UserMiddleware } = require("../../middlewares");

const router = express.Router();

router.get(
    "/fetch",
    UserMiddleware.ValidateGetUsersByFilter,
    UserController.getUsersByFilter,
);



module.exports = router;
