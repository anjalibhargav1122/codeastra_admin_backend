const { StatusCodes } = require("http-status-codes");
const { SuccessResponse, ErrorResponse } = require("../utils/common");
const { ProjectService } = require("../services");




async function getProjectCountByUserId(req, res) {

  try {

    const response = await ProjectService.getProjectCountByUserId(req.params.userId);

    SuccessResponse.message = "Successfully fetched project count";
    SuccessResponse.data = response;

    return res
      .status(StatusCodes.OK)
      .json(SuccessResponse);

  }

  catch (error) {

    ErrorResponse.message = "Failed to fetch project count";
    ErrorResponse.error = error;

    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);

  }

}

async function getProjectsByUser(req, res) {

  try {

    const response = await ProjectService.getProjectsByUser(req.query);

    SuccessResponse.message = "Successfully fetched projects";
    SuccessResponse.data = response;

    return res
      .status(StatusCodes.OK)
      .json(SuccessResponse);

  }

  catch (error) {

    ErrorResponse.message = "Failed to fetch projects";
    ErrorResponse.error = error;

    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);

  }

}


async function getProjectById(req, res) {

  try {

    const response = await ProjectService.getProjectById(req.params.projectId);

    SuccessResponse.message = "Successfully fetched project";
    SuccessResponse.data = response;

    return res
      .status(StatusCodes.OK)
      .json(SuccessResponse);

  }

  catch (error) {

    ErrorResponse.message = "Failed to fetch project";
    ErrorResponse.error = error;

    return res
      .status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR)
      .json(ErrorResponse);

  }

}


module.exports = {

  getProjectCountByUserId,
  getProjectsByUser,
  getProjectById
};


