const { StatusCodes } = require("http-status-codes");
const { Admin } = require("../models");
const AppError = require("../utils/errors/app-error");
const CrudRepository = require("./crud.repository");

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
        StatusCodes.BAD_REQUEST
      );
    }
    if (response.status === false) {
      throw new AppError(
        ["Admin is not active due to some inactivity"],
        StatusCodes.FORBIDDEN
      );
    }
    return response;
  }





  async updateAdminToken(email, token) {
    const Admin = await Admin.update({ jwt_token: token }, { where: { email } });
    if (!Admin) {
      throw new AppError(
        ["No Admin found related to the corresponding details"],
        StatusCodes.NOT_FOUND
      );
    }
    return Admin;
  }
}

module.exports = AdminRepository;
