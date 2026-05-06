const memoryStore = require('./memoryStore');
const supabaseStore = require('./supabaseStore');
const { isSupabaseConfigured } = require('./integrationConfig');

function getStore() {
  return isSupabaseConfigured() ? supabaseStore : memoryStore;
}

function isUsingSupabase() {
  return isSupabaseConfigured();
}

module.exports = { getStore, isUsingSupabase };
