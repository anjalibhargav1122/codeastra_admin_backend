const { StatusCodes } = require("http-status-codes");
const { AdminService } = require("../services");
const { SuccessResponse, ErrorResponse } = require("../utils/common");

async function signInRequest(req, res) {
  try {
    const response = await AdminService.signInRequest({
      email: req.body.email,
      password: req.body.password,
    });
    SuccessResponse.message = "Successfully completed the request";
    SuccessResponse.data = response;
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    console.log(error, "controller");
    
    ErrorResponse.error = error;
    return res.status(error.statusCode).json(ErrorResponse);
  }
}

async function signInVerify(req, res) {
  try {
    const response = await AdminService.signInVerify({
      uuid: req.body.uuid,
      otp: req.body.otp,
    });
    SuccessResponse.message = "Verify Successfully";
    SuccessResponse.data = response;
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res.status(error.statusCode).json(ErrorResponse);
  }
}

async function resetPassword(req, res) {
  try {
    const response = await AdminService.resetPassword({
      email: req.body.email,
    });

    SuccessResponse.message = "Successfully completed the request";
    SuccessResponse.data = response;
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.message = "Something went wrong while reset password";
    ErrorResponse.error = error;
    return res.status(error.statusCode).json(ErrorResponse);
  }
}

async function resetPasswordVerification(req, res) {
  try {
    const response = await AdminService.resetPasswordVerification({
      newPassword: req.body.newPassword,
      uuid: req.body.uuid,
      otp: req.body.otp,
    });

    SuccessResponse.message = "Successfully completed the request";
    SuccessResponse.data = response;
    return res.json(SuccessResponse)
  } catch (error) {
    console.log(error);
    
    ErrorResponse.message = "Something went wrong while otp verification";
    ErrorResponse.error = error;
    return res.status(error.statusCode).json(ErrorResponse);
  }
}

async function changePassword(req, res) {
  try {
    const response = await AdminService.changePassword({
      oldPassword: req.body.oldPassword,
      newPassword: req.body.newPassword,
      email: req.user.email,
    });

    SuccessResponse.message = "Successfully completed the request";
    SuccessResponse.data = response;
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.message = "Something went wrong while updating password";
    ErrorResponse.error = error;
    return res.status(error.statusCode).json(ErrorResponse);
  }
}

async function signOut(req, res) {
  try {
    await AdminService.signOut(req.user.email);

    SuccessResponse.message = "Admin signed out successfully";
    SuccessResponse.data = {};
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.message = "Something went wrong during sign out";
    ErrorResponse.error = error;
    return res.status(error.statusCode || 500).json(ErrorResponse);
  }
}

async function googleMfaSignIn(req, res) {
  try {
    const response = await AdminService.googleMfaSignIn({
      email: req.body.email.trim(),
      token: req.body.token,
    });
    SuccessResponse.message = "Successfully completed the request";
    SuccessResponse.data = response;
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.message = "Something went wrong while signing in";
    ErrorResponse.error = error;
    return res.status(error.statusCode).json(ErrorResponse);
  }
}



async function ProfileView(req, res) {
  try {
    const response = await AdminService.ProfileView({
      email: req.user.email,
    });
    SuccessResponse.message = "Successfully fetch profile";
    SuccessResponse.data = response;
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.message = "Something went wrong while fetching profile";
    ErrorResponse.error = error;
    return res.status(error.statusCode).json(ErrorResponse);
  }
}


module.exports = {
  signInRequest,
  signInVerify,
  resetPassword,
  signOut,
  googleMfaSignIn,
  changePassword,
  resetPasswordVerification,
  ProfileView
};
