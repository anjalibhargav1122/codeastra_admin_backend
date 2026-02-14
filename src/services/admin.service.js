const { StatusCodes } = require("http-status-codes");
const { AdminRepository } = require("../repositories");
const AppError = require("../utils/errors/app-error");
const { Auth } = require("../utils/common");
const bcrypt = require("bcrypt");
const { RedisConfig, FirebaseConfig, Mailer } = require("../config");
const serverConfig = require("../config/server-config");

const adminRepository = new AdminRepository();

async function signInRequest(data) {
  try {
    const admin = await adminRepository.getAdminByEmail(data.email);

    if (!admin) {
      throw new AppError("Invalid Credentials", StatusCodes.BAD_REQUEST);
    }

    const passwordMatch = await Auth.checkPassword(
      data.password,
      admin.password,
    );

    if (!passwordMatch) {
      throw new AppError("Invalid Credentials", StatusCodes.BAD_REQUEST);
    }
    const email = admin.email;
    const cooldownKey = `otp-cooldown:${email}`;

    // Check for existing cooldown
    const cooldownExists = await RedisConfig.get(cooldownKey);

    if (cooldownExists) {
      throw new AppError(
        "Please wait 2 minutes before requesting a new OTP.",
        StatusCodes.TOO_MANY_REQUESTS,
      );
    }

    const otp = await Auth.generateOTP();
    const uuid = await Auth.generateUUID();
    const type = admin.type;

    // Save in Redis (2 min expiry)
    // need to correct this key is incorrect
    await RedisConfig.set(
      `${uuid}-signin`,
      JSON.stringify({ uuid, otp, email, type }),
      "EX",
      120,
    );

    try {
      // Email content
      const html = `<html>
        <body>
        <div style="font-family: Arial, sans-serif; line-height: 1.6;">
              <h2 style="color: #333;">Codeastra OTP Verification</h2>
              <p>Dear User,</p>
              <p>Your One-Time Password (OTP) for verification is:</p>
              <p style="font-size: 24px; font-weight: bold; color: #2c3e50;">${otp}</p>
              <p>Please enter this OTP to proceed with your verification.</p>
              <p>Thank you!</p>
          </div>
        </body>
      </html>`;

      // Send email
      await Mailer.sendEmail({
        to: admin.email,
        subject: "OTP Verification",
        content: html,
      });

      // Set cooldown for 2 minutes
      await RedisConfig.set(cooldownKey, "true", "EX", 120);
    } catch (error) {
      throw new AppError(
        "Something went wrong while sending otp",
        StatusCodes.INTERNAL_SERVER_ERROR,
      );
    }

    return {
      uuid,
      sessionEndTime: new Date(Date.now() + 2 * 60 * 1000).toISOString(),
    };
  } catch (error) {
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
        "Something went wrong during sign-in request",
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
    await adminRepository.updateAdminToken(params.email, jwt);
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
    const Admin = await adminRepository.getAdminByEmail(data.email);
    const hashPassword = await bcrypt.hash(
      data.password,
      +serverConfig.Bcrypt.SALT_ROUNDS,
    );

    data.password = hashPassword;
    return await adminRepository.update(Admin.id, {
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
    const Admin = await adminRepository.getAdminByEmail(data.email);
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
    return await adminRepository.update(Admin.id, {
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
    const response = await adminRepository.updateAdminToken(email, null);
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
    const user = await adminRepository.getAdminByEmail(response.email);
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
    const user = await adminRepository.getByEmailForSignIn(params.email);
    if (!user) {
      throw new AppError(
        ["Email is not associated with any account"],
        StatusCodes.NOT_FOUND,
      );
    }

    await FirebaseConfig.auth().verifyIdToken(params.token);
    const jwt = await Auth.createToken(params.email);
    await adminRepository.updateAdminToken(params.email, jwt);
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
