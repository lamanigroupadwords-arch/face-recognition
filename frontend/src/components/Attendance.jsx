import React, { useRef, useState, useEffect } from 'react';
import * as faceapi from 'face-api.js';
import { getEmployees, markAttendance } from '../api';
import toast from 'react-hot-toast';
import { 
  Box, 
  Card, 
  CardContent, 
  Typography, 
  Button, 
  CircularProgress,
  Alert,
  Chip
} from '@mui/material';
import CenterFocusWeakIcon from '@mui/icons-material/CenterFocusWeak';
import FingerprintIcon from '@mui/icons-material/Fingerprint';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import { keyframes } from '@emotion/react';

const scanAnimation = keyframes`
  0% { transform: translateY(0); opacity: 0; }
  10% { opacity: 1; }
  90% { opacity: 1; }
  100% { transform: translateY(100%); opacity: 0; }
`;

const pulseAnimation = keyframes`
  0% { transform: scale(1); opacity: 0.3; }
  50% { transform: scale(1.05); opacity: 0.5; }
  100% { transform: scale(1); opacity: 0.3; }
`;

export default function Attendance() {
  const videoRef = useRef();
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [faceMatcher, setFaceMatcher] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const init = async () => {
      try {
        const MODEL_URL = '/models';
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
        ]);
        
        // Fetch employees
        const response = await getEmployees();
        const employees = response.data;
        
        if (employees.length > 0) {
          const labeledDescriptors = employees.map(emp => {
            const descriptor = new Float32Array(emp.faceDescriptor);
            return new faceapi.LabeledFaceDescriptors(emp.name, [descriptor]);
          });
          
          const matcher = new faceapi.FaceMatcher(labeledDescriptors, 0.55);
          setFaceMatcher(matcher);
        }

        setModelsLoaded(true);

      } catch (err) {
        console.error('Initialization error:', err);
        setErrorMsg('Failed to initialize AI models or connect to database.');
      }
    };
    init();
  }, []);

  const startVideo = () => {
    navigator.mediaDevices
      .getUserMedia({ video: { width: 640, height: 480 } })
      .then((currentStream) => {
        if(videoRef.current) videoRef.current.srcObject = currentStream;
      })
      .catch((err) => {
        console.error(err);
        setErrorMsg('Camera access denied. Please allow camera permissions.');
      });
  };

  const stopVideo = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
    }
  };

  useEffect(() => {
    if (modelsLoaded) {
      startVideo();
    }
    return () => stopVideo();
  }, [modelsLoaded]);

  const handleRecognize = async () => {
    if (!faceMatcher) {
      toast.error('Database empty. Please register at least one employee first.');
      return;
    }

    setIsProcessing(true);

    try {
      if(!videoRef.current || videoRef.current.paused) {
          throw new Error("Video feed is not active");
      }

      const options = new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 });
      const detection = await faceapi
        .detectSingleFace(videoRef.current, options)
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!detection) {
        toast.error('Face not detected. Ensure good lighting and look straight.');
        setIsProcessing(false);
        return;
      }

      const bestMatch = faceMatcher.findBestMatch(detection.descriptor);
      
      if (bestMatch.label === 'unknown') {
        toast.error('Access Denied: Unrecognized Identity.', {
            icon: '🛑',
            style: { border: '1px solid #ef4444' }
        });
      } else {
        const employeeName = bestMatch.label;
        
        try {
          const employeesList = (await getEmployees()).data;
          const matchedEmployee = employeesList.find(e => e.name === employeeName);
          
          if(matchedEmployee) {
             await markAttendance({ employeeId: matchedEmployee._id });
             toast.success(`Access Granted: Welcome ${employeeName}`, {
                 duration: 4000,
                 icon: '✅',
                 style: { border: '1px solid #10b981' }
             });
          }
        } catch (apiError) {
           if(apiError.response?.data?.error === 'Attendance already marked for today') {
              toast('Attendance already recorded for today.', { icon: 'ℹ️' });
           } else {
              toast.error(apiError.response?.data?.error || 'System Error logging attendance');
           }
        }
      }
    } catch (error) {
      console.error(error);
      toast.error('Error during biometric verification');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 650, mx: 'auto', width: '80%' }}>
      <Card>
        <Box sx={{ height: 4, background: 'linear-gradient(90deg, #10b981, #06b6d4)' }} />
        
        <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Box sx={{ 
                bgcolor: 'secondary.main', 
                color: 'white', 
                p: 1.5, 
                borderRadius: 2, 
                mr: 2,
                display: 'flex',
                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.4)'
                }}>
                <CenterFocusWeakIcon />
                </Box>
                <Box>
                <Typography variant="h4" component="h1" sx={{ color: 'text.primary', mb: 0.5 }}>
                    Biometric Check-In
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Step forward and look directly into the scanner.
                </Typography>
                </Box>
            </Box>
            {faceMatcher && (
                <Chip 
                    icon={<CheckCircleOutlinedIcon fontSize="small" />} 
                    label="Matcher Active" 
                    color="secondary" 
                    variant="outlined" 
                    size="small"
                    sx={{ backgroundColor: 'secondary.main', color: 'white', borderColor: 'transparent' }}
                />
            )}
          </Box>

          <Box sx={{ 
            position: 'relative', 
            borderRadius: 3, 
            overflow: 'hidden', 
            bgcolor: '#000',
            aspectRatio: '4/3',
            mb: 4,
            border: '2px solid',
            borderColor: 'divider',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'inset 0 0 40px rgba(0,0,0,0.8)'
          }}>
            {!modelsLoaded && !errorMsg && (
              <Box sx={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 10, bgcolor: 'rgba(0,0,0,0.6)', p: 4, borderRadius: 3, backdropFilter: 'blur(8px)' }}>
                 <CircularProgress color="secondary" size={48} thickness={4} sx={{ mb: 2 }} />
                 <Typography variant="overline" color="secondary.light" sx={{ letterSpacing: 2, fontWeight: 'bold' }}>
                   Calibrating Scanner
                 </Typography>
              </Box>
            )}

            {errorMsg && (
                <Box sx={{ position: 'absolute', zIndex: 10, px: 3, width: '100%' }}>
                   <Alert severity="error" variant="filled">{errorMsg}</Alert>
                </Box>
            )}

            {isProcessing && (
                <Box sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '20%',
                    background: 'linear-gradient(to bottom, rgba(16,185,129,0.8) 0%, transparent 100%)',
                    zIndex: 20,
                    animation: `${scanAnimation} 2.5s infinite linear`,
                    pointerEvents: 'none'
                }} />
            )}

            {/* Target Reticle */}
            {modelsLoaded && (
                <Box sx={{
                    position: 'absolute',
                    width: '60%',
                    height: '75%',
                    border: '2px solid rgba(16,185,129,0.4)',
                    borderRadius: '40%',
                    animation: `${pulseAnimation} 3s infinite`,
                    zIndex: 10,
                    pointerEvents: 'none'
                }} />
            )}

            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: 'scaleX(-1)', // mirror
                opacity: modelsLoaded ? 1 : 0,
                transition: 'opacity 0.8s ease-in'
              }}
            />
          </Box>

          <Button
            onClick={handleRecognize}
            fullWidth
            variant="contained"
            size="large"
            disabled={isProcessing || !modelsLoaded || !faceMatcher || !!errorMsg}
            startIcon={isProcessing ? <CircularProgress size={20} color="inherit" /> : <FingerprintIcon />}
            sx={{ 
              py: 1.8, 
              fontSize: '1.2rem', 
              letterSpacing: 1,
              background: 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #059669 0%, #0891b2 100%)',
              }
            }}
          >
            {isProcessing ? 'Analyzing...' : 'Authenticate'}
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
}
