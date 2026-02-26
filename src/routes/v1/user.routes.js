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

router.get("/current-month-count", UserController.getCurrentMonthUsersCount);

router.get(
  "/year-month-wise-count",
  UserController.getUsersYearMonthWiseCount
);

module.exports = router;
