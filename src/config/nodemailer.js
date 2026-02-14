const nodemailer = require("nodemailer");
require("dotenv").config();

let transporter;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
  return transporter;
}

async function sendEmail({ to, subject, content }) {
  const transporter = getTransporter();

  await transporter.sendMail({
    from: `"Codeastra" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html: content,
  });
}

module.exports = {
  sendEmail,
};
