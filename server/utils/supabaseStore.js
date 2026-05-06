const { format } = require('date-fns');

function getSupabaseConfig() {
  return {
    key: process.env.SUPABASE_SERVICE_ROLE_KEY,
    url: String(process.env.SUPABASE_URL || '').replace(/\/$/, ''),
  };
}

function mapEmployee(row) {
  if (!row) return row;

  return {
    _id: row.id,
    id: row.id,
    roll_no: row.roll_no,
    name: row.name,
    email: row.email || '',
    faceDescriptor: row.face_descriptor || [],
    registrationMethod: row.registration_method || 'face',
    createdAt: row.created_at,
  };
}

function mapAttendance(row) {
  if (!row) return row;

  return {
    _id: row.id,
    id: row.id,
    employeeId: mapEmployee(row.employees) || { _id: row.employee_id, id: row.employee_id, name: 'Unknown' },
    date: row.date,
    time: row.time,
    timestamp: row.timestamp,
  };
}

async function request(path, options = {}) {
  const config = getSupabaseConfig();
  const response = await fetch(`${config.url}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: config.key,
      Authorization: `Bearer ${config.key}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  return parseSupabaseResponse(response);
}

async function parseSupabaseResponse(response) {
  const text = await response.text();

  if (!response.ok) {
    let detail = text;
    try {
      detail = JSON.parse(text).message || text;
    } catch {
      // Keep the original response text when Supabase does not return JSON.
    }
    throw new Error(detail || `Supabase request failed with status ${response.status}`);
  }

  if (!text.trim()) return null;
  return JSON.parse(text);
}

async function addEmployee(employee) {
  const rows = await request('employees', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({
      roll_no: employee.roll_no,
      name: employee.name,
      email: employee.email,
      face_descriptor: employee.faceDescriptor,
      registration_method: employee.registrationMethod,
    }),
  });

  return mapEmployee(rows[0]);
}

async function getEmployees() {
  const rows = await request('employees?select=*&order=created_at.desc');
  return rows.map(mapEmployee);
}

async function addAttendance(employeeId) {
  if (!employeeId) {
    const error = new Error('employeeId is required');
    error.status = 400;
    throw error;
  }

  const now = new Date();
  const date = format(now, 'yyyy-MM-dd');
  const time = format(now, 'HH:mm:ss');
  const existing = await request(
    `attendance?select=id&employee_id=eq.${encodeURIComponent(employeeId)}&date=eq.${date}&limit=1`
  );

  if (existing.length > 0) {
    const error = new Error('Attendance already marked for today');
    error.status = 400;
    throw error;
  }

  const rows = await request('attendance?select=*,employees(*)', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({
      employee_id: employeeId,
      date,
      time,
      timestamp: now.toISOString(),
    }),
  });

  return mapAttendance(rows[0]);
}

async function getAttendance() {
  const rows = await request('attendance?select=*,employees(*)&order=timestamp.desc');
  return rows.map(mapAttendance);
}

async function addOtp(record) {
  await request('otps', {
    method: 'POST',
    body: JSON.stringify({
      email: record.email,
      otp: record.otp,
      expires_at: record.expiresAt.toISOString(),
    }),
  });
}

async function findOtp(email, otp) {
  const rows = await request(
    `otps?select=*&email=eq.${encodeURIComponent(email)}&otp=eq.${encodeURIComponent(otp)}&order=expires_at.desc&limit=1`
  );
  const row = rows[0];
  if (!row) return null;

  return {
    _id: row.id,
    email: row.email,
    otp: row.otp,
    expiresAt: new Date(row.expires_at),
  };
}

async function deleteOtps(email) {
  await request(`otps?email=eq.${encodeURIComponent(email)}`, {
    method: 'DELETE',
  });
}

module.exports = {
  addAttendance,
  addEmployee,
  addOtp,
  deleteOtps,
  findOtp,
  getAttendance,
  getEmployees,
  parseSupabaseResponse,
};
