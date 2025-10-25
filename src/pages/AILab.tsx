import React, { useState } from 'react';
import { Box, Container, Typography, Grid, Card, CardContent, Button, TextField, Stack, Divider, Alert } from '@mui/material';

const api = (path: string, body?: any) => fetch(`/api/ai/${path}`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body || {}),
}).then(r => r.json());

const Section = ({ title, description, actionLabel, onRun, result }: {
  title: string;
  description: string;
  actionLabel: string;
  onRun: () => void;
  result: any;
}) => (
  <Card>
    <CardContent>
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>{title}</Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>{description}</Typography>
      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <Button variant="contained" onClick={onRun}>{actionLabel}</Button>
      </Stack>
      {result && (
        <Box sx={{ mt: 1 }}>
          <Divider sx={{ mb: 2 }} />
          <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{JSON.stringify(result, null, 2)}</pre>
        </Box>
      )}
    </CardContent>
  </Card>
);

const AILab: React.FC = () => {
  const [results, setResults] = useState<Record<string, any>>({});
  const [symptoms, setSymptoms] = useState('chest pain, shortness of breath');

  return (
    <Box sx={{ py: 6 }}>
      <Container maxWidth="lg">
        <Typography variant="h3" sx={{ fontWeight: 800, mb: 3 }}>AI Innovation Lab</Typography>
        <Typography color="text.secondary" sx={{ mb: 4 }}>Prototype endpoints for hackathon demo. Click run to see stubbed AI responses.</Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Section
              title="Predictive Demand Forecasting"
              description="Forecast high-demand zones and times; returns heatmap and clusters."
              actionLabel="Run Forecast"
              onRun={async () => {
                const data = await api('predict-demand', { area: 'city' });
                setResults(r => ({ ...r, predict: data }));
              }}
              result={results.predict}
            />
          </Grid>

          {/* Predictive Analytics - Resource Optimization */}
          <Grid item xs={12} md={6}>
            <Section
              title="Resource Optimization"
              description="Optimizes placement of ambulances, balances hospital load, and plans staffing."
              actionLabel="Optimize Resources"
              onRun={async () => {
                const data = await api('resource-optimization', { horizonHours: 12 });
                setResults(r => ({ ...r, resources: data }));
              }}
              result={results.resources}
            />
          </Grid>

          {/* Predictive Analytics - Performance Analytics */}
          <Grid item xs={12} md={6}>
            <Section
              title="Performance Analytics"
              description="Monitors KPIs, detects anomalies, and shows trends."
              actionLabel="Analyze Performance"
              onRun={async () => {
                const data = await api('performance-analytics', {});
                setResults(r => ({ ...r, performance: data }));
              }}
              result={results.performance}
            />
          </Grid>

          {/* Predictive Analytics - Trend Analysis */}
          <Grid item xs={12} md={6}>
            <Section
              title="Trend Analysis"
              description="Identifies population, geographic, supplies, and symptom trends."
              actionLabel="Discover Trends"
              onRun={async () => {
                const data = await api('trend-analysis', {});
                setResults(r => ({ ...r, trends: data }));
              }}
              result={results.trends}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Section
              title="Intelligent Ambulance Assignment"
              description="Selects best ambulance by ETA, equipment, and priority."
              actionLabel="Assign Ambulance"
              onRun={async () => {
                const data = await api('assign-ambulance', { emergencyType: 'cardiac' });
                setResults(r => ({ ...r, assign: data }));
              }}
              result={results.assign}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Section
              title="Smart Hospital Routing"
              description="Recommends hospitals by readiness and travel time."
              actionLabel="Route Hospital"
              onRun={async () => {
                const data = await api('route-hospital', { needs: ['trauma'] });
                setResults(r => ({ ...r, route: data }));
              }}
              result={results.route}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>AI-Based Triage Assistant</Typography>
                <Typography color="text.secondary" sx={{ mb: 2 }}>Classifies urgency and suggests care path.</Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
                  <TextField fullWidth label="Symptoms" value={symptoms} onChange={e => setSymptoms(e.target.value)} />
                  <Button variant="contained" onClick={async () => {
                    const data = await api('triage', { symptoms });
                    setResults(r => ({ ...r, triage: data }));
                  }}>Run Triage</Button>
                </Stack>
                {results.triage && (
                  <Box sx={{ mt: 1 }}>
                    <Divider sx={{ mb: 2 }} />
                    <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{JSON.stringify(results.triage, null, 2)}</pre>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Section
              title="Real-Time Decision Support"
              description="Dynamic alerts and next-best actions during transport."
              actionLabel="Evaluate Now"
              onRun={async () => {
                const data = await api('decision-support', {});
                setResults(r => ({ ...r, rtds: data }));
              }}
              result={results.rtds}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Section
              title="Personal Health Risk Prediction"
              description="Predicts short-term risks using wearable/history signals."
              actionLabel="Predict Risk"
              onRun={async () => {
                const data = await api('risk-prediction', { userId: 'USR-1001' });
                setResults(r => ({ ...r, risk: data }));
              }}
              result={results.risk}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Section
              title="Multilingual Emergency Understanding"
              description="Transcribes and translates symptoms; extracts key signals."
              actionLabel="Process Speech"
              onRun={async () => {
                const data = await api('multilingual', {});
                setResults(r => ({ ...r, multi: data }));
              }}
              result={results.multi}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Section
              title="Autonomous Drone Dispatch"
              description="Evaluates feasibility and plans path for drone missions."
              actionLabel="Plan Mission"
              onRun={async () => {
                const data = await api('drone-dispatch', { mission: 'blood-transport' });
                setResults(r => ({ ...r, drone: data }));
              }}
              result={results.drone}
            />
          </Grid>

          {/* Real-Time Coordination - Basic Functions */}
          <Grid item xs={12}>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 3, color: '#1e293b', mt: 4 }}>
              Real-Time Coordination Features
            </Typography>
          </Grid>

          {/* Basic Functions */}
          <Grid item xs={12}>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 2, color: '#10b981' }}>
              🟢 Basic Functions (Core MVP)
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Section
              title="Instant Notifications"
              description="Alerts to ambulance drivers, hospitals, and users with ETA updates."
              actionLabel="Send Notification"
              onRun={async () => {
                const data = await api('instant-notifications', { type: 'dispatch' });
                setResults(r => ({ ...r, notifications: data }));
              }}
              result={results.notifications}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Section
              title="Live Status Updates"
              description="Real-time feed of ambulance location, hospital capacity, and case progression."
              actionLabel="Get Live Status"
              onRun={async () => {
                const data = await api('live-status-updates', { emergencyId: 'EMG-001' });
                setResults(r => ({ ...r, liveStatus: data }));
              }}
              result={results.liveStatus}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Section
              title="Basic Real-Time Messaging"
              description="Chat between hospital & ambulance driver for patient details and coordination."
              actionLabel="Send Message"
              onRun={async () => {
                const data = await api('realtime-messaging', { message: 'Patient has chest pain' });
                setResults(r => ({ ...r, messaging: data }));
              }}
              result={results.messaging}
            />
          </Grid>

          {/* Intermediate Features */}
          <Grid item xs={12}>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 2, color: '#f59e0b', mt: 3 }}>
              🟡 Intermediate Features
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Section
              title="Dynamic Route Updates"
              description="Real-time traffic-based rerouting with updated ETA for ambulance and hospital."
              actionLabel="Update Route"
              onRun={async () => {
                const data = await api('dynamic-route-updates', { ambulanceId: 'AMB-032' });
                setResults(r => ({ ...r, routeUpdate: data }));
              }}
              result={results.routeUpdate}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Section
              title="Multi-Stakeholder Coordination Dashboard"
              description="Central dashboard showing live status of all ambulances, patients, and hospitals."
              actionLabel="View Dashboard"
              onRun={async () => {
                const data = await api('coordination-dashboard', {});
                setResults(r => ({ ...r, dashboard: data }));
              }}
              result={results.dashboard}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Section
              title="Multi-User Notification Sync"
              description="Synchronized notifications to family, hospital, ambulance, and emergency services."
              actionLabel="Sync Notifications"
              onRun={async () => {
                const data = await api('multi-user-notification-sync', { emergencyId: 'EMG-001' });
                setResults(r => ({ ...r, notificationSync: data }));
              }}
              result={results.notificationSync}
            />
          </Grid>

          {/* Advanced AI-Enabled Coordination */}
          <Grid item xs={12}>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 2, color: '#ef4444', mt: 3 }}>
              🔴 Advanced AI-Enabled Coordination
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Section
              title="AI-Based Alert Prioritization"
              description="System decides which ambulance to assign and which hospital is most appropriate."
              actionLabel="Prioritize Alert"
              onRun={async () => {
                const data = await api('ai-alert-prioritization', {});
                setResults(r => ({ ...r, alertPriority: data }));
              }}
              result={results.alertPriority}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Section
              title="Predictive Resource Alerting"
              description="Pre-emptive alerts to increase staffing, prepare beds, and position ambulances."
              actionLabel="Generate Alerts"
              onRun={async () => {
                const data = await api('predictive-resource-alerting', {});
                setResults(r => ({ ...r, resourceAlerts: data }));
              }}
              result={results.resourceAlerts}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Section
              title="Automated Escalation Mechanism"
              description="Auto-escalation to backup providers when no response or system failures occur."
              actionLabel="Test Escalation"
              onRun={async () => {
                const data = await api('automated-escalation', { trigger: 'no-response' });
                setResults(r => ({ ...r, escalation: data }));
              }}
              result={results.escalation}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Section
              title="Emergency API Integrations"
              description="API-based communication with government systems, blood banks, and NGO teams."
              actionLabel="Test Integration"
              onRun={async () => {
                const data = await api('emergency-api-integrations', { system: 'government-112' });
                setResults(r => ({ ...r, apiIntegration: data }));
              }}
              result={results.apiIntegration}
            />
          </Grid>
        </Grid>

        <Alert severity="info" sx={{ mt: 3 }}>These are demo responses. Replace with real models/APIs progressively.</Alert>
      </Container>
    </Box>
  );
};

export default AILab;


