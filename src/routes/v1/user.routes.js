const express = require("express");
const { UserController } = require("../../controllers");
const { UserMiddleware } = require("../../middlewares");

const router = express.Router();

router.get(
    "/fetch",
    UserMiddleware.ValidateGetUsersByFilter,
    UserController.getUsersByFilter,
);

router.get(
    "/fetch/:userId",
    UserMiddleware.ValidateGetUserById,
    UserController.getUserById,
);



module.exports = router;
