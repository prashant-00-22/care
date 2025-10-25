import React, { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Paper,
} from '@mui/material';
import {
  PlayArrow,
  CheckCircle,
  Error as ErrorIcon,
  Info as InfoIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';
import { testLiveTracking, testAmbulanceSelection, testOfflineFallback, runAllTests } from '../tests/LiveTrackingTest';

interface LogMessage {
  type: 'info' | 'success' | 'error' | 'warning';
  message: string;
  timestamp: Date;
}

const LiveTrackingTester: React.FC = () => {
  const [logs, setLogs] = useState<LogMessage[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  
  // Override console methods to capture logs
  const setupConsoleCapture = () => {
    const originalConsoleLog = console.log;
    const originalConsoleError = console.error;
    const originalConsoleWarn = console.warn;
    
    console.log = (message: any, ...args: any[]) => {
      originalConsoleLog(message, ...args);
      setLogs(prev => [...prev, { 
        type: 'info', 
        message: typeof message === 'object' ? JSON.stringify(message) : String(message), 
        timestamp: new Date() 
      }]);
    };
    
    console.error = (message: any, ...args: any[]) => {
      originalConsoleError(message, ...args);
      setLogs(prev => [...prev, { 
        type: 'error', 
        message: typeof message === 'object' ? JSON.stringify(message) : String(message), 
        timestamp: new Date() 
      }]);
    };
    
    console.warn = (message: any, ...args: any[]) => {
      originalConsoleWarn(message, ...args);
      setLogs(prev => [...prev, { 
        type: 'warning', 
        message: typeof message === 'object' ? JSON.stringify(message) : String(message), 
        timestamp: new Date() 
      }]);
    };
    
    return () => {
      console.log = originalConsoleLog;
      console.error = originalConsoleError;
      console.warn = originalConsoleWarn;
    };
  };
  
  const runTest = async (testFunction: () => Promise<void> | void, testName: string) => {
    setIsRunning(true);
    setLogs([{ type: 'info', message: `Starting ${testName}...`, timestamp: new Date() }]);
    
    const restoreConsole = setupConsoleCapture();
    
    try {
      await testFunction();
      setLogs(prev => [...prev, { type: 'success', message: `${testName} completed`, timestamp: new Date() }]);
    } catch (error: any) {
      setLogs(prev => [...prev, { 
        type: 'error', 
        message: `${testName} failed: ${error.message || 'Unknown error'}`, 
        timestamp: new Date() 
      }]);
    } finally {
      restoreConsole();
      setIsRunning(false);
    }
  };
  
  const getIconForLogType = (type: string) => {
    switch (type) {
      case 'info':
        return <InfoIcon color="info" />;
      case 'success':
        return <CheckCircle color="success" />;
      case 'error':
        return <ErrorIcon color="error" />;
      case 'warning':
        return <WarningIcon color="warning" />;
      default:
        return <InfoIcon />;
    }
  };
  
  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h5" gutterBottom>
          Live Tracking Test Suite
        </Typography>
        
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Run tests to verify the live tracking functionality
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
            <Button
              variant="contained"
              startIcon={<PlayArrow />}
              onClick={() => runTest(runAllTests, 'All Tests')}
              disabled={isRunning}
            >
              Run All Tests
            </Button>
            
            <Button
              variant="outlined"
              onClick={() => runTest(testAmbulanceSelection, 'Ambulance Selection Test')}
              disabled={isRunning}
            >
              Test Selection
            </Button>
            
            <Button
              variant="outlined"
              onClick={() => runTest(testLiveTracking, 'Live Tracking Test')}
              disabled={isRunning}
            >
              Test Tracking
            </Button>
            
            <Button
              variant="outlined"
              onClick={() => runTest(testOfflineFallback, 'Offline Fallback Test')}
              disabled={isRunning}
            >
              Test Offline
            </Button>
          </Box>
        </Box>
        
        {isRunning && (
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <CircularProgress size={24} sx={{ mr: 1 }} />
            <Typography>Running tests...</Typography>
          </Box>
        )}
        
        <Paper variant="outlined" sx={{ maxHeight: 400, overflow: 'auto', p: 1, bgcolor: 'background.default' }}>
          <List dense>
            {logs.length === 0 ? (
              <ListItem>
                <ListItemText primary="No test logs yet. Run a test to see results." />
              </ListItem>
            ) : (
              logs.map((log, index) => (
                <React.Fragment key={index}>
                  {index > 0 && <Divider component="li" />}
                  <ListItem>
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      {getIconForLogType(log.type)}
                    </ListItemIcon>
                    <ListItemText 
                      primary={log.message}
                      secondary={log.timestamp.toLocaleTimeString()}
                      primaryTypographyProps={{
                        sx: { fontFamily: 'monospace', fontSize: '0.875rem' }
                      }}
                    />
                  </ListItem>
                </React.Fragment>
              ))
            )}
          </List>
        </Paper>
      </CardContent>
    </Card>
  );
};

export default LiveTrackingTester;