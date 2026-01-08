import React from 'react';
import { Menu, Wifi, WifiOff, Battery, Bell, RefreshCw } from 'lucide-react';
import { SystemStatus } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface HeaderProps {
  onMenuClick: () => void;
  status: SystemStatus;
  alertCount: number;
}

export const Header: React.FC<HeaderProps> = ({ onMenuClick, status, alertCount }) => {
  const { user } = useAuth();
  const pendingSync = status.pendingSyncCount || 0;

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-20">
      <div className="flex items-center">
        <button
          onClick={onMenuClick}
          className="p-2 -ml-2 mr-2 text-slate-600 rounded-md lg:hidden hover:bg-slate-100"
        >
          <Menu size={24} />
        </button>
        <h1 className="text-lg font-semibold text-slate-800 hidden sm:block">
          Dashboard Overview
        </h1>
      </div>

      <div className="flex items-center space-x-4">
        {/* Sync Status / Offline Indicator */}
        {pendingSync > 0 && status.online && (
             <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-xs font-medium animate-pulse">
                <RefreshCw size={12} className="animate-spin" />
                <span>Syncing {pendingSync} items...</span>
             </div>
        )}
        
        {pendingSync > 0 && !status.online && (
             <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 bg-orange-50 text-orange-700 rounded-full text-xs font-medium">
                <div className="w-2 h-2 bg-orange-500 rounded-full" />
                <span>{pendingSync} changes queued</span>
             </div>
        )}

        {/* Gateway Status */}
        <div className={`hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-full text-sm font-medium ${
            status.gatewayStatus === 'connected' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
        }`}>
            {status.gatewayStatus === 'connected' ? (
                <>
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <span>Gateway Active</span>
                </>
            ) : (
                <>
                    <div className="w-2 h-2 bg-red-500 rounded-full" />
                    <span>Gateway Error</span>
                </>
            )}
        </div>

        {/* Connectivity Indicator */}
        <div className="flex items-center" title={status.online ? "Online" : "Offline"}>
          {status.online ? (
            <Wifi size={20} className="text-brand-600" />
          ) : (
            <WifiOff size={20} className="text-slate-400" />
          )}
        </div>

        {/* Battery Indicator */}
        <div className="flex items-center space-x-1 text-slate-600" title={`Battery: ${status.batteryLevel}%`}>
           <Battery size={20} className={status.batteryLevel < 20 ? 'text-red-500' : 'text-slate-600'} />
           <span className="text-sm font-medium hidden sm:inline">{status.batteryLevel}%</span>
        </div>

        {/* Notifications */}
        <button className="relative p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
          <Bell size={20} />
          {alertCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
          )}
        </button>
        
        {/* User Profile Placeholder */}
        <div className="w-8 h-8 rounded-full bg-brand-100 border border-brand-200 flex items-center justify-center text-brand-700 font-bold text-sm">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'RW'}
        </div>
      </div>
    </header>
  );
};
