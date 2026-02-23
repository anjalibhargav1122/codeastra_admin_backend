const { StatusCodes } = require("http-status-codes");
const { ErrorResponse } = require("../utils/common");
const AppError = require("../utils/errors/app-error");




function ValidateGetUserByFilter(req, res, next) {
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
 
  ValidateGetUserByFilter,
};
