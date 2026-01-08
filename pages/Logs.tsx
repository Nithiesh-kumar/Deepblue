import React from 'react';
import { LogDataTable } from '../components/LogDataTable';
import { FileBarChart, AlertOctagon, CheckCircle } from 'lucide-react';
import { useSystemData } from '../hooks/useSystemData';

export const Logs: React.FC = () => {
  const { logs, loading } = useSystemData();
  
  const totalLogs = logs.length;
  const criticalCount = logs.filter(l => l.status === 'critical').length;
  const warningCount = logs.filter(l => l.status === 'warning').length;
  const nominalCount = logs.filter(l => l.status === 'nominal').length;

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Loading Logs...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
           <h1 className="text-2xl font-bold text-slate-900">Data Logs</h1>
           <p className="text-slate-500 mt-1">Historical sensor readings with blockchain-verified integrity.</p>
        </div>
        <div className="text-xs text-slate-400 font-mono">
            Last Sync: {new Date().toLocaleTimeString()}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                <FileBarChart size={24} />
            </div>
            <div>
                <p className="text-sm font-medium text-slate-500">Total Readings</p>
                <h3 className="text-2xl font-bold text-slate-900">{totalLogs}</h3>
            </div>
        </div>
        
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-4">
            <div className="p-3 bg-green-50 text-green-600 rounded-lg">
                <CheckCircle size={24} />
            </div>
            <div>
                <p className="text-sm font-medium text-slate-500">Nominal Readings</p>
                <h3 className="text-2xl font-bold text-slate-900">{nominalCount}</h3>
            </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-4">
            <div className="p-3 bg-red-50 text-red-600 rounded-lg">
                <AlertOctagon size={24} />
            </div>
            <div>
                <p className="text-sm font-medium text-slate-500">Breaches / Warnings</p>
                <h3 className="text-2xl font-bold text-slate-900">{criticalCount + warningCount}</h3>
            </div>
        </div>
      </div>

      {/* Main Data Table */}
      <LogDataTable logs={logs} />
    </div>
  );
};
