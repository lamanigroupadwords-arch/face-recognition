require('dotenv').config();
const express = require('express');
const cors = require('cors');

const employeeRoutes = require('./routes/employees');
const attendanceRoutes = require('./routes/attendance');
const emailAuthRoutes = require('./routes/emailAuth');
const { getEmailProviderStatus, getStorageProviderStatus } = require('./utils/integrationConfig');


const app = express();
const PORT = process.env.PORT || 5002;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' })); // For base64 / large descriptors if needed

app.get('/api/status', (req, res) => {
  res.json({
    email: getEmailProviderStatus(),
    storage: getStorageProviderStatus(),
  });
});

// Routes
app.use('/api/employees', employeeRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/email', emailAuthRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Storage: ${getStorageProviderStatus().provider}`);
  console.log(`Email: ${getEmailProviderStatus().provider}`);
});
