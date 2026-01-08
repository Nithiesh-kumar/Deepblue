import React from 'react';

export type Role = 'admin' | 'operator' | 'viewer';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export interface SystemStatus {
  online: boolean;
  lastSync: Date;
  gatewayStatus: 'connected' | 'disconnected' | 'warning';
  batteryLevel: number;
  pendingSyncCount?: number;
}

export interface SensorReading {
  id: string;
  temperature: number;
  humidity: number;
  timestamp: Date;
  location: string;
  status: 'nominal' | 'warning' | 'critical';
}

export interface LogEntry {
  id: string;
  sensorId: string;
  location: string;
  timestamp: Date;
  temperature: number;
  humidity: number;
  status: 'nominal' | 'warning' | 'critical';
  hash: string;
  previousHash: string;
  synced?: number; // 0 for false, 1 for true (using number for easier IDB indexing)
}

export interface Alert {
  id: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  timestamp: Date;
  acknowledged: boolean;
  resolvedAt?: Date;
  synced?: number;
}

export interface StatMetric {
  label: string;
  value: string | number;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  icon?: React.ReactNode;
}

export interface SettingsConfig {
  thresholds: {
    minTemp: number;
    maxTemp: number;
    warningDelayMinutes: number;
  };
  notifications: {
    emailEnabled: boolean;
    smsEnabled: boolean;
    pushEnabled: boolean;
    contactEmail: string;
    contactPhone: string;
  };
  system: {
    gatewayName: string;
    checkIntervalMinutes: number;
    autoSync: boolean;
  };
}

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
}

export interface IntegrationHealth {
  id: string;
  name: string;
  provider: 'twilio' | 'sendgrid' | 'firebase';
  status: 'operational' | 'degraded' | 'maintenance' | 'offline';
  latency: number; // ms
  uptime: number; // percentage
  lastCheck: Date;
}
