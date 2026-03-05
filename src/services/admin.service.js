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

    // Save in Redis (2 min expiry)
    await RedisConfig.set(
      `${uuid}-signin`,
      JSON.stringify({ uuid, otp, email, type }),
      "EX",
      120,
    );

    return {
      uuid,
      sessionEndTime: new Date(Date.now() + 2 * 60 * 1000).toISOString(),
    };
  } catch (error) {
     console.log(error, "service");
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

async function signInVerify(data) {
  try {
    const redis = await RedisConfig.get(`${data.uuid}-signin`);

    if (!redis) {
      throw new AppError("Invalid or expired otp", StatusCodes.UNAUTHORIZED);
    }

    const redisData = JSON.parse(redis);

    if (redisData.uuid == data.uuid && redisData.otp == data.otp) {
      const jwt = await Auth.createToken(redisData.email, redisData.type);

      const admin = await adminRepository.getAdminByEmail(redisData.email);

      const { type } = admin;

      // const access = await adminRepository.getAccess(redisData.email);

      await adminRepository.updateAdminToken(redisData.email, jwt);

      await RedisConfig.del(`${data.uuid}-signin`);
      // return { jwt, type, access };
      return { jwt, type };
    } else {
      throw new AppError("Invalid or expired otp", StatusCodes.UNAUTHORIZED);
    }
  } catch (error) {
    if (error.explanation && error.statusCode) {
      throw new AppError(error.explanation, error.statusCode);
    } else {
      throw new AppError(
        "Something went wrong while verifying, please try after sometime",
        StatusCodes.INTERNAL_SERVER_ERROR,
      );
    }
  }
}

async function resetPassword(data) {
  try {
    const admin = await adminRepository.getAdminByEmail(data.email);

    if (!admin) {
      throw new AppError(
        "No admin is present with the given credentials",
        StatusCodes.NOT_FOUND,
      );
    }

    const email = admin.email;
    const cooldownKey = `otp-cooldown:${email}`;

    // check for existing cooldown
    const cooldownExists = await RedisConfig.get(cooldownKey);

    if (cooldownExists) {
      throw new AppError(
        "Please wait for 2 minutes before requesting a new OTP.",
        StatusCodes.TOO_MANY_REQUESTS,
      );
    }

    const otp = await Auth.generateOTP();
    const uuid = await Auth.generateUUID();

    try {
      // Email content
      const html = `<html>
        <body>
        <div style="font-family: Arial, sans-serif; line-height: 1.6;">
              <h2 style="color: #333;">Codeastra OTP Verification</h2>
              <p>Dear User,</p>
              <p>Your One-Time Password (OTP) for updating your password is:</p>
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

      // Set cooldown for 2 minutes for new otp
      await RedisConfig.set(cooldownKey, "true", "EX", 120);
    } catch (error) {
      throw new AppError(
        "Something went wrong while sending OTP.",
        StatusCodes.INTERNAL_SERVER_ERROR,
      );
    }

    // Save the OTP in redis for further verification
    await RedisConfig.set(
      `${uuid}-reset-password`,
      JSON.stringify({ uuid, otp, email }),
      "EX",
      120,
    );

    return {
      uuid,
      sessionEndTime: new Date(Date.now() + 2 * 60 * 1000).toISOString(),
    };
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
        ["Something went wrong during reset password"],
        StatusCodes.INTERNAL_SERVER_ERROR,
      );
    }
  }
}

async function resetPasswordVerification(data) {
  try {
    const { newPassword, uuid, otp } = data;

    const redisKey = `${uuid}-reset-password`;
    const redisDataRaw = await RedisConfig.get(redisKey);

    if (!redisDataRaw) {
      throw new AppError("Invalid or expired OTP", StatusCodes.UNAUTHORIZED);
    }

    const redisData = JSON.parse(redisDataRaw);

    // Validate UUID and OTP
    if (redisData.uuid !== uuid || redisData.otp !== otp) {
      throw new AppError("Invalid inputs", StatusCodes.UNAUTHORIZED);
    }

    // Find admin
    const admin = await adminRepository.getAdminByEmail(redisData.email);
    if (!admin) {
      throw new AppError("User not found", StatusCodes.NOT_FOUND);
    }

    // Hash password (IMPORTANT)
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await adminRepository.update(admin.id, {
      password: hashedPassword,
    });

    // Delete Redis OTP after successful reset
    await RedisConfig.del(redisKey);

    return {};
  } catch (error) {
    console.log(error);
    
    if (error.explanation && error.statusCode) {
      throw new AppError(error.explanation, error.statusCode);
    } else {
      throw new AppError(
        "Something went wrong during the reset password verificaton process",
        StatusCodes.INTERNAL_SERVER_ERROR,
      );
    }
  }
}

async function changePassword(data) {
  try {
    const admin = await adminRepository.getAdminByEmail(data.email);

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

    const updtate = await adminRepository.update(admin.id, {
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
    const user = await Auth.verifyToken(token);
    const admin = await adminRepository.getAdminByEmail(user.email);
    if (admin.token !== token) {
      throw new AppError(["Invalid JWT token"], StatusCodes.FORBIDDEN);
    }
    return admin;
  } catch (error) {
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

async function googleMfaSignIn(data) {
  try {
    const user = await adminRepository.getByEmailForSignIn(data.email);

    if (!user) {
      throw new AppError(
        ["Email is not associated with any account"],
        StatusCodes.NOT_FOUND,
      );
    }

    await FirebaseConfig.auth().verifyIdToken(data.token);
    const jwt = await Auth.createToken(data.email);
    await adminRepository.updateAdminToken(data.email, jwt);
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

async function ProfileView(data) {
  try {

    const admin = await adminRepository.getAdminProfileByEmail(data.email);

    return admin;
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
        StatusCodes.INTERNAL_SERVER_ERROR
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
  resetPasswordVerification,
  ProfileView
};
