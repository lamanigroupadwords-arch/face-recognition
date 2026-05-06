import React, { useRef, useState, useEffect, useCallback } from 'react';
import * as faceapi from 'face-api.js';
import { registerEmployee, sendEmailOtp, verifyEmailOtp } from '../api';
import toast from 'react-hot-toast';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  InputAdornment,
  TextField,
  Typography
} from '@mui/material';
import AlternateEmailIcon from '@mui/icons-material/AlternateEmail';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CameraAltOutlinedIcon from '@mui/icons-material/CameraAltOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CheckIcon from '@mui/icons-material/Check';
import ErrorOutlinedIcon from '@mui/icons-material/ErrorOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import MailIcon from '@mui/icons-material/Mail';
import PersonIcon from '@mui/icons-material/Person';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import {
  buildEmailFallbackPayload,
  buildFaceRegistrationPayload,
  getRegistrationStepIndex,
} from '../registrationFlow';

const steps = [
  { title: 'Basic Details', caption: 'Enter identity details' },
  { title: 'Face Registration', caption: 'Capture and verify face' },
  { title: 'Email Fallback', caption: 'Used if face registration fails' },
  { title: 'Complete', caption: 'Registration complete' },
];

const tips = ['Ensure good lighting', 'Face clearly visible', 'No hat or sunglasses', 'Look straight at camera'];

const initialDetails = {
  name: '',
  roll_no: '',
  email: '',
};

