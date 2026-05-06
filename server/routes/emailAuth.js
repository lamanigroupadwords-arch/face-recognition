const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { getStore } = require('../utils/storageProvider');
const { getEmailProviderStatus } = require('../utils/integrationConfig');
const { sendOtpEmail } = require('../utils/otpEmailProvider');

// Send OTP
router.post('/send-otp', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email required' });
    }

    if (!getEmailProviderStatus().configured) {
      return res.status(503).json({
        error: 'Email OTP is not configured yet. Add Brevo or Resend values to server/.env.'
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Hash OTP (security)
    const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');

    const otpRecord = {
      email,
      otp: hashedOtp,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000)
    };

    await getStore().addOtp(otpRecord);
    await sendOtpEmail({ email, otp });

    res.json({ message: 'OTP sent successfully' });

  } catch (err) {
    console.error(err);
    res.status(err.status || 500).json({ error: err.message || 'Failed to send OTP' });
  }
});

// Verify OTP
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;

    const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');

    const record = await getStore().findOtp(email, hashedOtp);

    if (!record) {
      return res.status(400).json({ error: 'Invalid OTP' });
    }

    if (record.expiresAt < new Date()) {
      await getStore().deleteOtps(email);
      return res.status(400).json({ error: 'OTP expired' });
    }

    await getStore().deleteOtps(email);

    res.json({ message: 'Email verified successfully' });

  } catch (err) {
    res.status(500).json({ error: 'Verification failed' });
  }
});

module.exports = router;
