function hasValue(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isSupabaseConfigured(env = process.env) {
  return hasValue(env.SUPABASE_URL) && hasValue(env.SUPABASE_SERVICE_ROLE_KEY);
}

function isResendConfigured(env = process.env) {
  return hasValue(env.RESEND_API_KEY) && hasValue(env.RESEND_FROM_EMAIL);
}

function isBrevoConfigured(env = process.env) {
  return hasValue(env.BREVO_API_KEY) && hasValue(env.BREVO_FROM_EMAIL);
}

function getStorageProviderStatus(env = process.env) {
  if (isSupabaseConfigured(env)) {
    return { provider: 'supabase', configured: true };
  }

  return { provider: 'memory', configured: false };
}

function getEmailProviderStatus(env = process.env) {
  if (isBrevoConfigured(env)) {
    return { provider: 'brevo', configured: true };
  }

  if (isResendConfigured(env)) {
    return { provider: 'resend', configured: true };
  }

  return { provider: 'not_configured', configured: false };
}

module.exports = {
  getEmailProviderStatus,
  getStorageProviderStatus,
  isBrevoConfigured,
  isResendConfigured,
  isSupabaseConfigured,
};