export default function Register() {
  const videoRef = useRef();
  const [details, setDetails] = useState(initialDetails);
  const [otp, setOtp] = useState('');
  const [currentStep, setCurrentStep] = useState('details');
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fallbackReason, setFallbackReason] = useState('');
  const [registeredBy, setRegisteredBy] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const activeIndex = getRegistrationStepIndex(currentStep);
  const fallbackActive = currentStep === 'email' || currentStep === 'complete';
  const hasFaceFailure = Boolean(fallbackReason);
  const hasCompleteDetails = Boolean(details.name.trim() && details.roll_no.trim() && details.email.trim().includes('@'));

  const stopVideo = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
    }
  }, []);

  const moveToEmailFallback = useCallback((reason) => {
    setFallbackReason(reason);
    setErrorMsg(reason);
    setCurrentStep('email');
    stopVideo();
  }, [stopVideo]);

  const startVideo = useCallback(() => {
    navigator.mediaDevices
      .getUserMedia({ video: { width: 640, height: 480 } })
      .then((currentStream) => {
        if (videoRef.current) videoRef.current.srcObject = currentStream;
      })
      .catch((err) => {
        console.error(err);
        moveToEmailFallback('Camera access failed. Continue with email OTP.');
      });
  }, [moveToEmailFallback]);

  useEffect(() => {
    const loadModels = async () => {
      try {
        const MODEL_URL = '/models';
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
        ]);
        setModelsLoaded(true);
      } catch (err) {
        console.error('Failed to load models', err);
        moveToEmailFallback('Face registration failed. Continue with email OTP.');
      }
    };
    loadModels();
  }, [moveToEmailFallback]);

  useEffect(() => {
    if (modelsLoaded && currentStep === 'face') startVideo();
    return () => stopVideo();
  }, [modelsLoaded, currentStep, startVideo, stopVideo]);

  const updateDetail = (field) => (event) => {
    setDetails((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const validateDetails = () => {
    if (!details.name.trim()) {
      toast.error('Please enter a valid name.');
      return false;
    }
    if (!details.roll_no.trim()) {
      toast.error('Please enter a valid roll number.');
      return false;
    }
    if (!details.email.trim() || !details.email.includes('@')) {
      toast.error('Please enter a valid email address.');
      return false;
    }
    return true;
  };

  const continueToFace = () => {
    if (!validateDetails()) return;
    setErrorMsg('');
    setFallbackReason('');
    setOtpSent(false);
    setCurrentStep('face');
  };

  const completeRegistration = (method) => {
    setRegisteredBy(method);
    setCurrentStep('complete');
    stopVideo();
  };

  const handleFaceRegistration = async () => {
    if (!validateDetails()) return;

    setLoading(true);
    setErrorMsg('');

    try {
      if (!videoRef.current || videoRef.current.paused) {
        throw new Error('Video feed is not active.');
      }

      const options = new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 });
      const detection = await faceapi
        .detectSingleFace(videoRef.current, options)
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!detection) {
        moveToEmailFallback('Face registration failed. Continue with email OTP.');
        return;
      }

      await registerEmployee(buildFaceRegistrationPayload(details, Array.from(detection.descriptor)));
      toast.success('Face registration completed.');
      completeRegistration('Face Registration');
    } catch (error) {
      console.error(error);
      moveToEmailFallback(error.response?.data?.error || 'Face registration failed. Continue with email OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    if (!validateDetails()) return;

    setLoading(true);
    try {
      await sendEmailOtp({ email: details.email.trim() });
      setOtpSent(true);
      toast.success('OTP sent to email.');
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.error || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtpAndRegister = async () => {
    if (!otp.trim()) {
      toast.error('Please enter the OTP.');
      return;
    }

    setLoading(true);
    try {
      await verifyEmailOtp({ email: details.email.trim(), otp: otp.trim() });
      await registerEmployee(buildEmailFallbackPayload(details));
      toast.success('Registered via email fallback.');
      completeRegistration('Email Fallback');
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.error || 'Email fallback registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const resetFlow = () => {
    setDetails(initialDetails);
    setOtp('');
    setCurrentStep('details');
    setErrorMsg('');
    setFallbackReason('');
    setRegisteredBy('');
    setOtpSent(false);
  };

  return (
    <Box sx={{ width: '100%', maxWidth: 966, mx: 'auto' }}>
      <Typography variant="h4" sx={{ mb: 2.5 }}>
        Registration Flow
      </Typography>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 3, mb: 2.5, alignItems: 'center' }}>
        {steps.map((step, index) => {
          const active = index <= activeIndex;
          return (
            <Box key={step.title} sx={{ display: 'flex', alignItems: 'center', gap: 1.4, minWidth: 0 }}>
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  flex: '0 0 32px',
                  borderRadius: '50%',
                  display: 'grid',
                  placeItems: 'center',
                  fontWeight: 800,
                  bgcolor: active ? 'primary.main' : 'rgba(148,163,184,0.22)',
                  color: active ? '#fff' : 'text.secondary',
                  border: active ? '2px solid rgba(120,162,255,0.8)' : '1px solid rgba(148,163,184,0.25)',
                  boxShadow: active ? '0 0 0 4px rgba(63,109,246,0.22)' : 'none',
                }}
              >
                {index + 1}
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontSize: 12.5, fontWeight: 800, color: active ? 'text.primary' : 'text.secondary' }}>
                  {step.title}
                </Typography>
                <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>
                  {step.caption}
                </Typography>
              </Box>
              {index < steps.length - 1 && (
                <Box sx={{ height: 1, flex: 1, minWidth: 36, bgcolor: active ? 'primary.main' : 'rgba(148,163,184,0.25)', ml: 1 }} />
              )}
            </Box>
          );
        })}
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: '0.92fr 1.64fr', gap: 1, mb: 1 }}>
        <Card>
          <CardContent sx={{ p: 2.4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.4, mb: 2.3 }}>
              <Box sx={{ width: 38, height: 38, display: 'grid', placeItems: 'center', borderRadius: '50%', bgcolor: 'rgba(63,109,246,0.16)', color: 'primary.light' }}>
                <PersonIcon />
              </Box>
              <Box>
                <Typography variant="h5">Basic Details</Typography>
                <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>Enter the required information</Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'grid', gap: 1.8 }}>
              <TextField fullWidth label="Name" value={details.name} onChange={updateDetail('name')} disabled={loading || currentStep === 'complete'} />
              <TextField fullWidth label="Roll No" value={details.roll_no} onChange={updateDetail('roll_no')} disabled={loading || currentStep === 'complete'} />
              <TextField
                fullWidth
                label="Email"
                value={details.email}
                onChange={updateDetail('email')}
                disabled={loading || currentStep === 'complete'}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <AlternateEmailIcon color="action" fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
              <Button
                variant="contained"
                color="primary"
                onClick={continueToFace}
                disabled={loading || currentStep === 'complete'}
                endIcon={<ArrowForwardIcon />}
                sx={{ justifySelf: 'end', px: 2.2 }}
              >
                Next: Capture Face
              </Button>
            </Box>
          </CardContent>
        </Card>

        <Card>
          <CardContent sx={{ p: 2.4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.4, mb: 1.8 }}>
              <Box sx={{ width: 38, height: 38, display: 'grid', placeItems: 'center', borderRadius: '50%', color: 'primary.light' }}>
                <CameraAltOutlinedIcon />
              </Box>
              <Box>
                <Typography variant="h5">Face Registration</Typography>
                <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>Look at the camera and capture your face</Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 192px', gap: 2, alignItems: 'stretch' }}>
              <Box
                sx={{
                  position: 'relative',
                  height: 148,
                  borderRadius: 1.5,
                  border: '1px solid rgba(125,145,177,0.24)',
                  bgcolor: 'rgba(5, 13, 25, 0.5)',
                  overflow: 'hidden',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                {currentStep === 'face' && (
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}
                  />
                )}
                {currentStep !== 'face' && (
                  <Box sx={{ textAlign: 'center', color: 'rgba(148,163,184,0.55)' }}>
                    <Box sx={{ width: 92, height: 92, mx: 'auto', borderRadius: '46px 46px 12px 12px', border: '1px solid rgba(148,163,184,0.3)' }} />
                  </Box>
                )}
                <Box sx={{ position: 'absolute', inset: 16, pointerEvents: 'none' }}>
                  {['top-left', 'top-right', 'bottom-left', 'bottom-right'].map((corner) => (
                    <Box
                      key={corner}
                      sx={{
                        position: 'absolute',
                        width: 16,
                        height: 16,
                        borderColor: 'primary.light',
                        ...(corner.includes('top') ? { top: 0, borderTop: 2 } : { bottom: 0, borderBottom: 2 }),
                        ...(corner.includes('left') ? { left: '24%', borderLeft: 2 } : { right: '24%', borderRight: 2 }),
                      }}
                    />
                  ))}
                </Box>
              </Box>

              <Box sx={{ border: '1px solid rgba(125,145,177,0.14)', borderRadius: 1.5, p: 1.5 }}>
                <Typography sx={{ fontSize: 12, fontWeight: 800, mb: 1.2 }}>Capture Tips</Typography>
                {tips.map((tip) => (
                  <Box key={tip} sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mb: 0.8 }}>
                    <CheckCircleIcon sx={{ fontSize: 14, color: 'secondary.main' }} />
                    <Typography sx={{ fontSize: 11.5, color: 'text.secondary' }}>{tip}</Typography>
                  </Box>
                ))}
              </Box>
            </Box>

            <Box sx={{ mt: 1.6, p: 1, border: '1px solid rgba(125,145,177,0.16)', borderRadius: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: currentStep === 'face' ? 'secondary.main' : 'rgba(148,163,184,0.35)' }} />
                <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                  {currentStep === 'face' ? 'Camera active. Position your face in the frame.' : 'Camera activates after basic details.'}
                </Typography>
              </Box>
              <Button
                variant="contained"
                color="primary"
                size="small"
                onClick={handleFaceRegistration}
                disabled={loading || currentStep !== 'face' || !modelsLoaded}
                startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <CameraAltOutlinedIcon />}
              >
                Capture Face
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: '0.92fr 44px 1.64fr', gap: 1, alignItems: 'center' }}>
        <Card sx={{ borderColor: hasFaceFailure ? 'rgba(245,165,36,0.38)' : 'rgba(125,145,177,0.16)', opacity: hasFaceFailure ? 1 : 0.58 }}>
          <CardContent sx={{ p: 2.2, minHeight: 166 }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.6 }}>
              <Box sx={{ width: 30, height: 30, borderRadius: '50%', display: 'grid', placeItems: 'center', color: hasFaceFailure ? 'warning.main' : 'text.secondary', border: '2px solid currentColor' }}>
                {hasFaceFailure ? '!' : <MailIcon sx={{ fontSize: 16 }} />}
              </Box>
              <Box>
                <Typography sx={{ fontSize: 14, fontWeight: 800, color: hasFaceFailure ? 'warning.main' : 'text.primary', mb: 1 }}>
                  {hasFaceFailure ? 'Face registration failed' : 'Email fallback standby'}
                </Typography>
                <Typography sx={{ fontSize: 12, color: 'text.secondary', maxWidth: 230, mb: 2.4 }}>
                  {hasFaceFailure
                    ? fallbackReason
                    : 'This option unlocks only if face registration fails during capture.'}
                </Typography>
                <Button
                  variant="outlined"
                  color="warning"
                  disabled={!hasFaceFailure || !hasCompleteDetails || currentStep === 'complete'}
                  onClick={() => moveToEmailFallback('Face registration failed. Continue with email OTP.')}
                  startIcon={<MailIcon />}
                  endIcon={<ArrowForwardIcon />}
                >
                  Continue with Email OTP
                </Button>
              </Box>
            </Box>
          </CardContent>
        </Card>

        <ArrowForwardIcon sx={{ color: 'rgba(148,163,184,0.7)', mx: 'auto', fontSize: 32 }} />

        <Card sx={{ borderColor: fallbackActive ? 'rgba(245,165,36,0.26)' : 'rgba(125,145,177,0.16)' }}>
          <CardContent sx={{ p: 2.2, minHeight: 166 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.3, mb: 1.5 }}>
              <MailIcon sx={{ color: 'warning.main' }} />
              <Box>
                <Typography variant="h5">Email Fallback</Typography>
                <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>Enter OTP sent to your email</Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 2, alignItems: 'center' }}>
              <Box sx={{ display: 'grid', gap: 1.2 }}>
                <TextField fullWidth label="Email" value={details.email} onChange={updateDetail('email')} disabled={!fallbackActive || currentStep === 'complete'} />
                <TextField
                  fullWidth
                  label="OTP"
                  value={otp}
                  onChange={(event) => setOtp(event.target.value)}
                  disabled={!fallbackActive || currentStep === 'complete'}
                  inputProps={{ maxLength: 6, style: { letterSpacing: '0.36rem' } }}
                />
                <Typography sx={{ fontSize: 11.5, color: 'text.secondary' }}>
                  {otpSent ? 'OTP sent. Check your email.' : "Didn't receive OTP?"}{' '}
                  <Box component="button" onClick={handleSendOtp} disabled={!fallbackActive || loading} sx={{ p: 0, border: 0, bgcolor: 'transparent', color: '#6f96ff', cursor: 'pointer' }}>
                    {otpSent ? 'Resend OTP' : 'Send OTP'}
                  </Box>
                </Typography>
              </Box>

              <Box>
                <Box sx={{ p: 1.7, mb: 2.4, borderRadius: 1.5, border: '1px solid rgba(245,165,36,0.3)', bgcolor: 'rgba(245,165,36,0.12)', display: 'flex', gap: 1.4, alignItems: 'center' }}>
                  <VerifiedUserOutlinedIcon sx={{ color: 'warning.main', fontSize: 34 }} />
                  <Box>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 800, color: 'warning.main' }}>
                      Registered via Email Fallback
                    </Typography>
                    <Typography sx={{ fontSize: 11.5, color: 'text.secondary' }}>You can now use the app.</Typography>
                  </Box>
                </Box>
                <Button
                  fullWidth
                  variant="contained"
                  color="warning"
                  disabled={!fallbackActive || currentStep === 'complete' || loading || !otp.trim()}
                  onClick={handleVerifyOtpAndRegister}
                  endIcon={<CheckIcon />}
                >
                  Verify OTP
                </Button>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>

      {errorMsg && (
        <Alert severity="warning" sx={{ mt: 1.5 }}>
          {errorMsg}
        </Alert>
      )}

      <Box sx={{ mt: 1.5, p: 1.4, borderRadius: 1.5, border: '1px solid rgba(125,145,177,0.16)', bgcolor: 'rgba(12,23,37,0.82)', display: 'flex', alignItems: 'center', gap: 1.2 }}>
        <InfoOutlinedIcon sx={{ fontSize: 18, color: 'primary.light' }} />
        <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
          Face registration is the primary method. Email fallback is used only when face registration fails.
          {currentStep === 'complete' && ` Last registration completed via ${registeredBy}.`}
        </Typography>
        {currentStep === 'complete' && (
          <>
            <Divider orientation="vertical" flexItem sx={{ ml: 'auto' }} />
            <Button size="small" variant="text" onClick={resetFlow}>Register another</Button>
          </>
        )}
      </Box>
    </Box>
  );
}
