const employees = [];
const attendance = [];
const otps = [];

function isMongoReady() {
  try {
    const mongoose = require('mongoose');
    return mongoose.connection.readyState === 1;
  } catch {
    return false;
  }
}

function createId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

function addEmployee(employee) {
  if (employees.some((item) => item.roll_no === employee.roll_no)) {
    const error = new Error('Roll number already registered');
    error.code = 11000;
    throw error;
  }

  const saved = {
    _id: createId(),
    ...employee,
    createdAt: new Date(),
  };
  employees.push(saved);
  return saved;
}

function getEmployees() {
  return [...employees];
}

function addAttendance(employeeId) {
  const now = new Date();
  const date = now.toISOString().split('T')[0];
  const time = now.toTimeString().split(' ')[0];
  const existing = attendance.find((record) => record.employeeId?._id === employeeId && record.date === date);

  if (existing) {
    const error = new Error('Attendance already marked for today');
    error.status = 400;
    throw error;
  }

  const employee = employees.find((item) => item._id === employeeId);
  const record = {
    _id: createId(),
    employeeId: employee || { _id: employeeId, name: 'Unknown' },
    date,
    time,
    timestamp: now,
  };
  attendance.unshift(record);
  return record;
}

function getAttendance() {
  return [...attendance];
}

function addOtp(record) {
  otps.push({ _id: createId(), ...record });
}

function findOtp(email, otp) {
  return [...otps].reverse().find((record) => record.email === email && record.otp === otp);
}

function deleteOtps(email) {
  for (let index = otps.length - 1; index >= 0; index -= 1) {
    if (otps[index].email === email) {
      otps.splice(index, 1);
    }
  }
}

module.exports = {
  addAttendance,
  addEmployee,
  addOtp,
  deleteOtps,
  findOtp,
  getAttendance,
  getEmployees,
  isMongoReady,
};

