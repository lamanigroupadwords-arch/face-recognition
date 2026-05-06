const { isBrevoConfigured } = require('./integrationConfig');

function getBrevoErrorMessage(detail) {
  let message = detail;

  try {
    message = JSON.parse(detail).message || detail;
  } catch {
    // Brevo may return plain text for some gateway errors.
  }

  return message || 'Failed to send OTP with Brevo';
}

async function sendBrevoOtpEmail({ email, otp }) {
  if (!isBrevoConfigured()) {
    const error = new Error('Brevo is not configured yet. Add BREVO_API_KEY and BREVO_FROM_EMAIL to server/.env.');
    error.status = 503;
    throw error;
  }

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': process.env.BREVO_API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      sender: {
        email: process.env.BREVO_FROM_EMAIL,
        name: process.env.BREVO_FROM_NAME || 'Face Recognition App',
      },
      to: [{ email }],
      subject: 'Your Face Recognition App OTP',
      htmlContent: `<h2>Your OTP is: ${otp}</h2><p>Valid for 5 minutes.</p>`,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    const error = new Error(getBrevoErrorMessage(detail));
    error.status = 502;
    throw error;
  }
}

module.exports = { getBrevoErrorMessage, sendBrevoOtpEmail };
