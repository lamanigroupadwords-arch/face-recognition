const assert = require('node:assert/strict');
const { getBrevoErrorMessage } = require('./utils/brevoEmail');

assert.equal(
  getBrevoErrorMessage('{"message":"Key not found","code":"unauthorized"}'),
  'Key not found'
);

assert.equal(
  getBrevoErrorMessage('plain error'),
  'plain error'
);
