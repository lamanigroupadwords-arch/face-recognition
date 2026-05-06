import React, { useState } from "react";
import { sendEmailOtp, verifyEmailOtp } from "../api";
import toast from 'react-hot-toast';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  CircularProgress,
  InputAdornment,
  Fade
} from "@mui/material";
import MarkEmailReadIcon from '@mui/icons-material/MarkEmailRead';
import AlternateEmailIcon from '@mui/icons-material/AlternateEmail';
import PasswordIcon from '@mui/icons-material/Password';
import VpnKeyIcon from '@mui/icons-material/VpnKey';

const EmailAuth = () => {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async () => {
    if (!email.trim() || !email.includes('@')) {
      toast.error('Please enter a valid email address.');
      return;
    }
    
    setLoading(true);
    try {
      await sendEmailOtp({ email });
      setStep(2);
      toast.success('OTP sent successfully to your email!');
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.error || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp.trim()) {
      toast.error('Please enter the OTP.');
      return;
    }

    setLoading(true);
    try {
      const res = await verifyEmailOtp({ email, otp });
      toast.success(res.data.message || 'Authentication successful!');
      setStep(1);
      setEmail("");
      setOtp("");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.error || 'Invalid or expired OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 500, mx: 'auto', width: '80%' }}>
      <Fade in={true} timeout={800}>
        <Card sx={{ 
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
          border: '1px solid rgba(255,255,255,0.05)',
          overflow: 'hidden'
        }}>
          {/* Header decoration matching other components */}
          <Box sx={{ height: 4, background: 'linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899)' }} />
          
          <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
            <Box sx={{ 
              bgcolor: step === 1 ? 'info.main' : 'success.main', 
              color: 'white', 
              p: 1.5, 
              borderRadius: 2, 
              mr: 2,
              display: 'flex',
              boxShadow: step === 1 ? '0 4px 12px rgba(59, 130, 246, 0.4)' : '0 4px 12px rgba(16, 185, 129, 0.4)',
              transition: 'all 0.3s ease'
            }}>
              {step === 1 ? <MarkEmailReadIcon /> : <VpnKeyIcon />}
            </Box>
            <Box>
              <Typography variant="h4" component="h1" sx={{ color: 'text.primary', mb: 0.5 }}>
                Email Verification
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {step === 1 ? 'Enter your registered email to receive an OTP.' : 'Enter the OTP sent to your email.'}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {step === 1 && (
              <>
                <TextField
                  label="Email Address"
                  variant="outlined"
                  fullWidth
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  placeholder="admin@secure-facility.com"
                  InputProps={{
                    sx: { borderRadius: 2 },
                    startAdornment: (
                      <InputAdornment position="start">
                        <AlternateEmailIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                />

                <Button
                  variant="contained"
                  onClick={handleSendOtp}
                  disabled={loading || !email.trim()}
                  startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <MarkEmailReadIcon />}
                  sx={{ 
                    py: 1.8, 
                    fontSize: '1.1rem',
                    background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
                    }
                  }}
                >
                  {loading ? 'Sending OTP...' : 'Send Secure OTP'}
                </Button>
              </>
            )}

            {step === 2 && (
              <>
                <Typography variant="subtitle2" sx={{ textAlign: 'center', mb: -1, color: 'text.secondary' }}>
                  OTP sent to <strong>{email}</strong>
                </Typography>
                <TextField
                  label="Secure OTP"
                  variant="outlined"
                  fullWidth
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  disabled={loading}
                  placeholder="e.g. 123456"
                  InputProps={{
                    sx: { 
                      borderRadius: 2, 
                      letterSpacing: '0.5rem', 
                      fontWeight: 'bold', 
                      textAlign: 'center',
                      fontSize: '1.2rem',
                      fontFamily: 'monospace'
                    },
                    startAdornment: (
                      <InputAdornment position="start">
                        <PasswordIcon color="action" />
                      </InputAdornment>
                    ),
                    inputProps: { style: { textAlign: 'center' }, maxLength: 6 }
                  }}
                />

                <Button
                  variant="contained"
                  onClick={handleVerifyOtp}
                  disabled={loading || !otp.trim()}
                  startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <VpnKeyIcon />}
                  sx={{ 
                    py: 1.8, 
                    fontSize: '1.1rem',
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                    }
                  }}
                >
                  {loading ? 'Verifying...' : 'Authenticate'}
                </Button>
                
                <Button 
                  variant="text" 
                  onClick={() => { setStep(1); setOtp(""); }}
                  disabled={loading}
                  sx={{ mt: 1 }}
                >
                  Use a different email
                </Button>
              </>
            )}
          </Box>
        </CardContent>
      </Card>
      </Fade>
    </Box>
  );
};

export default EmailAuth;