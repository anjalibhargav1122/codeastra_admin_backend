const { StatusCodes } = require("http-status-codes");
const { AdminRepository } = require("../repositories");
const AppError = require("../utils/errors/app-error");
const { Utility, Auth } = require("../utils/common");
const bcrypt = require("bcrypt");
const { EmailConfig, RedisConfig, FirebaseConfig } = require("../config");
const serverConfig = require("../config/server-config");

const AdminRepositories = new AdminRepository();

async function signInRequest(params) {
  try {
    const response = await AdminRepositories.getAdminByEmail(params.email);
    const passwordMatch = await Auth.checkPassword(
      params.password,
      response.password,
    );

    if (!passwordMatch) {
      throw new AppError(["Invalid Credentials"], StatusCodes.BAD_REQUEST);
    }
    const orderId =
      Utility.generateUniqueId(2) +
      Utility.generateUniqueId(4) +
      Utility.generateUniqueId(2);

    const otp = Utility.generateNumericOtp(6);

    const htmlContent = `<html>
        <body>
        <div style="font-family: Arial, sans-serif; line-height: 1.6;">
              <h2 style="color: #333;">OTP Verification</h2>
              <p>Dear Admin,</p>
              <p>Your One-Time Password (OTP) for verification is:</p>
              <p style="font-size: 24px; font-weight: bold; color: #2c3e50;">${otp}</p>
              <p>Please enter this OTP to proceed with your verification.</p>
              <p>Thank you!</p>
          </div>
        </body>
      </html>`;

    EmailConfig.sendEmail({
      to: params.email,
      subject: "OTP for Email Verification",
      htmlContent: htmlContent,
    });

    const setDataToRedis = await RedisConfig.set(
      `signin:request_${params.email}`,
      JSON.stringify({
        orderId,
        otp,
        resend: 0,
        otpExpiresAt: Date.now() + 2 * 60 * 1000,
      }), // 2 minutes
      "EX",
      600, // 10 minutes in seconds
      "NX",
    );

    if (setDataToRedis === null) {
      throw new AppError(
        ["Signin request already exists"],
        StatusCodes.BAD_REQUEST,
      );
    }

    return orderId;
  } catch (error) {
    console.log(error);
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
        ["Something went wrong while signing in"],
        StatusCodes.INTERNAL_SERVER_ERROR,
      );
    }
  }
}

async function signInVerify(params) {
  try {
    const redisSignInData = await RedisConfig.get(
      `signin:request_${params.email}`,
    );

    if (!redisSignInData) {
      throw new AppError(
        [
          "No signin request found for the corresponding email, please initiate a new signin request",
        ],
        StatusCodes.BAD_REQUEST,
      );
    }
    const parsedData = JSON.parse(redisSignInData);
    if (parsedData.orderId != params.order_id) {
      throw new AppError(
        [
          "No signin request found for the corresponding order, please initiate a new signin request",
        ],
        StatusCodes.BAD_REQUEST,
      );
    }

    if (parsedData.otpExpiresAt < Date.now()) {
      throw new AppError(
        ["Verification code has expired, please initiate a new signup request"],
        StatusCodes.BAD_REQUEST,
      );
    }

    if (parsedData.otp != params.verification_code) {
      throw new AppError(
        ["Invalid OTP, please try again"],
        StatusCodes.BAD_REQUEST,
      );
    }

    const jwt = await Auth.createToken(params.email);
    await AdminRepositories.updateAdminToken(params.email, jwt);
    await RedisConfig.del(`signin:request_${params.email}`);
    return jwt;
  } catch (error) {
    console.log(error);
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
        ["Something went wrong while verifying signin request"],
        StatusCodes.INTERNAL_SERVER_ERROR,
      );
    }
  }
}

