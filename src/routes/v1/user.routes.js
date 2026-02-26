const express = require("express");
const { UserController } = require("../../controllers");
const { UserMiddleware } = require("../../middlewares");

const router = express.Router();

router.get(
    "/", UserMiddleware.ValidateCountries,
    UserMiddleware.ValidateGetUsersByFilter,
    UserController.getUsersByFilter,
);

router.get(
    "/:userId",
    UserMiddleware.ValidateGetUserById,
    UserController.getUserById,
);

router.get("/current-month-count", UserMiddleware.ValidateCountries, UserController.getCurrentMonthUsersCount);

router.get(
    "/year-month-wise-count", UserMiddleware.ValidateCountries,
    UserController.getUsersYearMonthWiseCount
);

module.exports = router;
