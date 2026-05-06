const assert = require('node:assert/strict');
const { normalizeEmployeePayload } = require('./utils/registrationPayload');

assert.deepEqual(
  normalizeEmployeePayload({
    name: 'Aarav Sharma',
    roll_no: '2308021539001',
    email: 'aarav@example.com',
    faceDescriptor: [0.1, 0.2],
    registrationMethod: 'face',
  }),
  {
    name: 'Aarav Sharma',
    roll_no: 2308021539001,
    email: 'aarav@example.com',
    faceDescriptor: [0.1, 0.2],
    registrationMethod: 'face',
  }
);

assert.deepEqual(
  normalizeEmployeePayload({
    name: 'Aarav Sharma',
    roll_no: '2308021539001',
    email: 'aarav@example.com',
    registrationMethod: 'email',
  }),
  {
    name: 'Aarav Sharma',
    roll_no: 2308021539001,
    email: 'aarav@example.com',
    faceDescriptor: [],
    registrationMethod: 'email',
  }
);

assert.throws(
  () => normalizeEmployeePayload({ name: 'Aarav Sharma', roll_no: 'abc', registrationMethod: 'email' }),
  /valid roll number/
);

assert.throws(
  () => normalizeEmployeePayload({ name: 'Aarav Sharma', roll_no: '123', registrationMethod: 'face' }),
  /face descriptor/
);

