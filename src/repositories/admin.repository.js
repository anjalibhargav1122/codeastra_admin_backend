const { StatusCodes } = require("http-status-codes");
const AppError = require("../utils/errors/app-error");
const CrudRepository = require("./crud.repository");
const { Admin } = require("../models");

class AdminRepository extends CrudRepository {
  constructor() {
    super(Admin);
  }

  async getAdminByEmail(email) {
    const response = await Admin.findOne({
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
        ["Admin is not active due to some inactivity"],
        StatusCodes.FORBIDDEN,
      );
    }
    return response;
  }

  async updateAdminToken(email, token) {
    const updatedAdmin = await Admin.update(
      { token: token },
      { where: { email } },
    );
    if (!updatedAdmin) {
      throw new AppError(
        ["No Admin found related to the corresponding details"],
        StatusCodes.NOT_FOUND,
      );
    }
    return updatedAdmin;
  }

  async getByEmailForSignIn(email) {
    const response = await Admin.findOne({
      where: {
        email,
      },
    });

    return response;
  }


   async getAdminProfileByEmail(email) {
    const response = await Admin.findOne({
      where: {
        email,
      },
      attributes: {
        exclude: ["password", "token"]
      }
    });
    if (!response) {
      throw new AppError(
        ["No Response found related to the corresponding details"],
        StatusCodes.BAD_REQUEST
      );
    }
 
    return response;
  }
}

module.exports = AdminRepository;
