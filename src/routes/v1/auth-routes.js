const express = require("express");
const { AuthController } = require("../../controllers");
const { AuthMiddleware } = require("../../middlewares");

const router = express.Router();



router.post(
    "/initiate/signin",
    AuthMiddleware.validateSignInRequest,
    AuthController.SignInRequest
);

router.post(
    "/verify/signin",
    AuthMiddleware.validateSignInVerify,
    AuthController.SignInVerify
);

router.patch("/frogotpassword", AuthMiddleware.validateForgotPassword, AuthController.resetPassword)

module.exports = router;
