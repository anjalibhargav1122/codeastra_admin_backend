const { StatusCodes } = require("http-status-codes");
const { UserService } = require("../services");
const { SuccessResponse, ErrorResponse } = require("../utils/common");

async function getUsersByFilter(req, res) {

  try {

    const response = await UserService.getUsersByFilter(req.query);

    SuccessResponse.message = "Successfully fetched users";
    SuccessResponse.data = response;

    return res
      .status(StatusCodes.OK)
      .json(SuccessResponse);

  }

  catch (error) {

    ErrorResponse.message = "Failed to fetch users";
    ErrorResponse.error = error;

    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);

  }

}

module.exports = {
  getUsersByFilter,
};

// status, plan
