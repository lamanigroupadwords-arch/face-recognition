const express = require('express');
const router = express.Router();
const { normalizeEmployeePayload } = require('../utils/registrationPayload');
const { getStore } = require('../utils/storageProvider');

// Register an employee
router.post('/', async (req, res) => {
  try {
    const employeePayload = normalizeEmployeePayload(req.body);
    const employee = await getStore().addEmployee(employeePayload);

    res.status(201).json({ message: 'Employee registered successfully', employee });
  } catch (err) {
    console.error(err);
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Roll number already registered' });
    }
    res.status(400).json({ error: err.message || 'Registration failed' });
  }
});

// Get all employees
router.get('/', async (req, res) => {
  try {
    const employees = await getStore().getEmployees();
    res.json(employees);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
