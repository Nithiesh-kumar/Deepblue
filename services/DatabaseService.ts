import { LogEntry, Alert, SensorReading, SettingsConfig, SystemStatus } from '../types';
import { MOCK_LOGS, MOCK_ALERTS, MOCK_SENSORS, DEFAULT_SETTINGS, MOCK_SYSTEM_STATUS } from '../constants';
import { generateHash, createLogString } from '../utils/crypto';
import { notificationService } from './NotificationService';
import { saveItem, saveItems, getAllItems, getUnsyncedItems } from '../utils/db';

// Simulated Backend Database and Logic Layer with Offline Capabilities
class DatabaseService {
  private logs: LogEntry[] = [];
  private alerts: Alert[] = [];
  private sensors: SensorReading[] = [];
  private settings: SettingsConfig = DEFAULT_SETTINGS;
  private systemStatus: SystemStatus = { ...MOCK_SYSTEM_STATUS, pendingSyncCount: 0 };
  private listeners: (() => void)[] = [];
  private isSyncing = false;

  constructor() {
    this.initializeData();
    this.setupNetworkListeners();
  }

  private setupNetworkListeners() {
    window.addEventListener('online', () => {
      this.updateOnlineStatus(true);
      this.syncPendingData();
    });
    window.addEventListener('offline', () => {
      this.updateOnlineStatus(false);
    });
  }

  private updateOnlineStatus(isOnline: boolean) {
    this.systemStatus = { ...this.systemStatus, online: isOnline };
    this.notifyListeners();
  }

  private async initializeData() {
    try {
      // 1. Try to load from IndexedDB (Local First)
      const localLogs = await getAllItems<LogEntry>('logs');
      const localAlerts = await getAllItems<Alert>('alerts');

      if (localLogs.length > 0) {
        this.logs = localLogs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
      } else {
        // Seed initial data if DB is empty
        this.seedInitialData();
      }

      if (localAlerts.length > 0) {
        this.alerts = localAlerts.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
      } else {
         // Alerts seeding handled in seedInitialData if needed, currently reusing mock logic slightly diff
         if(this.logs.length === 0) { // Only if completely empty
             // Seed alerts logic if needed
         }
         // For this demo, we merge mock alerts if DB empty
         if(localAlerts.length === 0) {
            const seedAlerts = MOCK_ALERTS.map(a => ({...a, synced: 1})); // Assume seed data is synced
            await saveItems('alerts', seedAlerts);
            this.alerts = seedAlerts;
         }
      }

      this.sensors = [...MOCK_SENSORS]; // Sensors state is ephemeral for this demo, usually would also be DB
      
      // Calculate pending sync count
      this.updatePendingSyncCount();

    } catch (e) {
      console.error("Failed to initialize DB, falling back to memory", e);
      this.seedInitialData();
    }

    this.notifyListeners();
  }

  private async seedInitialData() {
    let prevHash = '0000000000000000000000000000000000000000000000000000000000000000';
    
    const seededLogs = MOCK_LOGS.map(log => {
      const mockHash = `hash-${log.id}-${prevHash.substring(0, 8)}`;
      const entry: LogEntry = { ...log, previousHash: prevHash, hash: mockHash, synced: 1 };
      prevHash = mockHash;
      return entry;
    });

    this.logs = seededLogs;
    // Save to IndexedDB
    await saveItems('logs', seededLogs);
  }

  private async updatePendingSyncCount() {
    const unsyncedLogs = await getUnsyncedItems('logs');
    const unsyncedAlerts = await getUnsyncedItems('alerts');
    this.systemStatus.pendingSyncCount = unsyncedLogs.length + unsyncedAlerts.length;
    this.notifyListeners();
  }

  // --- Synchronization Logic ---

  public async syncPendingData() {
    if (!navigator.onLine || this.isSyncing) return;

    this.isSyncing = true;
    this.notifyListeners();

    try {
        const unsyncedLogs = await getUnsyncedItems<LogEntry>('logs');
        const unsyncedAlerts = await getUnsyncedItems<Alert>('alerts');
        
        console.log(`[Sync] Starting sync: ${unsyncedLogs.length} logs, ${unsyncedAlerts.length} alerts.`);

        // Simulate Network Upload Delay
        if (unsyncedLogs.length > 0 || unsyncedAlerts.length > 0) {
            await new Promise(resolve => setTimeout(resolve, 2000));
        }

        // Mark as synced
        for (const log of unsyncedLogs) {
            log.synced = 1;
            await saveItem('logs', log);
            // Update in-memory
            const idx = this.logs.findIndex(l => l.id === log.id);
            if(idx !== -1) this.logs[idx].synced = 1;
        }

        for (const alert of unsyncedAlerts) {
            alert.synced = 1;
            await saveItem('alerts', alert);
            const idx = this.alerts.findIndex(a => a.id === alert.id);
            if(idx !== -1) this.alerts[idx].synced = 1;
        }
        
        this.systemStatus.lastSync = new Date();
        this.updatePendingSyncCount();
        console.log(`[Sync] Sync complete.`);

    } catch (error) {
        console.error("Sync failed", error);
    } finally {
        this.isSyncing = false;
        this.notifyListeners();
    }
  }

