
const { StatusCodes } = require("http-status-codes");
const AppError = require("../utils/errors/app-error");
const ProjectRepository = require("../repositories/project.repository");

const projectRepository = new ProjectRepository();

async function getProjectCountByUserId(userId) {

    try {

        const projectCount = await projectRepository.getProjectCountByUserId(userId);

        return projectCount;

    }

    catch (error) {

        console.log(error);

        if (error.explanation && error.statusCode) {

            throw new AppError(error.explanation, error.statusCode);

        }

        throw new AppError(

            ["Unable to fetch project count"],

            StatusCodes.INTERNAL_SERVER_ERROR

        );

    }

}

async function getProjectsByUser(data) {

  try {

    const projects = await projectRepository.getProjectsByUser(data);

    return projects;

  }

  catch (error) {

    console.log(error);

    if (error.explanation && error.statusCode) {

      throw new AppError(error.explanation, error.statusCode);

    }

    throw new AppError(
      ["Unable to fetch projects"],
      StatusCodes.INTERNAL_SERVER_ERROR
    );

  }

}


async function getProjectById(data) {

  try {

    const users = await projectRepository.getProjectById(data);

    return users;

  }

  catch (error) {

    console.log(error);

    if (error.explanation && error.statusCode) {

      throw new AppError(error.explanation, error.statusCode);

    }

    throw new AppError(

      ["Unable to fetch project"],

      StatusCodes.INTERNAL_SERVER_ERROR

    );

  }

}


module.exports = {
    getProjectCountByUserId,
    getProjectsByUser,
    getProjectById
};