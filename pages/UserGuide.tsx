import React from 'react';
import { BookOpen, Shield, Wifi, AlertTriangle, Layers } from 'lucide-react';

export const UserGuide: React.FC = () => {
  return (
    <div className="space-y-6">
       <div className="flex items-center space-x-3 mb-4">
            <div className="p-3 bg-brand-100 rounded-lg">
                <BookOpen className="text-brand-600" size={24} />
            </div>
            <div>
                <h1 className="text-2xl font-bold text-slate-900">User Guide</h1>
                <p className="text-slate-500">System documentation and operational procedures.</p>
            </div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-center space-x-2 mb-4 text-brand-700">
                    <Shield size={20} />
                    <h3 className="font-bold text-lg">System Overview</h3>
                </div>
                <p className="text-slate-600 text-sm leading-relaxed mb-4">
                    Reef-Watch is an offline-first cold chain monitoring solution. It tracks temperature and humidity across multiple zones using IoT sensors. Data is verified via a local hash chain (blockchain-lite) to ensure integrity for audit purposes.
                </p>
                <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">
                    <li>Real-time dashboard updates</li>
                    <li>Cryptographic data verification</li>
                    <li>Role-based access control</li>
                </ul>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-center space-x-2 mb-4 text-orange-700">
                    <Wifi size={20} />
                    <h3 className="font-bold text-lg">Offline Operation</h3>
                </div>
                <p className="text-slate-600 text-sm leading-relaxed mb-4">
                    The system is designed to function without internet connectivity. Data collected while offline is stored locally in the browser (IndexedDB).
                </p>
                <div className="bg-orange-50 p-3 rounded-lg border border-orange-100 text-sm text-orange-800">
                    <strong>Note:</strong> When connectivity is restored, the system will automatically display a "Syncing" indicator in the header as it uploads queued logs to the central server.
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-center space-x-2 mb-4 text-red-700">
                    <AlertTriangle size={20} />
                    <h3 className="font-bold text-lg">Alert Escalation</h3>
                </div>
                <p className="text-slate-600 text-sm leading-relaxed mb-4">
                    Alerts are categorized by severity. Critical breaches trigger immediate SMS notifications to the emergency contact configured in Settings.
                </p>
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 font-semibold">
                        <tr>
                            <th className="p-2">Severity</th>
                            <th className="p-2">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        <tr><td className="p-2 text-red-600 font-bold">Critical</td><td className="p-2">SMS + Email + Dashboard Flash</td></tr>
                        <tr><td className="p-2 text-orange-600 font-medium">Warning</td><td className="p-2">Email + Dashboard Log</td></tr>
                        <tr><td className="p-2 text-slate-600">Info</td><td className="p-2">Dashboard Log only</td></tr>
                    </tbody>
                </table>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                 <div className="flex items-center space-x-2 mb-4 text-blue-700">
                    <Layers size={20} />
                    <h3 className="font-bold text-lg">Troubleshooting</h3>
                </div>
                 <div className="space-y-3">
                    <details className="group">
                        <summary className="flex justify-between items-center font-medium cursor-pointer list-none text-sm text-slate-700">
                            <span>Gateway shows "Disconnected"</span>
                            <span className="transition group-open:rotate-180">
                                <svg fill="none" height="24" shapeRendering="geometricPrecision" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" viewBox="0 0 24 24" width="24"><path d="M6 9l6 6 6-6"></path></svg>
                            </span>
                        </summary>
                        <p className="text-slate-600 text-xs mt-2 group-open:animate-fadeIn">
                            Check the power source of the physical gateway device. Ensure it is within range of the mesh network. Navigate to Settings > System to attempt a remote restart.
                        </p>
                    </details>
                    <details className="group">
                        <summary className="flex justify-between items-center font-medium cursor-pointer list-none text-sm text-slate-700">
                            <span>Sync is stuck</span>
                            <span className="transition group-open:rotate-180">
                                <svg fill="none" height="24" shapeRendering="geometricPrecision" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" viewBox="0 0 24 24" width="24"><path d="M6 9l6 6 6-6"></path></svg>
                            </span>
                        </summary>
                        <p className="text-slate-600 text-xs mt-2 group-open:animate-fadeIn">
                            Refresh the browser page. If the issue persists, check your local network connection. The system will retry automatically every 60 seconds.
                        </p>
                    </details>
                 </div>
            </div>
       </div>
    </div>
  );
};
