export const registrationSteps = ['details', 'face', 'email', 'complete'];

export function getRegistrationStepIndex(step) {
  const index = registrationSteps.indexOf(step);
  return index === -1 ? 0 : index;
}

function normalizeDetails(details) {
  return {
    name: details.name.trim(),
    roll_no: details.roll_no.trim(),
    email: details.email.trim(),
  };
}

export function buildFaceRegistrationPayload(details, faceDescriptor) {
  return {
    ...normalizeDetails(details),
    faceDescriptor,
    registrationMethod: 'face',
  };
}

export function buildEmailFallbackPayload(details) {
  return {
    ...normalizeDetails(details),
    registrationMethod: 'email',
  };
}

