const { StatusCodes } = require("http-status-codes");
const AppError = require("../utils/errors/app-error");
const serverConfig = require("../config/server-config");
const UserRepository = require("../repositories/user.repository");

const userRepository = new UserRepository();



async function getUsersByFilter(data) {
  try {
    const admin = await userRepository.getAdminByEmail(data.email);

    const isMatch = await bcrypt.compare(data.oldPassword, admin.password);

    if (!isMatch) {
      throw new AppError(
        ["Old password you entered is incorrect"],
        StatusCodes.UNAUTHORIZED,
      );
    }

    const hashedPassword = await bcrypt.hash(
      data.newPassword,
      Number(serverConfig.Bcrypt.SALT_ROUNDS),
    );

    const updtate = await userRepository.update(admin.id, {
      password: hashedPassword,
    });

    return {};
  } catch (error) {
    console.log("error in the service: ", error);
    if (
      error.name == "SequelizeValidationError" ||
      error.name == "SequelizeUniqueConstraintError"
    ) {
      let explanation = [];
      error.errors.forEach((err) => {
        explanation.push(err.message);
      });
      throw new AppError(explanation, StatusCodes.BAD_REQUEST);
    }
    if (error.explanation && error.statusCode) {
      throw new AppError(error.explanation, error.statusCode);
    } else {
      throw new AppError(
        ["Something went wrong while fetching profile request"],
        StatusCodes.INTERNAL_SERVER_ERROR,
      );
    }
  }
}



module.exports = {

  getUsersByFilter,
 
};
