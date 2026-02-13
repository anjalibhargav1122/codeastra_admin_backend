const { StatusCodes } = require("http-status-codes");
const { AuthService } = require("../services");
const { SuccessResponse, ErrorResponse } = require("../utils/common");




async function signInRequest(req, res) {
    try {
        const response = await AuthService.SignInRequest({
            email: req.body.email,
            password: req.body.password,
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

async function signInVerify(req, res) {
    try {
        const response = await AuthService.SignInVerify({
            email: req.body.email,
            order_id: req.body.order_id,
            verification_code: req.body.verification_code,
        });
        SuccessResponse.message = "Successfully completed the request";
        SuccessResponse.data = response;
        return res.status(StatusCodes.OK).json(SuccessResponse);
    } catch (error) {
        ErrorResponse.message = "Something went wrong while verifying signin";
        ErrorResponse.error = error;
        return res.status(error.statusCode).json(ErrorResponse);
    }
}



async function resetPassword(req, res) {
    try {

        const response = await AuthService.resetPassword({ password: req.body.newPassword, email: req.body.email });

        SuccessResponse.message = "Successfully completed the request";
        SuccessResponse.data = response;
        return res.status(StatusCodes.OK).json(SuccessResponse);
    } catch (error) {
        ErrorResponse.message = "Something went wrong while updating password";
        ErrorResponse.error = error;
        return res.status(error.statusCode).json(ErrorResponse);
    }
}
async function changePassword(req, res) {
    try {

        const response = await AuthService.changePassword({ oldPassword: req.body.oldPassword, newPassword: req.body.newPassword, email: req.user.email });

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
        await AuthService.SignOut(req.user.email)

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
        const response = await AuthService.GoogleMfaSignIn({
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

module.exports = {
    signInRequest,
    signInVerify,
    resetPassword,
    signOut,
    googleMfaSignIn,
    changePassword
};
