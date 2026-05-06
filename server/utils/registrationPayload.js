function normalizeEmployeePayload(body) {
  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim();
  const rollNumber = Number(body.roll_no);
  const registrationMethod = body.registrationMethod === 'email' ? 'email' : 'face';
  const faceDescriptor = Array.isArray(body.faceDescriptor) ? body.faceDescriptor : [];

  if (!name) {
    throw new Error('Name is required');
  }

  if (!Number.isFinite(rollNumber)) {
    throw new Error('A valid roll number is required');
  }

  if (registrationMethod === 'email' && !email) {
    throw new Error('Email is required for email fallback registration');
  }

  if (registrationMethod === 'face' && faceDescriptor.length === 0) {
    throw new Error('A face descriptor is required for face registration');
  }

  return {
    name,
    roll_no: rollNumber,
    email,
    faceDescriptor,
    registrationMethod,
  };
}

module.exports = { normalizeEmployeePayload };

