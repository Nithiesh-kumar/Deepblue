import React, { useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle, Clock, Check, Archive, Filter } from 'lucide-react';
import { useToast } from '../components/Toast';
import { useSystemData } from '../hooks/useSystemData';

export const Alerts: React.FC = () => {
  const { addToast } = useToast();
  const { alerts, acknowledgeAlert, loading } = useSystemData();
  const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');

  const activeAlerts = alerts.filter(a => !a.acknowledged);
  const historyAlerts = alerts.filter(a => a.acknowledged);

  const displayAlerts = activeTab === 'active' ? activeAlerts : historyAlerts;

  const handleAcknowledge = async (id: string) => {
    await acknowledgeAlert(id);
    addToast('success', 'Alert acknowledged and moved to history.');
  };

  const getSeverityStyles = (severity: string) => {
    switch(severity) {
      case 'critical': return 'bg-red-50 border-red-200 text-red-700';
      case 'high': return 'bg-orange-50 border-orange-200 text-orange-700';
      case 'medium': return 'bg-yellow-50 border-yellow-200 text-yellow-700';
      default: return 'bg-slate-50 border-slate-200 text-slate-700';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch(severity) {
      case 'critical': return <AlertCircle className="text-red-600" size={20} />;
      case 'high': return <AlertTriangle className="text-orange-600" size={20} />;
      default: return <Clock className="text-slate-500" size={20} />;
    }
  };

  if (loading) {
      return <div className="p-10 text-center text-slate-500">Loading Alerts...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Alert Management</h1>
          <p className="text-slate-500 mt-1">Monitor active incidents and view historical resolution logs.</p>
        </div>
        <div className="flex space-x-2">
            <div className="bg-red-100 px-4 py-2 rounded-lg flex flex-col items-center">
                <span className="text-xs font-bold text-red-600 uppercase">Critical</span>
                <span className="text-xl font-bold text-red-800">{activeAlerts.filter(a => a.severity === 'critical' || a.severity === 'high').length}</span>
            </div>
            <div className="bg-white border border-slate-200 px-4 py-2 rounded-lg flex flex-col items-center">
                <span className="text-xs font-bold text-slate-500 uppercase">Active</span>
                <span className="text-xl font-bold text-slate-800">{activeAlerts.length}</span>
            </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-8">
          <button
            onClick={() => setActiveTab('active')}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'active'
                ? 'border-brand-600 text-brand-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            Active Incidents
            {activeAlerts.length > 0 && (
              <span className="ml-2 bg-brand-100 text-brand-600 py-0.5 px-2.5 rounded-full text-xs">
                {activeAlerts.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'history'
                ? 'border-brand-600 text-brand-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            Resolution History
          </button>
        </nav>
      </div>

      {/* Filter / Toolbar */}
      <div className="flex justify-end">
        <button className="flex items-center space-x-2 text-sm text-slate-600 hover:text-brand-600">
            <Filter size={16} />
            <span>Filter by Severity</span>
        </button>
      </div>

      {/* Alert List */}
      <div className="space-y-4">
        {displayAlerts.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-slate-200 border-dashed">
            <div className="mx-auto w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mb-3">
                {activeTab === 'active' ? <CheckCircle className="text-green-500" /> : <Archive className="text-slate-400" />}
            </div>
            <h3 className="text-lg font-medium text-slate-900">No {activeTab} alerts</h3>
            <p className="text-slate-500 mt-1">
                {activeTab === 'active' ? "All systems are operational." : "No historical alerts found in this period."}
            </p>
          </div>
        ) : (
          displayAlerts.map((alert) => (
            <div 
              key={alert.id} 
              className={`p-5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:shadow-md ${
                  activeTab === 'active' ? 'bg-white border-slate-200' : 'bg-slate-50 border-slate-200 opacity-80'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`p-2 rounded-lg ${getSeverityStyles(alert.severity)} bg-opacity-20 border-0`}>
                  {getSeverityIcon(alert.severity)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">{alert.message}</h3>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border ${getSeverityStyles(alert.severity)}`}>
                        {alert.severity}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 mt-1">
                    Detected: {alert.timestamp.toLocaleTimeString()}
                  </p>
                  {alert.resolvedAt && (
                    <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                        <CheckCircle size={12} />
                        Resolved: {alert.resolvedAt.toLocaleString()}
                    </p>
                  )}
                </div>
              </div>

              {activeTab === 'active' && (
                <div className="flex-shrink-0">
                  <button 
                    onClick={() => handleAcknowledge(alert.id)}
                    className="flex items-center space-x-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-sm font-medium transition-colors shadow-sm"
                  >
                    <Check size={16} />
                    <span>Acknowledge</span>
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
