const { EmailClient } = require("@azure/communication-email");
const serverConfig = require("./server-config");
const { StatusCodes } = require("http-status-codes");
const AppError = require("../utils/errors/app-error");

const connectionString = `endpoint=${serverConfig.Email.CONNECTION_STRING}`;
const client = new EmailClient(connectionString);

async function sendEmail(params) {
    const emailMessage = {
        senderAddress: serverConfig.Email.FROM,
        content:{
            subject: params.subject,
            html: params.htmlContent
        },
        recipients: {
            to: [{address: params.to}]
        },
        attachments:[]
    }

    try{
        const poller = await client.beginSend(emailMessage);
        const result = await poller.pollUntilDone();
    }catch(error){
        console.log("Error sending email", error);
        throw new AppError(["Something went wrong, while sending email"],StatusCodes.INTERNAL_SERVER_ERROR)
    }
}

module.exports = {
    sendEmail
}