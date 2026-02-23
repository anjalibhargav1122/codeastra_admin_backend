const { StatusCodes } = require("http-status-codes");
const AppError = require("../utils/errors/app-error");
const UserRepository = require("../repositories/user.repository");

const userRepository = new UserRepository();

async function getUsersByFilter(data) {

  try {

    const users = await userRepository.getUsersByFilter(data);

    return users;

  }

  catch (error) {

    console.log(error);

    if (error.explanation && error.statusCode) {

      throw new AppError(error.explanation, error.statusCode);

    }

    throw new AppError(

      ["Unable to fetch users"],

      StatusCodes.INTERNAL_SERVER_ERROR

    );

  }

}


async function getUserById(data) {

  try {

    const users = await userRepository.get(data);

    return users;

  }

  catch (error) {

    console.log(error);

    if (error.explanation && error.statusCode) {

      throw new AppError(error.explanation, error.statusCode);

    }

    throw new AppError(

      ["Unable to fetch user"],

      StatusCodes.INTERNAL_SERVER_ERROR

    );

  }

}

module.exports = {
  getUsersByFilter,
  getUserById
};