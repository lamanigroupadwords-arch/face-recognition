const assert = require('node:assert/strict');
const {
  getEmailProviderStatus,
  getStorageProviderStatus,
  isBrevoConfigured,
  isResendConfigured,
  isSupabaseConfigured,
} = require('./utils/integrationConfig');

assert.equal(
  isSupabaseConfigured({
    SUPABASE_URL: 'https://example.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'service-role-key',
  }),
  true
);

assert.equal(isSupabaseConfigured({ SUPABASE_URL: 'https://example.supabase.co' }), false);

assert.equal(
  isResendConfigured({
    RESEND_API_KEY: 're_123',
    RESEND_FROM_EMAIL: 'Face App <noreply@example.com>',
  }),
  true
);

assert.equal(isResendConfigured({ RESEND_API_KEY: 're_123' }), false);

assert.equal(
  isBrevoConfigured({
    BREVO_API_KEY: 'xkeysib-123',
    BREVO_FROM_EMAIL: 'otp@example.com',
  }),
  true
);

assert.equal(isBrevoConfigured({ BREVO_API_KEY: 'xkeysib-123' }), false);

assert.deepEqual(
  getStorageProviderStatus({
    SUPABASE_URL: 'https://example.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'service-role-key',
  }),
  { provider: 'supabase', configured: true }
);

assert.deepEqual(getStorageProviderStatus({}), { provider: 'memory', configured: false });

assert.deepEqual(
  getEmailProviderStatus({
    BREVO_API_KEY: 'xkeysib-123',
    BREVO_FROM_EMAIL: 'otp@example.com',
    RESEND_API_KEY: 're_123',
    RESEND_FROM_EMAIL: 'Face App <noreply@example.com>',
  }),
  { provider: 'brevo', configured: true }
);

assert.deepEqual(
  getEmailProviderStatus({
    RESEND_API_KEY: 're_123',
    RESEND_FROM_EMAIL: 'Face App <noreply@example.com>',
  }),
  { provider: 'resend', configured: true }
);

assert.deepEqual(getEmailProviderStatus({}), { provider: 'not_configured', configured: false });
