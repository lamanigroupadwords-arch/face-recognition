const express = require('express');
const router = express.Router();
const { getStore } = require('../utils/storageProvider');

// Mark attendance
router.post('/', async (req, res) => {
  try {
    const { employeeId } = req.body;
    
    if (!employeeId) {
      return res.status(400).json({ error: 'employeeId is required' });
    }

    const attendance = await getStore().addAttendance(employeeId);

    res.status(201).json({ message: 'Attendance marked successfully', attendance });
  } catch (err) {
    console.error(err);
    res.status(err.status || 500).json({ error: err.message || 'Server error' });
  }
});

// Get all attendance records
router.get('/', async (req, res) => {
  try {
    const records = await getStore().getAttendance();
    res.json(records);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
