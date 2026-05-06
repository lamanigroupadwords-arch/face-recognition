import React, { useEffect, useState } from 'react';
import { getAttendance, getEmployees } from '../api';
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from '@mui/material';
import AlternateEmailIcon from '@mui/icons-material/AlternateEmail';
import DashboardIcon from '@mui/icons-material/Dashboard';
import DownloadIcon from '@mui/icons-material/Download';
import FingerprintIcon from '@mui/icons-material/Fingerprint';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import RefreshIcon from '@mui/icons-material/Refresh';
import SecurityIcon from '@mui/icons-material/Security';
import toast from 'react-hot-toast';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export default function Dashboard() {
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOverview = async () => {
    setLoading(true);
    try {
      const [attendanceRes, employeesRes] = await Promise.all([
        getAttendance(),
        getEmployees(),
      ]);
      setRecords(attendanceRes.data);
      setEmployees(employeesRes.data);
    } catch (err) {
      console.error('Error fetching overview', err);
      toast.error('Failed to sync overview');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const handleExportCSV = () => {
    if (employees.length === 0) {
      toast.error('No registrations to export');
      return;
    }

    const headers = ['Name', 'Roll No', 'Email', 'Registration Method', 'Created At'];
    const csvRows = [headers.join(',')];

    employees.forEach((employee) => {
      const row = [
        employee.name || 'Unknown',
        employee.roll_no || 'N/A',
        employee.email || 'N/A',
        employee.registrationMethod || 'face',
        employee.createdAt ? new Date(employee.createdAt).toLocaleString() : 'N/A',
      ].map((value) => `"${String(value).replaceAll('"', '""')}"`);
      csvRows.push(row.join(','));
    });

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', `Registration_Overview_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast.success('Registration report exported');
  };

  const getWeeklyData = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const counts = Object.fromEntries(days.map((day) => [day, 0]));

    records.forEach((record) => {
      if (record.date) {
        const dayName = days[new Date(record.date).getDay()];
        counts[dayName] += 1;
      }
    });

    return days.map((day) => ({ name: day, registrations: counts[day] }));
  };

  const todayDate = new Date().toISOString().split('T')[0];
  const todayLogs = records.filter((record) => record.date === todayDate).length;
  const faceRegistrations = employees.filter((employee) => employee.registrationMethod !== 'email').length;
  const emailFallbacks = employees.filter((employee) => employee.registrationMethod === 'email').length;
  const recentEmployees = [...employees]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 8);

  const metricCards = [
    {
      label: 'Total Registered',
      value: employees.length,
      color: '#6366f1',
      icon: <HowToRegIcon fontSize="large" />,
    },
    {
      label: 'Face Registrations',
      value: faceRegistrations,
      color: '#10b981',
      icon: <FingerprintIcon fontSize="large" />,
    },
    {
      label: 'Email Fallbacks',
      value: emailFallbacks,
      color: '#f59e0b',
      icon: <AlternateEmailIcon fontSize="large" />,
    },
    {
      label: 'Check-Ins Today',
      value: todayLogs,
      color: '#06b6d4',
      icon: <SecurityIcon fontSize="large" />,
    },
  ];

  return (
    <Box sx={{ flexGrow: 1, width: '100%' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h3" sx={{ fontWeight: 800, color: 'white', display: 'flex', alignItems: 'center' }}>
            <DashboardIcon sx={{ fontSize: 40, mr: 2, color: 'primary.main' }} />
            Overview
          </Typography>
          <Typography variant="subtitle1" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Registration health, fallback usage, and recent activity in one place.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="outlined" startIcon={<RefreshIcon />} onClick={fetchOverview} disabled={loading}>
            Sync
          </Button>
          <Button variant="contained" startIcon={<DownloadIcon />} onClick={handleExportCSV}>
            Export
          </Button>
        </Box>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(4, 1fr)' }, gap: 3, mb: 4 }}>
        {metricCards.map((metric) => (
          <Card key={metric.label} sx={{ borderLeft: `4px solid ${metric.color}` }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700 }}>
                    {metric.label}
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 900, color: 'white' }}>
                    {metric.value}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: `${metric.color}22`, color: metric.color, width: 56, height: 56 }}>
                  {metric.icon}
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.45fr 1fr' }, gap: 4 }}>
        <Card>
          <Box sx={{ p: 3, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Recent Registrations
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Face registrations and email fallback registrations appear together.
            </Typography>
          </Box>

          <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
            <TableContainer sx={{ maxHeight: 460 }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ bgcolor: '#1e293b', color: 'text.secondary', fontWeight: 700 }}>USER</TableCell>
                    <TableCell sx={{ bgcolor: '#1e293b', color: 'text.secondary', fontWeight: 700 }}>ROLL NO</TableCell>
                    <TableCell sx={{ bgcolor: '#1e293b', color: 'text.secondary', fontWeight: 700 }}>METHOD</TableCell>
                    <TableCell sx={{ bgcolor: '#1e293b', color: 'text.secondary', fontWeight: 700 }}>DATE</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={4} align="center" sx={{ py: 8 }}>
                        <CircularProgress sx={{ mb: 2 }} />
                        <Typography variant="body2" color="text.secondary">Syncing registrations...</Typography>
                      </TableCell>
                    </TableRow>
                  ) : recentEmployees.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} align="center" sx={{ py: 8 }}>
                        <HowToRegIcon sx={{ fontSize: 56, color: 'text.disabled', opacity: 0.35, mb: 2 }} />
                        <Typography color="text.secondary">No registrations yet.</Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentEmployees.map((employee) => {
                      const isEmailFallback = employee.registrationMethod === 'email';
                      return (
                        <TableRow key={employee._id} hover>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <Avatar sx={{ bgcolor: isEmailFallback ? 'warning.dark' : 'primary.dark', mr: 2 }}>
                                {employee.name?.charAt(0)?.toUpperCase() || '?'}
                              </Avatar>
                              <Box>
                                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{employee.name}</Typography>
                                <Typography variant="caption" color="text.secondary">{employee.email || 'No email'}</Typography>
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell>{employee.roll_no}</TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={isEmailFallback ? 'EMAIL FALLBACK' : 'FACE'}
                              color={isEmailFallback ? 'warning' : 'secondary'}
                              variant={isEmailFallback ? 'outlined' : 'filled'}
                            />
                          </TableCell>
                          <TableCell>
                            {employee.createdAt ? new Date(employee.createdAt).toLocaleDateString() : 'N/A'}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>

        <Card sx={{ minHeight: 420, display: 'flex', flexDirection: 'column' }}>
          <CardContent sx={{ display: 'flex', flexDirection: 'column', height: '100%', p: 3 }}>
            <Box sx={{ mb: 4 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Weekly Check-In Volume
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Attendance activity from recognized users.
              </Typography>
            </Box>
            <Box sx={{ flexGrow: 1, minHeight: 300, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={getWeeklyData()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRegistrations" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.55} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.35)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="rgba(255,255,255,0.35)" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15,23,42,0.95)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: '#fff'
                    }}
                  />
                  <Area type="monotone" dataKey="registrations" name="Check-ins" stroke="#10b981" strokeWidth={4} fill="url(#colorRegistrations)" />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
