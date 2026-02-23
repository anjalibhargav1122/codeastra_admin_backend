const { StatusCodes } = require("http-status-codes");
const AppError = require("../utils/errors/app-error");
const CrudRepository = require("./crud.repository");
const { User } = require("../models");

class UserRepository extends CrudRepository {
  constructor() {
    super(User);
  }

  async getUserByEmail(email) {
    const response = await User.findOne({
      where: {
        email,
      },
    });
    if (!response) {
      throw new AppError(
        ["No Response found related to the corresponding details"],
        StatusCodes.BAD_REQUEST,
      );
    }
    if (response.status === false) {
      throw new AppError(
        ["User is not active due to some inactivity"],
        StatusCodes.FORBIDDEN,
      );
    }
    return response;
  }



}

module.exports = UserRepository;
