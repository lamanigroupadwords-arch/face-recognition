import assert from 'node:assert/strict';
import {
  buildFaceRegistrationPayload,
  buildEmailFallbackPayload,
  getRegistrationStepIndex,
} from './registrationFlow.js';

const baseDetails = {
  name: 'Aarav Sharma',
  roll_no: '2308021539001',
  email: 'aarav@example.com',
};

assert.equal(getRegistrationStepIndex('details'), 0);
assert.equal(getRegistrationStepIndex('face'), 1);
assert.equal(getRegistrationStepIndex('email'), 2);
assert.equal(getRegistrationStepIndex('complete'), 3);

assert.deepEqual(buildFaceRegistrationPayload(baseDetails, [0.1, 0.2]), {
  name: 'Aarav Sharma',
  roll_no: '2308021539001',
  email: 'aarav@example.com',
  faceDescriptor: [0.1, 0.2],
  registrationMethod: 'face',
});

assert.deepEqual(buildEmailFallbackPayload(baseDetails), {
  name: 'Aarav Sharma',
  roll_no: '2308021539001',
  email: 'aarav@example.com',
  registrationMethod: 'email',
});

