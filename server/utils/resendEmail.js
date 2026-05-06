const { isResendConfigured } = require('./integrationConfig');

function getResendErrorMessage(detail) {
  let message = detail;

  try {
    message = JSON.parse(detail).message || detail;
  } catch {
    // Resend may return plain text for some gateway errors.
  }

  const testModeMatch = message.match(/own email address \(([^)]+)\)/i);
  if (testModeMatch) {
    return `Resend is in test mode. Send OTP to ${testModeMatch[1]}, or verify a domain in Resend to send OTP to other emails.`;
  }

  return message || 'Failed to send OTP with Resend';
}

async function sendResendOtpEmail({ email, otp }) {
  if (!isResendConfigured()) {
    const error = new Error('Resend is not configured yet. Add RESEND_API_KEY and RESEND_FROM_EMAIL to server/.env.');
    error.status = 503;
    throw error;
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM_EMAIL,
      to: [email],
      subject: 'Your Face Recognition App OTP',
      html: `<h2>Your OTP is: ${otp}</h2><p>Valid for 5 minutes.</p>`,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    const error = new Error(getResendErrorMessage(detail));
    error.status = 502;
    throw error;
  }
}

module.exports = { getResendErrorMessage, sendResendOtpEmail };
