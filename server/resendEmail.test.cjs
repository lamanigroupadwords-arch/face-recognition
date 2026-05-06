const assert = require('node:assert/strict');
const { getResendErrorMessage } = require('./utils/resendEmail');

assert.equal(
  getResendErrorMessage(
    '{"statusCode":403,"name":"validation_error","message":"You can only send testing emails to your own email address (lamanigroupadwords@gmail.com). To send emails to other recipients, please verify a domain at resend.com/domains, and change the `from` address to an email using this domain."}'
  ),
  'Resend is in test mode. Send OTP to lamanigroupadwords@gmail.com, or verify a domain in Resend to send OTP to other emails.'
);

assert.equal(
  getResendErrorMessage('{"message":"Invalid API key"}'),
  'Invalid API key'
);

assert.equal(
  getResendErrorMessage('plain error'),
  'plain error'
);
