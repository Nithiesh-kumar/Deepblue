import React from 'react';
import { StatCard } from '../components/StatCard';
import { TemperatureWidget } from '../components/TemperatureWidget';
import { TrendChart } from '../components/TrendChart';
import { AlertCircle, Box, Clock, ShieldCheck, Sparkles, AlertTriangle } from 'lucide-react';
import { useSystemData } from '../hooks/useSystemData';
import { useToast } from '../components/Toast';

export const Dashboard: React.FC = () => {
  const { sensors, alerts, loading, acknowledgeAlert } = useSystemData();
  const { addToast } = useToast();
  
  const activeAlerts = alerts.filter(a => !a.acknowledged);
  const criticalAlert = activeAlerts.find(a => a.severity === 'critical' || a.severity === 'high');
  const recentAlerts = alerts.slice(0, 5);

  const handleAcknowledge = async (id: string) => {
    await acknowledgeAlert(id);
    addToast('success', 'Alert acknowledged.');
  };

  if (loading) {
     return <div className="p-10 text-center text-slate-500">Loading Dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Critical Breach Alert Banner */}
      {criticalAlert && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg shadow-sm flex items-start space-x-3 animate-fade-in">
          <AlertTriangle className="text-red-600 flex-shrink-0 mt-0.5" size={24} />
          <div>
            <h3 className="text-red-800 font-bold">Critical Alert Detected</h3>
            <p className="text-red-700 text-sm mt-1">
              {criticalAlert.message}. Immediate action required.
            </p>
            <button 
                onClick={() => handleAcknowledge(criticalAlert.id)}
                className="mt-2 text-xs font-bold text-red-600 bg-red-100 hover:bg-red-200 px-3 py-1.5 rounded-md transition-colors uppercase tracking-wide"
            >
              Acknowledge Alert
            </button>
          </div>
        </div>
      )}

      {/* AI Insight Banner */}
      <div className="bg-gradient-to-r from-indigo-600 to-blue-600 rounded-xl p-6 text-white shadow-lg flex items-start space-x-4">
        <div className="p-3 bg-white/20 rounded-lg backdrop-blur-sm">
            <Sparkles className="text-yellow-300" size={24} />
        </div>
        <div>
            <h3 className="font-bold text-lg">AI Anomaly Detection Active</h3>
            <p className="text-indigo-100 text-sm mt-1 max-w-2xl">
                Reef-Watch AI analysis indicates a potential cooling coil failure in Zone B within the next 48 hours based on micro-fluctuations in temperature stability.
            </p>
        </div>
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          label="Active Sensors" 
          value={sensors.length} 
          icon={<Box size={20} />} 
        />
        <StatCard 
          label="Active Alerts" 
          value={activeAlerts.length} 
          trend={activeAlerts.length > 0 ? "up" : "neutral"} 
          trendValue={activeAlerts.length.toString()} 
          icon={<AlertCircle size={20} className={activeAlerts.length > 0 ? "text-orange-500" : "text-slate-400"} />} 
        />
        <StatCard 
          label="System Uptime" 
          value="99.9%" 
          trend="neutral"
          trendValue="Stable"
          icon={<Clock size={20} />} 
        />
        <StatCard 
          label="Compliance Score" 
          value="98/100" 
          trend="up"
          trendValue="+2"
          icon={<ShieldCheck size={20} className="text-green-500" />} 
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col: Sensor Widgets & Chart */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800">Live Zone Monitoring</h2>
            <button className="text-sm text-brand-600 font-medium hover:underline">View All Zones</button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sensors.map(sensor => (
                <TemperatureWidget key={sensor.id} sensor={sensor} />
            ))}
          </div>

          {/* Interactive Trend Chart */}
          <TrendChart title="Zone B Analysis" sensorName="S-002 (Transit)" />
        </div>

        {/* Right Col: Recent Activity/Alerts */}
        <div className="space-y-6">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col h-full">
                <div className="p-5 border-b border-slate-100">
                    <h2 className="text-lg font-bold text-slate-800">Recent Alerts</h2>
                </div>
                <div className="p-5 space-y-4 flex-1 overflow-y-auto max-h-[600px]">
                    {recentAlerts.length === 0 ? (
                        <div className="text-center text-slate-400 py-4">No recent alerts.</div>
                    ) : (
                        recentAlerts.map(alert => (
                         <div key={alert.id} className={`flex space-x-3 p-3 rounded-lg border ${
                             alert.severity === 'high' || alert.severity === 'critical' 
                             ? 'bg-red-50 border-red-100' 
                             : 'bg-orange-50 border-orange-100'
                         }`}>
                            <div className="flex-shrink-0 mt-0.5">
                                <AlertCircle size={18} className={alert.severity === 'high' || alert.severity === 'critical' ? 'text-red-500' : 'text-orange-500'} />
                            </div>
                            <div>
                                <p className={`text-sm font-semibold ${alert.severity === 'high' || alert.severity === 'critical' ? 'text-red-900' : 'text-orange-900'}`}>
                                    {alert.severity === 'high' || alert.severity === 'critical' ? 'Critical Breach' : 'Warning'}
                                </p>
                                <p className={`text-xs mt-1 ${alert.severity === 'high' || alert.severity === 'critical' ? 'text-red-700' : 'text-orange-700'}`}>
                                    {alert.message}
                                </p>
                                <p className="text-xs text-slate-400 mt-2">
                                    {alert.timestamp.toLocaleTimeString()}
                                </p>
                            </div>
                        </div>
                    )))}

                     <div className="flex space-x-3 p-3 bg-slate-50 rounded-lg border border-slate-100 opacity-60">
                        <div className="flex-shrink-0 mt-0.5">
                            <ShieldCheck size={18} className="text-slate-500" />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-slate-700">System Sync Complete</p>
                            <p className="text-xs text-slate-500 mt-1">All offline logs uploaded successfully.</p>
                            <p className="text-xs text-slate-400 mt-2">2 hours ago</p>
                        </div>
                    </div>
                </div>
                <div className="p-4 border-t border-slate-100 bg-slate-50 rounded-b-xl">
                    <button className="w-full py-2 text-sm text-center text-slate-600 hover:text-brand-600 font-medium">
                        View All Activity Log
                    </button>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};
