const { StatusCodes } = require("http-status-codes");
const { UserService } = require("../services");
const { SuccessResponse, ErrorResponse } = require("../utils/common");



async function getUsersByFilter(req, res) {
  try {
    const response = await UserService.getUsersByFilter({
      oldPassword: req.body.oldPassword,
      newPassword: req.body.newPassword,
      email: req.user.email,
    });

    SuccessResponse.message = "Successfully completed the request";
    SuccessResponse.data = response;
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.message = "Something went wrong while updating password";
    ErrorResponse.error = error;
    return res.status(error.statusCode).json(ErrorResponse);
  }
}



module.exports = {

  getUsersByFilter,
};
