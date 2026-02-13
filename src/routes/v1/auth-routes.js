const express = require("express");
const { AuthController } = require("../../controllers");
const { AuthMiddleware } = require("../../middlewares");

const router = express.Router();

router.post(
  "/signin",
  AuthMiddleware.validateSignInRequest,
  AuthController.signInRequest,
);

router.post(
  "/verify-code",
  AuthMiddleware.validateSignInVerify,
  AuthController.signInVerify,
);

router.patch(
  "/reset-password",
  AuthMiddleware.validateResetPassword,
  AuthController.resetPassword,
);

router.patch(
  "/change-password",
  AuthMiddleware.checkAuth,
  AuthMiddleware.validateForgotPassword,
  AuthController.changePassword,
);

router.post("/signout", AuthMiddleware.checkAuth, AuthController.signOut);

router.post(
  "/google-login",
  AuthMiddleware.GoogleMfaSignIn,
  AuthController.googleMfaSignIn,
);

module.exports = router;
