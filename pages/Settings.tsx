import React, { useState, useEffect } from 'react';
import { DEFAULT_SETTINGS } from '../constants';
import { SettingsConfig, IntegrationHealth } from '../types';
import { Save, Bell, Thermometer, Shield, RefreshCw, Server, Activity, MessageSquare, Mail, HardDrive, Database, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '../components/Toast';
import { notificationService } from '../services/NotificationService';
import { auditService } from '../services/AuditService';
import { useAuth } from '../contexts/AuthContext';
import { initDB } from '../utils/db';

export const Settings: React.FC = () => {
  const { addToast } = useToast();
  const { user } = useAuth();
  const [config, setConfig] = useState<SettingsConfig>(DEFAULT_SETTINGS);
  const [isSaving, setIsSaving] = useState(false);
  const [activeSection, setActiveSection] = useState<'thresholds' | 'notifications' | 'system' | 'integrations' | 'diagnostics'>('thresholds');
  const [integrations, setIntegrations] = useState<IntegrationHealth[]>([]);
  const [loadingIntegrations, setLoadingIntegrations] = useState(false);
  
  // Diagnostics State
  const [diagStatus, setDiagStatus] = useState({
      db: 'pending',
      storage: 'pending',
      network: 'pending'
  });

  useEffect(() => {
    if (activeSection === 'integrations') {
        loadIntegrations();
    }
    if (activeSection === 'diagnostics') {
        runDiagnostics();
    }
  }, [activeSection]);

  const loadIntegrations = async () => {
      setLoadingIntegrations(true);
      const health = await notificationService.getHealthStatus();
      setIntegrations(health);
      setLoadingIntegrations(false);
  };

  const runDiagnostics = async () => {
      setDiagStatus({ db: 'running', storage: 'running', network: 'running' });
      
      // 1. Check DB
      try {
          await initDB();
          setDiagStatus(prev => ({ ...prev, db: 'success' }));
      } catch (e) {
          setDiagStatus(prev => ({ ...prev, db: 'error' }));
      }

      // 2. Check Storage
      if (navigator.storage && navigator.storage.estimate) {
          try {
              const estimate = await navigator.storage.estimate();
              if (estimate.usage !== undefined) {
                  setDiagStatus(prev => ({ ...prev, storage: 'success' }));
              }
          } catch(e) { setDiagStatus(prev => ({ ...prev, storage: 'error' })); }
      } else {
          setDiagStatus(prev => ({ ...prev, storage: 'success' })); // Assume success if API not present
      }

      // 3. Check Network
      setDiagStatus(prev => ({ ...prev, network: navigator.onLine ? 'success' : 'warning' }));
  };

  const handleSave = () => {
    setIsSaving(true);
    // Simulate API call
    setTimeout(() => {
        setIsSaving(false);
        addToast('success', 'System configuration saved successfully.');
        if (user) auditService.log('SETTINGS_UPDATE', user.id, 'Configuration updated manually', 'warning');
    }, 800);
  };

  const handleTestNotification = async (type: 'sms' | 'email') => {
      addToast('info', `Sending test ${type.toUpperCase()}...`);
      if (type === 'sms') {
          await notificationService.sendTwilioSMS(config.notifications.contactPhone, "Test SMS from Reef-Watch.");
      } else {
          await notificationService.sendEmail(config.notifications.contactEmail, "Test Email", "This is a test notification from Reef-Watch.");
      }
      addToast('success', `Test ${type.toUpperCase()} sent successfully.`);
  };

  const handleGatewayRestart = () => {
    if(confirm("Are you sure you want to restart the gateway? This will interrupt monitoring for 2-3 minutes.")) {
        addToast('info', 'Gateway restart command sent.');
        if (user) auditService.log('GATEWAY_RESTART', user.id, 'Manual gateway restart initiated', 'critical');
    }
  };

  const renderSection = () => {
    switch(activeSection) {
        case 'thresholds':
            return (
                <div className="space-y-6 animate-fade-in">
                    <div className="border-b border-slate-200 pb-4">
                        <h3 className="text-lg font-bold text-slate-800">Temperature Thresholds</h3>
                        <p className="text-slate-500 text-sm">Define safe operating ranges for global monitoring.</p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Min Safe Temperature (°C)</label>
                            <input 
                                type="number" 
                                value={config.thresholds.minTemp}
                                onChange={(e) => setConfig({...config, thresholds: {...config.thresholds, minTemp: parseFloat(e.target.value)}})}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Max Safe Temperature (°C)</label>
                            <input 
                                type="number" 
                                value={config.thresholds.maxTemp}
                                onChange={(e) => setConfig({...config, thresholds: {...config.thresholds, maxTemp: parseFloat(e.target.value)}})}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-slate-700 mb-2">Warning Delay (Minutes)</label>
                            <p className="text-xs text-slate-500 mb-2">Time to wait before triggering an alert after a threshold breach is detected.</p>
                            <input 
                                type="range" 
                                min="0" max="60" step="5"
                                value={config.thresholds.warningDelayMinutes}
                                onChange={(e) => setConfig({...config, thresholds: {...config.thresholds, warningDelayMinutes: parseInt(e.target.value)}})}
                                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                            />
                            <div className="mt-2 text-right font-bold text-brand-600">{config.thresholds.warningDelayMinutes} minutes</div>
                        </div>
                    </div>
                </div>
            );
        case 'notifications':
            return (
                <div className="space-y-6 animate-fade-in">
                    <div className="border-b border-slate-200 pb-4">
                        <h3 className="text-lg font-bold text-slate-800">Notification Preferences</h3>
                        <p className="text-slate-500 text-sm">Manage how and when you receive critical alerts.</p>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                            <div>
                                <h4 className="font-medium text-slate-900">Email Notifications</h4>
                                <p className="text-xs text-slate-500">Receive alerts via email.</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" checked={config.notifications.emailEnabled} onChange={(e) => setConfig({...config, notifications: {...config.notifications, emailEnabled: e.target.checked}})} className="sr-only peer" />
                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600"></div>
                            </label>
                        </div>
                         {config.notifications.emailEnabled && (
                            <div className="ml-4 pl-4 border-l-2 border-slate-200">
                                <label className="block text-sm font-medium text-slate-700 mb-1">Primary Email</label>
                                <div className="flex space-x-2">
                                    <input 
                                        type="email" 
                                        value={config.notifications.contactEmail}
                                        onChange={(e) => setConfig({...config, notifications: {...config.notifications, contactEmail: e.target.value}})}
                                        className="w-full max-w-md px-3 py-2 border border-slate-300 rounded-lg text-sm"
                                    />
                                    <button onClick={() => handleTestNotification('email')} className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600">
                                        <Mail size={16} />
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                            <div>
                                <h4 className="font-medium text-slate-900">SMS Alerts</h4>
                                <p className="text-xs text-slate-500">Receive critical breaches via text message.</p>
                            </div>
                             <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" checked={config.notifications.smsEnabled} onChange={(e) => setConfig({...config, notifications: {...config.notifications, smsEnabled: e.target.checked}})} className="sr-only peer" />
                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600"></div>
                            </label>
                        </div>
                        {config.notifications.smsEnabled && (
                            <div className="ml-4 pl-4 border-l-2 border-slate-200">
                                <label className="block text-sm font-medium text-slate-700 mb-1">Emergency Phone</label>
                                <div className="flex space-x-2">
                                    <input 
                                        type="tel" 
                                        value={config.notifications.contactPhone}
                                        onChange={(e) => setConfig({...config, notifications: {...config.notifications, contactPhone: e.target.value}})}
                                        className="w-full max-w-md px-3 py-2 border border-slate-300 rounded-lg text-sm"
                                    />
                                     <button onClick={() => handleTestNotification('sms')} className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600">
                                        <MessageSquare size={16} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            );
        case 'integrations':
            return (
                <div className="space-y-6 animate-fade-in">
                    <div className="border-b border-slate-200 pb-4 flex justify-between items-center">
                        <div>
                            <h3 className="text-lg font-bold text-slate-800">External Integrations</h3>
                            <p className="text-slate-500 text-sm">Monitor status of connected APIs and Services.</p>
                        </div>
                        <button onClick={loadIntegrations} className="p-2 text-slate-500 hover:text-brand-600 hover:bg-brand-50 rounded-full transition-colors">
                            <RefreshCw size={18} className={loadingIntegrations ? "animate-spin" : ""} />
                        </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        {loadingIntegrations ? (
                            <div className="text-center py-8 text-slate-400">Checking service health...</div>
                        ) : (
                            integrations.map((service) => (
                                <div key={service.id} className="bg-white border border-slate-200 rounded-lg p-4 flex items-center justify-between shadow-sm">
                                    <div className="flex items-center space-x-4">
                                        <div className={`p-3 rounded-full ${
                                            service.status === 'operational' ? 'bg-green-100 text-green-600' : 
                                            service.status === 'degraded' ? 'bg-orange-100 text-orange-600' : 'bg-red-100 text-red-600'
                                        }`}>
                                            <Server size={20} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-slate-800">{service.name}</h4>
                                            <div className="flex items-center space-x-3 text-xs text-slate-500 mt-1">
                                                <span className="capitalize flex items-center gap-1">
                                                    <div className={`w-2 h-2 rounded-full ${
                                                        service.status === 'operational' ? 'bg-green-500' : 
                                                        service.status === 'degraded' ? 'bg-orange-500' : 'bg-red-500'
                                                    }`} />
                                                    {service.status}
                                                </span>
                                                <span>•</span>
                                                <span>Uptime: {service.uptime}%</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="flex items-center justify-end space-x-1 text-sm font-mono text-slate-600">
                                            <Activity size={14} />
                                            <span>{service.latency}ms</span>
                                        </div>
                                        <p className="text-[10px] text-slate-400 mt-1">
                                            Last checked: {service.lastCheck.toLocaleTimeString()}
                                        </p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            );
        case 'diagnostics':
            return (
                <div className="space-y-6 animate-fade-in">
                    <div className="border-b border-slate-200 pb-4 flex justify-between items-center">
                         <div>
                            <h3 className="text-lg font-bold text-slate-800">System Diagnostics</h3>
                            <p className="text-slate-500 text-sm">Run self-checks for system health and integrity.</p>
                        </div>
                        <button onClick={runDiagnostics} className="px-3 py-1.5 bg-brand-50 text-brand-700 rounded-lg text-sm font-medium hover:bg-brand-100 transition-colors">
                            Run All Checks
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col items-center text-center">
                            <div className="p-3 bg-white rounded-full shadow-sm mb-3 text-brand-600">
                                <Database size={24} />
                            </div>
                            <h4 className="font-bold text-slate-800">Local Database</h4>
                            <div className="mt-2 text-sm">
                                {diagStatus.db === 'running' ? <span className="text-slate-500">Checking...</span> : 
                                 diagStatus.db === 'success' ? <span className="text-green-600 flex items-center justify-center gap-1"><CheckCircle size={14}/> Operational</span> :
                                 diagStatus.db === 'error' ? <span className="text-red-600 flex items-center justify-center gap-1"><XCircle size={14}/> Error</span> : <span className="text-slate-400">Pending</span>}
                            </div>
                        </div>

                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col items-center text-center">
                            <div className="p-3 bg-white rounded-full shadow-sm mb-3 text-blue-600">
                                <HardDrive size={24} />
                            </div>
                            <h4 className="font-bold text-slate-800">Storage Quota</h4>
                            <div className="mt-2 text-sm">
                                {diagStatus.storage === 'running' ? <span className="text-slate-500">Checking...</span> : 
                                 diagStatus.storage === 'success' ? <span className="text-green-600 flex items-center justify-center gap-1"><CheckCircle size={14}/> Available</span> :
                                 diagStatus.storage === 'error' ? <span className="text-red-600 flex items-center justify-center gap-1"><XCircle size={14}/> Full/Error</span> : <span className="text-slate-400">Pending</span>}
                            </div>
                        </div>

                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col items-center text-center">
                            <div className="p-3 bg-white rounded-full shadow-sm mb-3 text-purple-600">
                                <Activity size={24} />
                            </div>
                            <h4 className="font-bold text-slate-800">Network Reachability</h4>
                            <div className="mt-2 text-sm">
                                {diagStatus.network === 'running' ? <span className="text-slate-500">Pinging...</span> : 
                                 diagStatus.network === 'success' ? <span className="text-green-600 flex items-center justify-center gap-1"><CheckCircle size={14}/> Connected</span> :
                                 diagStatus.network === 'warning' ? <span className="text-orange-600 flex items-center justify-center gap-1"><Activity size={14}/> Offline</span> : <span className="text-slate-400">Pending</span>}
                            </div>
                        </div>
                    </div>
                </div>
            );
        case 'system':
            return (
                 <div className="space-y-6 animate-fade-in">
                    <div className="border-b border-slate-200 pb-4">
                        <h3 className="text-lg font-bold text-slate-800">System Configuration</h3>
                        <p className="text-slate-500 text-sm">Gateway and device management.</p>
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Gateway Identifier</label>
                            <input 
                                type="text" 
                                value={config.system.gatewayName}
                                onChange={(e) => setConfig({...config, system: {...config.system, gatewayName: e.target.value}})}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 font-mono text-sm"
                            />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Sync Interval (Minutes)</label>
                            <select 
                                value={config.system.checkIntervalMinutes}
                                onChange={(e) => setConfig({...config, system: {...config.system, checkIntervalMinutes: parseInt(e.target.value)}})}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                            >
                                <option value="1">1 Minute (High Power Usage)</option>
                                <option value="5">5 Minutes (Recommended)</option>
                                <option value="15">15 Minutes</option>
                                <option value="60">60 Minutes</option>
                            </select>
                        </div>

                        <div className="pt-4 border-t border-slate-200">
                             <h4 className="font-medium text-slate-900 mb-3">Device Maintenance</h4>
                             <button 
                                onClick={handleGatewayRestart}
                                className="flex items-center space-x-2 px-4 py-2 border border-red-200 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
                             >
                                <RefreshCw size={16} />
                                <span>Restart Gateway</span>
                             </button>
                        </div>
                    </div>
                 </div>
            );
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Sidebar Navigation */}
      <div className="w-full lg:w-64 flex-shrink-0">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Settings</h1>
        <nav className="flex lg:flex-col space-x-2 lg:space-x-0 lg:space-y-1 bg-white p-2 rounded-xl border border-slate-200 lg:bg-transparent lg:border-0 lg:p-0 overflow-x-auto">
            <button 
                onClick={() => setActiveSection('thresholds')}
                className={`flex-1 lg:flex-none flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${activeSection === 'thresholds' ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100'}`}
            >
                <Thermometer size={18} />
                <span>Thresholds</span>
            </button>
            <button 
                onClick={() => setActiveSection('notifications')}
                className={`flex-1 lg:flex-none flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${activeSection === 'notifications' ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100'}`}
            >
                <Bell size={18} />
                <span>Notifications</span>
            </button>
            <button 
                onClick={() => setActiveSection('integrations')}
                className={`flex-1 lg:flex-none flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${activeSection === 'integrations' ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100'}`}
            >
                <Server size={18} />
                <span>Integrations</span>
            </button>
            <button 
                onClick={() => setActiveSection('diagnostics')}
                className={`flex-1 lg:flex-none flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${activeSection === 'diagnostics' ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100'}`}
            >
                <Activity size={18} />
                <span>System Health</span>
            </button>
            <button 
                onClick={() => setActiveSection('system')}
                className={`flex-1 lg:flex-none flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${activeSection === 'system' ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100'}`}
            >
                <Shield size={18} />
                <span>System</span>
            </button>
        </nav>
      </div>

      {/* Main Content Area */}
      <div className="flex-1">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 min-h-[500px]">
            {renderSection()}

            {activeSection !== 'diagnostics' && (
                <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end">
                    <button 
                        onClick={handleSave}
                        disabled={isSaving}
                        className="flex items-center space-x-2 px-6 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-medium transition-colors disabled:opacity-70 disabled:cursor-wait"
                    >
                        <Save size={18} />
                        <span>{isSaving ? 'Saving Changes...' : 'Save Configuration'}</span>
                    </button>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};
