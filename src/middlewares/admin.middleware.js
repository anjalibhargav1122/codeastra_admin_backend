const { StatusCodes } = require("http-status-codes");
const { ErrorResponse } = require("../utils/common");
const AppError = require("../utils/errors/app-error");
const { AuthService } = require("../services");

function validateSignInRequest(req, res, next) {
  if (!req.body || req.body == null || Object.keys(req.body).length === 0) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      ["Request body not found in the incoming request"],
      StatusCodes.BAD_REQUEST,
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }
  if (!req.body.email) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      ["Email not found in the incoming request"],
      StatusCodes.BAD_REQUEST,
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(req.body.email)) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      ["Invalid email please provide valid email"],
      StatusCodes.BAD_REQUEST,
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }
  if (!req.body.password) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      ["Password not found in the incoming request"],
      StatusCodes.BAD_REQUEST,
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }
  next();
}

function validateSignInVerify(req, res, next) {
  if (!req.body || req.body == null || Object.keys(req.body).length === 0) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      ["Request body not found in the incoming request"],
      StatusCodes.BAD_REQUEST,
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }
  if (!req.body.email) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      ["Email not found in the incoming request"],
      StatusCodes.BAD_REQUEST,
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(req.body.email)) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      ["Invalid email please provide valid email"],
      StatusCodes.BAD_REQUEST,
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }
  if (!req.body.order_id) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      ["Order ID not found in the incoming request"],
      StatusCodes.BAD_REQUEST,
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }
  if (!req.body.verification_code) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      ["Verification code not found in the incoming request"],
      StatusCodes.BAD_REQUEST,
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }
  if (req.body.verification_code.length != 6) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      ["Invalid verification code"],
      StatusCodes.BAD_REQUEST,
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }
  next();
}

function validateResetPassword(req, res, next) {
  if (!req.body || req.body == null || Object.keys(req.body).length === 0) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      ["Request body not found in the incoming request"],
      StatusCodes.BAD_REQUEST,
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }
  if (!req.body.email) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      ["Email not found in the incoming request"],
      StatusCodes.BAD_REQUEST,
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }

  if (!req.body.newPassword) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      ["New Password not found in the incoming request"],
      StatusCodes.BAD_REQUEST,
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(req.body.email)) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      ["Invalid email please provide valid email"],
      StatusCodes.BAD_REQUEST,
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }

  const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,50}$/;

  if (!passwordRegex.test(req.body.newPassword)) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      [
        "Password must be 8-50 characters long, contain at least one uppercase letter, one lowercase letter, one digit, and one special character.",
      ],
      StatusCodes.BAD_REQUEST,
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }

  next();
}

async function checkAuth(req, res, next) {
  try {
    const token = req.headers["authorization"];
    if (!token) {
      throw new AppError(["Missing JWT Token"], StatusCodes.FORBIDDEN);
    }
    const data = token.split(" ")[1];
    const response = await AuthService.isAuthenticated(data);
    if (response) {
      req.user = response;
      next();
    } else {
      throw new AppError(["Invalid JWT Token"], StatusCodes.FORBIDDEN);
    }
  } catch (error) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = error;
    return res.status(ErrorResponse.error.statusCode).json(ErrorResponse);
  }
}

function googleMfaSignIn(req, res, next) {
  if (!req.body || req.body == null || Object.keys(req.body).length === 0) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      ["Request body not found in the incoming request"],
      StatusCodes.BAD_REQUEST,
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }
  if (!req.body.email) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      ["Email not found in the incoming request"],
      StatusCodes.BAD_REQUEST,
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(req.body.email)) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      ["Invalid email please provide valid email"],
      StatusCodes.BAD_REQUEST,
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }
  if (!req.body.token) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      ["Token not found in the incoming request"],
      StatusCodes.BAD_REQUEST,
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }
  next();
}

function validateForgotPassword(req, res, next) {
  if (!req.body || req.body == null || Object.keys(req.body).length === 0) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      ["Request body not found in the incoming request"],
      StatusCodes.BAD_REQUEST,
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }

  if (!req.body.newPassword) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      ["New Password not found in the incoming request"],
      StatusCodes.BAD_REQUEST,
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }

  if (!req.body.oldPassword) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      ["New Password not found in the incoming request"],
      StatusCodes.BAD_REQUEST,
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }

  const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,50}$/;

  if (!passwordRegex.test(req.body.newPassword)) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      [
        "Password must be 8-50 characters long, contain at least one uppercase letter, one lowercase letter, one digit, and one special character.",
      ],
      StatusCodes.BAD_REQUEST,
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }
  if (!passwordRegex.test(req.body.oldPassword)) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      [
        "Password must be 8-50 characters long, contain at least one uppercase letter, one lowercase letter, one digit, and one special character.",
      ],
      StatusCodes.BAD_REQUEST,
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }

  next();
}

module.exports = {
  validateSignInRequest,
  validateSignInVerify,
  validateResetPassword,
  checkAuth,
  googleMfaSignIn,
  validateForgotPassword,
};
