const { StatusCodes } = require("http-status-codes");
const { ErrorResponse } = require("../utils/common");
const AppError = require("../utils/errors/app-error");
const { enums } = require("../utils/enums");

function ValidateGetUsersByFilter(req, res, next) {

  const { name, email, fromDate, toDate, status } = req.query;

  const isValidDateFormat = (date) => {

    const regex =
      /^(0[1-9]|[12][0-9]|3[01])-(0[1-9]|1[0-2])-(\d{4})$/;

    if (!regex.test(date)) return false;

    const [day, month, year] = date.split("-");

    const converted = new Date(year, month - 1, day);

    return converted instanceof Date && !isNaN(converted);

  };

  const convertToDate = (date) => {

    const [day, month, year] = date.split("-");

    const converted = new Date(year, month - 1, day);

    converted.setHours(0, 0, 0, 0);

    return converted;

  };


  const today = new Date();

  today.setHours(0, 0, 0, 0);




  if (name && typeof name !== "string") {

    ErrorResponse.message = "Validation Error";

    ErrorResponse.error = new AppError(
      ["Name must be string"],
      StatusCodes.BAD_REQUEST
    );

    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);

  }

  if (status && status !== "true" && status !== "false") {

    ErrorResponse.message = "Validation Error";

    ErrorResponse.error = new AppError(
      ["Status must be true or false"],
      StatusCodes.BAD_REQUEST
    );

    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);

  }



  if (email) {

    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {

      ErrorResponse.message = "Validation Error";

      ErrorResponse.error = new AppError(
        ["Invalid email format"],
        StatusCodes.BAD_REQUEST
      );

      return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);

    }

  }




  if (fromDate && !toDate) {

    ErrorResponse.message = "Validation Error";

    ErrorResponse.error = new AppError(
      ["toDate is required when fromDate is provided"],
      StatusCodes.BAD_REQUEST
    );

    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);

  }




  if (!fromDate && toDate) {

    ErrorResponse.message = "Validation Error";

    ErrorResponse.error = new AppError(
      ["fromDate is required when toDate is provided"],
      StatusCodes.BAD_REQUEST
    );

    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);

  }



  if (fromDate && toDate) {


    if (!isValidDateFormat(fromDate)) {

      ErrorResponse.message = "Validation Error";

      ErrorResponse.error = new AppError(
        ["fromDate format must be DD-MM-YYYY"],
        StatusCodes.BAD_REQUEST
      );

      return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);

    }



    if (!isValidDateFormat(toDate)) {

      ErrorResponse.message = "Validation Error";

      ErrorResponse.error = new AppError(
        ["toDate format must be DD-MM-YYYY"],
        StatusCodes.BAD_REQUEST
      );

      return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);

    }



    const start = convertToDate(fromDate);
    const end = convertToDate(toDate);





    if (start.getTime() > today.getTime()) {

      ErrorResponse.message = "Validation Error";

      ErrorResponse.error = new AppError(
        ["fromDate cannot be future date"],
        StatusCodes.BAD_REQUEST
      );

      return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);

    }



    if (end.getTime() > today.getTime()) {

      ErrorResponse.message = "Validation Error";

      ErrorResponse.error = new AppError(
        ["toDate cannot be future date"],
        StatusCodes.BAD_REQUEST
      );

      return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);

    }





    if (start.getTime() > end.getTime()) {

      ErrorResponse.message = "Validation Error";

      ErrorResponse.error = new AppError(
        ["fromDate must be earlier than toDate"],
        StatusCodes.BAD_REQUEST
      );

      return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);

    }

  }

  next();

}
function ValidateGetUserById(req, res, next) {

  if (!req.params || req.params == null || Object.keys(req.params).length === 0) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      ["Request params not found in the incoming request"],
      StatusCodes.BAD_REQUEST
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }

  if (!req.params.userId) {
    ErrorResponse.message = "Something went wrong while proceeding ahead";
    ErrorResponse.error = new AppError(
      ["User id not found in the incoming request"],
      StatusCodes.BAD_REQUEST
    );
    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);
  }

  next()

}



function ValidateCountries(req, res, next) {

  const { country } = req.query;


  if (country && !enums.countries.includes(country)) {

    ErrorResponse.message = "Something went wrong while proceeding ahead";

    ErrorResponse.error = new AppError(
      ["The country you have provided is not supported"],
      StatusCodes.BAD_REQUEST
    );

    return res
      .status(StatusCodes.BAD_REQUEST)
      .json(ErrorResponse);
  }

  next();

}

function ValidateExportUsersExcel(req, res, next) {

  if (!req.body || req.body === null || Object.keys(req.body).length === 0) {

    ErrorResponse.message = "Something went wrong while proceeding ahead";

    ErrorResponse.error = new AppError(
      ["Request body not found in the incoming request"],
      StatusCodes.BAD_REQUEST
    );

    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);

  }

  const { userIds } = req.body;

  if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {

    ErrorResponse.message = "Something went wrong while proceeding ahead";

    ErrorResponse.error = new AppError(
      ["User ids not found in the incoming request"],
      StatusCodes.BAD_REQUEST
    );

    return res.status(StatusCodes.BAD_REQUEST).json(ErrorResponse);

  }

  next();

}

module.exports = {
  ValidateGetUsersByFilter,
  ValidateGetUserById,
  ValidateCountries,
  ValidateExportUsersExcel
};
