const express = require("express");
const { UserController } = require("../../controllers");
const { UserMiddleware } = require("../../middlewares");

const router = express.Router();

router.get(
    "/fetch", UserMiddleware.ValidateCountries,
    UserMiddleware.ValidateGetUsersByFilter,
    UserController.getUsersByFilter,
);

router.get(
    "/fetch/:userId",
    UserMiddleware.ValidateGetUserById,
    UserController.getUserById,
);

router.get("/current-month-count", UserMiddleware.ValidateCountries, UserController.getCurrentMonthUsersCount);

router.get(
    "/year-month-wise-count", UserMiddleware.ValidateCountries,
    UserController.getUsersYearMonthWiseCount
);

module.exports = router;
