import { useState, useEffect } from 'react';
import { db } from '../services/DatabaseService';
import { LogEntry, Alert, SensorReading, SystemStatus } from '../types';

export const useSystemData = () => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [sensors, setSensors] = useState<SensorReading[]>([]);
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    const [fetchedLogs, fetchedAlerts, fetchedSensors, fetchedStatus] = await Promise.all([
      db.getLogs(),
      db.getAlerts(),
      db.getSensors(),
      db.getSystemStatus()
    ]);
    
    setLogs(fetchedLogs);
    setAlerts(fetchedAlerts);
    setSensors(fetchedSensors);
    setSystemStatus(fetchedStatus);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
    // Subscribe to real-time updates from the "backend"
    const unsubscribe = db.subscribe(() => {
      fetchData();
    });
    return unsubscribe;
  }, []);

  return {
    logs,
    alerts,
    sensors,
    systemStatus,
    loading,
    refresh: fetchData,
    acknowledgeAlert: (id: string) => db.acknowledgeAlert(id),
    submitReading: (sensorId: string, loc: string, temp: number, hum: number) => db.submitReading(sensorId, loc, temp, hum)
  };
};
