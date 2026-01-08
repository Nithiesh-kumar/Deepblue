import { Alert, LogEntry, SensorReading, SettingsConfig, SystemStatus } from './types';

export const MOCK_SYSTEM_STATUS: SystemStatus = {
  online: true,
  lastSync: new Date(),
  gatewayStatus: 'connected',
  batteryLevel: 85,
};

export const MOCK_SENSORS: SensorReading[] = [
  {
    id: 'S-001',
    location: 'Zone A - Cold Storage',
    temperature: 3.2,
    humidity: 45,
    timestamp: new Date(),
    status: 'nominal',
  },
  {
    id: 'S-002',
    location: 'Zone B - Transit',
    temperature: 8.4,
    humidity: 50,
    timestamp: new Date(),
    status: 'warning',
  },
  {
    id: 'S-003',
    location: 'Zone C - Deep Freeze',
    temperature: -18.4,
    humidity: 30,
    timestamp: new Date(),
    status: 'nominal',
  },
];

export const MOCK_ALERTS: Alert[] = [
  {
    id: 'A-101',
    severity: 'high',
    message: 'Temperature breach in Zone B (> 8.0°C)',
    timestamp: new Date(Date.now() - 1000 * 60 * 15), // 15 mins ago
    acknowledged: false,
  },
  {
    id: 'A-102',
    severity: 'low',
    message: 'Gateway battery low (15%)',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    acknowledged: true,
    resolvedAt: new Date(Date.now() - 1000 * 60 * 30),
  },
  {
    id: 'A-103',
    severity: 'critical',
    message: 'Sensor S-004 Connection Lost',
    timestamp: new Date(Date.now() - 1000 * 60 * 45),
    acknowledged: false,
  },
  {
    id: 'A-104',
    severity: 'medium',
    message: 'Door open detected Zone C > 5 mins',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5),
    acknowledged: true,
    resolvedAt: new Date(Date.now() - 1000 * 60 * 60 * 4),
  }
];

export const DEFAULT_SETTINGS: SettingsConfig = {
  thresholds: {
    minTemp: 2.0,
    maxTemp: 8.0,
    warningDelayMinutes: 15,
  },
  notifications: {
    emailEnabled: true,
    smsEnabled: true,
    pushEnabled: false,
    contactEmail: 'admin@reefwatch.com',
    contactPhone: '+1 (555) 0123-4567',
  },
  system: {
    gatewayName: 'RW-Gateway-01',
    checkIntervalMinutes: 5,
    autoSync: true,
  },
};

// Generate Mock Logs
export const MOCK_LOGS: LogEntry[] = Array.from({ length: 50 }).map((_, i) => {
  // Simulate some random data with occasional breaches
  const isBreach = Math.random() > 0.85;
  const tempBase = i % 3 === 2 ? -18 : 4; // Deep freeze or standard cold chain
  const temp = isBreach 
    ? (tempBase === 4 ? 9 + Math.random() * 2 : -10 + Math.random() * 2) 
    : tempBase + (Math.random() * 2 - 1);
  
  const status = (temp > 8 || (tempBase === -18 && temp > -15)) ? 'critical' 
    : (temp > 6 || (tempBase === -18 && temp > -16)) ? 'warning' 
    : 'nominal';

  return {
    id: `LOG-${1000 + i}`,
    sensorId: i % 3 === 0 ? 'S-001' : i % 3 === 1 ? 'S-002' : 'S-003',
    location: i % 3 === 0 ? 'Zone A' : i % 3 === 1 ? 'Zone B' : 'Zone C',
    timestamp: new Date(Date.now() - i * 1000 * 60 * 30), // every 30 mins
    temperature: parseFloat(temp.toFixed(1)),
    humidity: Math.floor(45 + Math.random() * 10),
    status: status as 'nominal' | 'warning' | 'critical',
    hash: '00000000000000000000000000000000', // Placeholder hash
    previousHash: '00000000000000000000000000000000' // Placeholder hash
  };
});

// Mock Data for Charts
export const CHART_DATA_1H = [
  { time: '10:00', temp: 3.2 },
  { time: '10:10', temp: 3.3 },
  { time: '10:20', temp: 3.5 },
  { time: '10:30', temp: 3.8 },
  { time: '10:40', temp: 3.6 },
  { time: '10:50', temp: 3.4 },
  { time: '11:00', temp: 3.2 },
];

export const CHART_DATA_24H = [
  { time: '00:00', temp: 3.2 },
  { time: '04:00', temp: 3.0 },
  { time: '08:00', temp: 3.5 },
  { time: '12:00', temp: 5.8 }, // Spike
  { time: '16:00', temp: 4.2 },
  { time: '20:00', temp: 3.8 },
  { time: '23:59', temp: 3.4 },
];

export const CHART_DATA_7D = [
  { time: 'Mon', temp: 3.5 },
  { time: 'Tue', temp: 3.8 },
  { time: 'Wed', temp: 4.1 },
  { time: 'Thu', temp: 3.2 },
  { time: 'Fri', temp: 3.6 },
  { time: 'Sat', temp: 5.2 },
  { time: 'Sun', temp: 4.0 },
];