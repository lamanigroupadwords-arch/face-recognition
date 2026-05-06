const { isBrevoConfigured, isResendConfigured } = require('./integrationConfig');
const { sendBrevoOtpEmail } = require('./brevoEmail');
const { sendResendOtpEmail } = require('./resendEmail');

async function sendOtpEmail({ email, otp }) {
  if (isBrevoConfigured()) {
    return sendBrevoOtpEmail({ email, otp });
  }

  if (isResendConfigured()) {
    return sendResendOtpEmail({ email, otp });
  }

  const error = new Error('Email OTP is not configured yet. Add Brevo or Resend values to server/.env.');
  error.status = 503;
  throw error;
}

module.exports = { sendOtpEmail };
