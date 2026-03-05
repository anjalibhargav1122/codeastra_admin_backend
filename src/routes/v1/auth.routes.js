const express = require("express");
const { AdminController } = require("../../controllers");
const { AdminMiddleware } = require("../../middlewares");

const router = express.Router();

router.post(
  "/signin",
  AdminMiddleware.validateSignInRequest,
  AdminController.signInRequest,
);

router.post(
  "/signin/verify",
  AdminMiddleware.validateSignInVerification,
  AdminController.signInVerify,
);

router.post(
  "/reset-password",
  AdminMiddleware.validateResetPassword,
  AdminController.resetPassword,
);

router.post(
  "/password/verify",
  AdminMiddleware.validateResetPasswordVerification,
  AdminController.resetPasswordVerification,
);

router.patch(
  "/change-password",
  AdminMiddleware.checkAuth,
  AdminMiddleware.validateChangePassword,
  AdminController.changePassword,
);

router.post("/signout", AdminMiddleware.checkAuth, AdminController.signOut);

router.post(
  "/google-login",
  AdminMiddleware.googleMfaSignIn,
  AdminController.googleMfaSignIn,
);


router.get("/profile", AdminMiddleware.checkAuth, AdminMiddleware.validateProfileView, AdminController.ProfileView)

module.exports = router;
