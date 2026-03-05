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


async function getUserById(req, res) {

  try {

    const response = await UserService.getUserById(req.params.userId);

    SuccessResponse.message = "Successfully fetched user";
    SuccessResponse.data = response;

    return res
      .status(StatusCodes.OK)
      .json(SuccessResponse);

  }

  catch (error) {

    ErrorResponse.message = "Failed to fetch user";
    ErrorResponse.error = error;

    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);

  }

}



async function getCurrentMonthUsersCount(req, res) {

  try {

    const { country } = req.query; 

    const count = await UserService.getCurrentMonthUsersCount(country);

    SuccessResponse.message = "Current month users count fetched successfully";
    SuccessResponse.data = count;

    return res.status(StatusCodes.OK).json(SuccessResponse);

  } catch (error) {

    ErrorResponse.message = "Failed to fetch users count";
    ErrorResponse.error = error;

    return res.status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);

  }
}

async function getUsersYearMonthWiseCount(req, res) {

  try {

    const { country } = req.query; 
    const data =
      await UserService.getUsersYearMonthWiseCount(country);

    SuccessResponse.message =
      "Current Year-month wise users count fetched successfully";

    SuccessResponse.data = data;

    return res.status(StatusCodes.OK).json(SuccessResponse);

  }

  catch (error) {

    ErrorResponse.message =
      "Failed to fetch";

    ErrorResponse.error = error;

    return res.status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR).json(ErrorResponse);

  }

}

async function exportUsersExcel(req, res) {

  try {

    const excelBuffer = await UserService.exportUsersExcel(req.body);

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    res.setHeader(
      "Content-Disposition",
      "attachment; filename=users.xlsx"
    );

    return res.send(excelBuffer);

  }

  catch (error) {

    ErrorResponse.message = "Failed to export users";
    ErrorResponse.error = error;

    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);

  }

}

module.exports = {
  getUsersByFilter,
  getUserById,
  getCurrentMonthUsersCount,
  getUsersYearMonthWiseCount,
  exportUsersExcel
};

//  plan
