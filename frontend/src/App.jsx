import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import {
  Avatar,
  Badge,
  Box,
  CssBaseline,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ThemeProvider,
  Toolbar,
  Typography,
  createTheme
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import PersonAddAltIcon from '@mui/icons-material/PersonAddAlt';
import SettingsOverscanIcon from '@mui/icons-material/SettingsOverscan';
import { Toaster } from 'react-hot-toast';

import Register from './components/Register';
import Dashboard from './components/Dashboard';

const appTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#3f6df6',
      light: '#6f96ff',
      dark: '#2447c6',
    },
    secondary: {
      main: '#10b981',
    },
    warning: {
      main: '#f5a524',
    },
    background: {
      default: '#06111f',
      paper: '#101b2b',
    },
    text: {
      primary: '#eef4ff',
      secondary: '#9aa7ba',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h3: { fontSize: '2rem', fontWeight: 800, letterSpacing: 0 },
    h4: { fontSize: '1.35rem', fontWeight: 800, letterSpacing: 0 },
    h5: { fontSize: '1.05rem', fontWeight: 800, letterSpacing: 0 },
    h6: { fontWeight: 800, letterSpacing: 0 },
    button: { textTransform: 'none', fontWeight: 700 },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(145deg, rgba(19, 31, 48, 0.98), rgba(12, 23, 37, 0.98))',
          border: '1px solid rgba(125, 145, 177, 0.18)',
          boxShadow: '0 18px 50px rgba(0,0,0,0.22)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          minHeight: 40,
          boxShadow: 'none',
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #3159d9 0%, #4b78ff 100%)',
        },
        containedWarning: {
          color: '#10151f',
          background: 'linear-gradient(135deg, #f6a727 0%, #ffbd3d 100%)',
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        size: 'small',
      },
    },
  },
});

const navItems = [
  { label: 'Overview', path: '/', icon: <DashboardIcon /> },
  { label: 'Registration', path: '/register', icon: <PersonAddAltIcon /> },
];

function AppShell() {
  const location = useLocation();

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', color: 'text.primary' }}>
      <Box
        sx={{
          position: 'fixed',
          inset: 0,
          background:
            'radial-gradient(circle at 12% 18%, rgba(48, 91, 224, 0.18), transparent 26%), radial-gradient(circle at 90% 20%, rgba(16,185,129,0.08), transparent 28%), #06111f',
          zIndex: 0,
        }}
      />

      <Box
        component="aside"
        sx={{
          position: 'fixed',
          zIndex: 2,
          top: 0,
          left: 0,
          bottom: 0,
          width: 218,
          borderRight: '1px solid rgba(125,145,177,0.16)',
          background: 'rgba(4, 14, 26, 0.78)',
          backdropFilter: 'blur(18px)',
        }}
      >
        <Toolbar sx={{ height: 72, px: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 26,
                height: 26,
                borderRadius: 1.5,
                display: 'grid',
                placeItems: 'center',
                color: '#79a2ff',
                border: '1px solid rgba(121,162,255,0.55)',
              }}
            >
              <SettingsOverscanIcon sx={{ fontSize: 18 }} />
            </Box>
            <Typography variant="h6" sx={{ fontSize: '1.03rem', whiteSpace: 'nowrap' }}>
              Face Recognition App
            </Typography>
          </Box>
        </Toolbar>

        <List sx={{ px: 1.25, mt: 1 }}>
          {navItems.map((item) => {
            const selected = location.pathname === item.path;
            return (
              <ListItem key={item.path} disablePadding sx={{ mb: 1 }}>
                <ListItemButton
                  component={Link}
                  to={item.path}
                  selected={selected}
                  sx={{
                    borderRadius: 1.5,
                    minHeight: 38,
                    color: selected ? '#79a2ff' : 'text.secondary',
                    '&.Mui-selected': {
                      bgcolor: 'rgba(63,109,246,0.26)',
                      color: '#79a2ff',
                      '&:hover': { bgcolor: 'rgba(63,109,246,0.32)' },
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 34, color: 'inherit' }}>
                    {React.cloneElement(item.icon, { sx: { fontSize: 19 } })}
                  </ListItemIcon>
                  <ListItemText primary={item.label} primaryTypographyProps={{ fontSize: 13.5, fontWeight: selected ? 700 : 500 }} />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      <Box
        component="header"
        sx={{
          position: 'fixed',
          zIndex: 1,
          top: 0,
          left: 218,
          right: 0,
          height: 72,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: 2,
          px: 3,
          borderBottom: '1px solid rgba(125,145,177,0.14)',
          background: 'rgba(5, 15, 28, 0.55)',
          backdropFilter: 'blur(18px)',
        }}
      >
        <IconButton size="small" sx={{ color: 'text.secondary' }}>
          <DarkModeOutlinedIcon fontSize="small" />
        </IconButton>
        <IconButton size="small" sx={{ color: 'text.secondary' }}>
          <NotificationsNoneOutlinedIcon fontSize="small" />
        </IconButton>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, ml: 1 }}>
          <Badge color="secondary" variant="dot" overlap="circular" anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
            <Avatar sx={{ width: 34, height: 34, bgcolor: '#78859a' }}>A</Avatar>
          </Badge>
          <Box sx={{ lineHeight: 1.1 }}>
            <Typography sx={{ fontSize: 13.5, fontWeight: 800 }}>Admin</Typography>
            <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>Administrator</Typography>
          </Box>
          <ExpandMoreIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
        </Box>
      </Box>

      <Box component="main" sx={{ position: 'relative', zIndex: 1, ml: '218px', pt: '104px', px: 3, pb: 5 }}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Dashboard />} />
        </Routes>
      </Box>
    </Box>
  );
}

function App() {
  return (
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <Router>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#132033',
              color: '#eef4ff',
              border: '1px solid rgba(125,145,177,0.2)',
            },
          }}
        />
        <AppShell />
      </Router>
    </ThemeProvider>
  );
}

export default App;