async function resetPassword(data) {
  try {
    const Admin = await AdminRepositories.getAdminByEmail(data.email);
    const hashPassword = await bcrypt.hash(
      data.password,
      +serverConfig.Bcrypt.SALT_ROUNDS,
    );

    data.password = hashPassword;
    return await AdminRepositories.update(Admin.id, {
      password: data.password,
    });
  } catch (error) {
    console.log(error);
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

async function changePassword(data) {
  try {
    const Admin = await AdminRepositories.getAdminByEmail(data.email);
    const isMatch = await bcrypt.compare(data.oldPassword, Admin.password);
    if (!isMatch) {
      throw new AppError(
        ["Current password incorrect"],
        StatusCodes.UNAUTHORIZED,
      );
    }
    const hashPassword = await bcrypt.hash(
      data.newPassword,
      +serverConfig.Bcrypt.SALT_ROUNDS,
    );

    data.newPassword = hashPassword;
    return await AdminRepositories.update(Admin.id, {
      password: data.newPassword,
    });
  } catch (error) {
    console.log(error);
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

async function signOut(email) {
  try {
    const response = await AdminRepositories.updateAdminToken(email, null);
    return response;
  } catch (error) {
    console.log(error);
    if (
      error.name == "SequelizeValidationError" ||
      error.name == "SequelizeUniqueConstraintError"
    ) {
      let explanation = [];
      error.errors.forEach((err) => {
        explanation.push(err.message);
      });
      throw new AppError(explanation, StatusCodes.BAD_REQUEST);
    } else if (
      error.name == "SequelizeDatabaseError" &&
      error.original &&
      error.original.routine == "enum_in"
    ) {
      throw new AppError(
        ["Invalid value for enum field"],
        StatusCodes.BAD_REQUEST,
      );
    }

    if (error.explanation && error.statusCode) {
      throw new AppError(error.explanation, error.statusCode);
    } else {
      throw new AppError(
        ["Something went wrong while signout"],
        StatusCodes.INTERNAL_SERVER_ERROR,
      );
    }
  }
}

async function isAuthenticated(token) {
  try {
    const response = await Auth.verifyToken(token);
    const user = await AdminRepositories.getAdminByEmail(response.email);
    if (user.token !== token) {
      throw new AppError(["Invalid JWT token"], StatusCodes.FORBIDDEN);
    }
    return user;
  } catch (error) {
    console.log(error);
    if (error instanceof AppError) throw error;
    if (error.name == "JsonWebTokenError") {
      throw new AppError(["Invalid JWT token"], StatusCodes.FORBIDDEN);
    }
    if (error.name == "TokenExpiredError") {
      throw new AppError(["JWT token expired"], StatusCodes.FORBIDDEN);
    }
    if (error.explanation && error.statusCode) {
      throw new AppError(error.explanation, error.statusCode);
    } else {
      throw new AppError(
        ["Something went wrong while proceeding ahead"],
        StatusCodes.INTERNAL_SERVER_ERROR,
      );
    }
  }
}

async function googleMfaSignIn(params) {
  try {
    const user = await AdminRepositories.getByEmailForSignIn(params.email);
    if (!user) {
      throw new AppError(
        ["Email is not associated with any account"],
        StatusCodes.NOT_FOUND,
      );
    }

    await FirebaseConfig.auth().verifyIdToken(params.token);
    const jwt = await Auth.createToken(params.email);
    await AdminRepositories.updateAdminToken(params.email, jwt);
    return jwt;
  } catch (error) {
    console.log(error);
    if (
      error.code === "auth/argument-error" ||
      error.code === "auth/id-token-expired" ||
      error.code === "auth/id-token-revoked"
    ) {
      throw new AppError(
        ["Invalid or expired token"],
        StatusCodes.UNAUTHORIZED,
      );
    }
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
        ["Something went wrong while signing in"],
        StatusCodes.INTERNAL_SERVER_ERROR,
      );
    }
  }
}

module.exports = {
  signInRequest,
  signInVerify,
  resetPassword,
  signOut,
  isAuthenticated,
  googleMfaSignIn,
  changePassword,
};
