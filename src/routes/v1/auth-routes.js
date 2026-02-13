const express = require("express");
const { AuthController } = require("../../controllers");
const { AuthMiddleware } = require("../../middlewares");

const router = express.Router();



router.post(
    "/signin",
    AuthMiddleware.validateSignInRequest,
    AuthController.SignInRequest
);

router.post(
    "/verify-code",
    AuthMiddleware.validateSignInVerify,
    AuthController.SignInVerify
);

router.patch("/reset-password", AuthMiddleware.validateForgotPassword, AuthController.resetPassword)
// router.patch("/change-password", AuthMiddleware.validateForgotPassword, AuthController.resetPassword)
router.post("/signout", AuthMiddleware.checkAuth, AuthController.SignOut);
router.post(
    "/google-login",
    AuthMiddleware.GoogleMfaSignIn,
    AuthController.GoogleMfaSignIn
);


module.exports = router;
