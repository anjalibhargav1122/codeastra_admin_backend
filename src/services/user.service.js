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


async function getCurrentMonthUsersCount(country) {

  try {

    const count = await userRepository.countUsersCurrentMonth(country);

    return count;

  } catch (error) {

    throw error;

  }

}

async function getUsersYearMonthWiseCount(country) {

  try {

    const data =
      await userRepository.countUsersYearMonthWise(country);

    const months = [
      "Jan","Feb","Mar","Apr","May","Jun",
      "Jul","Aug","Sep","Oct","Nov","Dec"
    ];

    const formatted = data.map(item => ({

      month: months[item.month - 1],

      count: item.count

    }));

    return formatted;

  }

  catch (error) {

    throw error;

  }

}


async function exportUsersExcel(data) {

  try {

    const users = await userRepository.exportUsersExcel(data.userIds);

    return users;

  }

  catch (error) {

    console.log(error);

    if (error.explanation && error.statusCode) {
      throw new AppError(error.explanation, error.statusCode);
    }

    throw new AppError(
      ["Unable to export users"],
      StatusCodes.INTERNAL_SERVER_ERROR
    );

  }

}

module.exports = {
  getUsersByFilter,
  getUserById,
  getCurrentMonthUsersCount,
  getUsersYearMonthWiseCount,
  exportUsersExcel
};