  // --- API Endpoint Simulations ---

  public async getLogs(filter?: { sensorId?: string; status?: string }): Promise<LogEntry[]> {
    let result = [...this.logs];
    if (filter?.sensorId) result = result.filter(l => l.sensorId === filter.sensorId);
    if (filter?.status && filter.status !== 'all') result = result.filter(l => l.status === filter.status);
    return result.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  public async getAlerts(activeOnly: boolean = false): Promise<Alert[]> {
    let result = [...this.alerts];
    if (activeOnly) result = result.filter(a => !a.acknowledged);
    return result.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  public async getSensors(): Promise<SensorReading[]> {
    return [...this.sensors];
  }

  public async getSystemStatus(): Promise<SystemStatus> {
    return { ...this.systemStatus, online: navigator.onLine };
  }

  public async getSettings(): Promise<SettingsConfig> {
    return { ...this.settings };
  }

  // --- Core Backend Logic with Offline Support ---
  
  public async submitReading(sensorId: string, location: string, temperature: number, humidity: number): Promise<void> {
    // 1. Breach Detection Logic
    const { minTemp, maxTemp } = this.settings.thresholds;
    let status: 'nominal' | 'warning' | 'critical' = 'nominal';
    
    if (temperature > maxTemp + 2 || temperature < minTemp - 2) {
      status = 'critical';
    } else if (temperature > maxTemp || temperature < minTemp) {
      status = 'warning';
    }

    // 2. Update Active Sensor State (Ephemeral)
    const existingSensorIndex = this.sensors.findIndex(s => s.id === sensorId);
    const newSensorData: SensorReading = {
      id: sensorId,
      location,
      temperature,
      humidity,
      timestamp: new Date(),
      status
    };

    if (existingSensorIndex >= 0) {
      this.sensors[existingSensorIndex] = newSensorData;
    } else {
      this.sensors.push(newSensorData);
    }

    // 3. Generate Alert if needed
    if (status !== 'nominal') {
      const severity = status === 'critical' ? 'critical' : 'medium';
      const alertMsg = `Temperature ${status === 'critical' ? 'BREACH' : 'Warning'} on ${sensorId}: ${temperature.toFixed(1)}°C`;
      
      const hasActiveAlert = this.alerts.some(a => 
        !a.acknowledged && a.message.includes(sensorId) && a.severity === severity
      );

      if (!hasActiveAlert) {
        this.addAlert({
          severity,
          message: alertMsg,
          acknowledged: false,
        });
      }
    }

    // 4. Hash Chain Integration & Storage
    const lastLog = this.logs[0]; // Sorted desc, so 0 is latest
    const previousHash = lastLog ? lastLog.hash : '0000000000000000000000000000000000000000000000000000000000000000';
    const logId = `LOG-${Date.now()}`;
    const timestamp = new Date();

    const rawString = createLogString(logId, timestamp, sensorId, temperature, previousHash);
    const hash = await generateHash(rawString);

    // Determines if we can sync immediately or not
    const isOnline = navigator.onLine;

    const newLog: LogEntry = {
      id: logId,
      sensorId,
      location,
      timestamp,
      temperature,
      humidity,
      status,
      hash,
      previousHash,
      synced: 0 // Default to unsynced
    };

    // Save to Local DB
    await saveItem('logs', newLog);
    
    // Update Memory
    this.logs.unshift(newLog); // Add to top
    this.updatePendingSyncCount();

    // Trigger Sync if online
    if (isOnline) {
        this.syncPendingData();
    }
  }

  // --- Helper Actions ---

  public async acknowledgeAlert(alertId: string): Promise<void> {
    const alertIndex = this.alerts.findIndex(a => a.id === alertId);
    if (alertIndex !== -1) {
        const updatedAlert = { ...this.alerts[alertIndex], acknowledged: true, resolvedAt: new Date(), synced: 0 };
        this.alerts[alertIndex] = updatedAlert;
        
        await saveItem('alerts', updatedAlert);
        this.updatePendingSyncCount();
        
        if (navigator.onLine) {
            this.syncPendingData();
        }
    }
    this.notifyListeners();
  }

  private async addAlert(alertData: Omit<Alert, 'id' | 'timestamp'>) {
    const newAlert: Alert = {
      id: `A-${Date.now()}`,
      timestamp: new Date(),
      synced: 0,
      ...alertData
    };
    
    await saveItem('alerts', newAlert);
    this.alerts.unshift(newAlert);
    
    this.updatePendingSyncCount();
    
    // Attempt dispatch
    if(navigator.onLine) {
         notificationService.dispatchAlert(newAlert, this.settings);
         this.syncPendingData();
    }

    this.notifyListeners();
  }

  // --- Real-time Subscriptions (simulating WebSockets) ---

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(l => l());
  }
}

export const db = new DatabaseService();
