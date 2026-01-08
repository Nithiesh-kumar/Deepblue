import React, { useState } from 'react';
import { LogEntry } from '../types';
import { Download, Search, ChevronLeft, ChevronRight, Filter } from 'lucide-react';

interface LogDataTableProps {
  logs: LogEntry[];
}

export const LogDataTable: React.FC<LogDataTableProps> = ({ logs }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'nominal' | 'warning' | 'critical'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Filter Logic
  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.location.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          log.sensorId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || log.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Pagination Logic
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentLogs = filteredLogs.slice(startIndex, startIndex + itemsPerPage);

  const handleExport = () => {
    alert("Exporting data to CSV...");
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'critical':
        return <span className="px-2 py-1 text-xs font-bold rounded-full bg-red-100 text-red-700 uppercase tracking-wide">Critical</span>;
      case 'warning':
        return <span className="px-2 py-1 text-xs font-bold rounded-full bg-orange-100 text-orange-700 uppercase tracking-wide">Warning</span>;
      default:
        return <span className="px-2 py-1 text-xs font-bold rounded-full bg-green-100 text-green-700 uppercase tracking-wide">OK</span>;
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      {/* Table Header / Toolbar */}
      <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h3 className="text-lg font-bold text-slate-800">Sensor Readings</h3>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search zone or ID..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 w-full sm:w-64"
            />
          </div>
          
          <div className="relative">
             <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
             <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="pl-10 pr-8 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 appearance-none bg-white w-full sm:w-auto"
             >
                <option value="all">All Status</option>
                <option value="nominal">Nominal</option>
                <option value="warning">Warning</option>
                <option value="critical">Critical</option>
             </select>
          </div>

          <button 
            onClick={handleExport}
            className="flex items-center justify-center space-x-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors"
          >
            <Download size={18} />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider border-b border-slate-200">
              <th className="px-6 py-4">Timestamp</th>
              <th className="px-6 py-4">Sensor ID</th>
              <th className="px-6 py-4">Location</th>
              <th className="px-6 py-4">Temperature</th>
              <th className="px-6 py-4">Humidity</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {currentLogs.length > 0 ? (
              currentLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-sm text-slate-600 font-medium">
                    {log.timestamp.toLocaleTimeString()} <span className="text-slate-400 text-xs ml-1">{log.timestamp.toLocaleDateString()}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-900 font-mono">
                    {log.sensorId}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {log.location}
                  </td>
                  <td className={`px-6 py-4 text-sm font-bold ${
                      log.temperature > 8 || log.temperature < 2 ? 'text-red-600' : 'text-slate-900'
                  }`}>
                    {log.temperature.toFixed(1)} °C
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {log.humidity}%
                  </td>
                  <td className="px-6 py-4">
                    {getStatusBadge(log.status)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                  No logs found matching your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-4 border-t border-slate-200 flex items-center justify-between">
        <span className="text-sm text-slate-500">
          Showing <span className="font-medium">{startIndex + 1}</span> to <span className="font-medium">{Math.min(startIndex + itemsPerPage, filteredLogs.length)}</span> of <span className="font-medium">{filteredLogs.length}</span> results
        </span>
        
        <div className="flex items-center space-x-2">
          <button 
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="p-2 border border-slate-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 text-slate-600"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-sm font-medium text-slate-700 px-2">Page {currentPage}</span>
          <button 
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="p-2 border border-slate-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 text-slate-600"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
