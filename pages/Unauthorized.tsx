import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export const Unauthorized: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="p-6 bg-red-50 rounded-full mb-6">
        <ShieldAlert size={64} className="text-red-500" />
      </div>
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Access Denied</h1>
      <h2 className="text-lg font-medium text-slate-600 mb-4">Insufficient Permissions</h2>
      <p className="text-slate-500 max-w-sm mb-8">
        You do not have permission to access this resource. Please contact your system administrator if you believe this is an error.
      </p>
      <Link 
        to="/" 
        className="px-6 py-3 bg-slate-800 text-white rounded-lg hover:bg-slate-900 transition-colors font-medium shadow-sm"
      >
        Return to Dashboard
      </Link>
    </div>
  );
};
