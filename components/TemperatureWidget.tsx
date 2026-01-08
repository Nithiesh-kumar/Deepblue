import React from 'react';
import { Thermometer, Droplets, MapPin, AlertTriangle } from 'lucide-react';
import { SensorReading } from '../types';

interface TemperatureWidgetProps {
  sensor: SensorReading;
}

export const TemperatureWidget: React.FC<TemperatureWidgetProps> = ({ sensor }) => {
  const isCritical = sensor.status === 'critical';
  const isWarning = sensor.status === 'warning';
  
  const statusColor = isCritical ? 'text-red-600' : isWarning ? 'text-orange-500' : 'text-green-600';
  const bgStatus = isCritical ? 'bg-red-50 border-red-100' : isWarning ? 'bg-orange-50 border-orange-100' : 'bg-white border-slate-200';

  return (
    <div className={`p-5 rounded-xl border shadow-sm transition-all ${bgStatus}`}>
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center space-x-2 text-slate-500 text-sm">
          <MapPin size={16} />
          <span className="font-medium truncate max-w-[150px]">{sensor.location}</span>
        </div>
        <div className={`text-xs font-bold uppercase tracking-wider px-2 py-1 rounded-full ${
            isCritical ? 'bg-red-100 text-red-700' : isWarning ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'
        }`}>
            {sensor.status}
        </div>
      </div>

      <div className="flex items-end space-x-1 mb-2">
        <Thermometer size={32} className={statusColor} />
        <span className={`text-4xl font-bold ${statusColor}`}>{sensor.temperature.toFixed(1)}</span>
        <span className={`text-xl font-medium mb-1 ${statusColor}`}>°C</span>
      </div>

      <div className="flex items-center justify-between mt-4 text-sm text-slate-600">
        <div className="flex items-center space-x-1">
          <Droplets size={16} className="text-blue-500" />
          <span>{sensor.humidity}% Humidity</span>
        </div>
        <div className="text-xs text-slate-400">
           Updated: Just now
        </div>
      </div>
      
      {sensor.status !== 'nominal' && (
        <div className="mt-3 pt-3 border-t border-slate-200/50 flex items-start space-x-2 text-xs text-slate-600">
           <AlertTriangle size={14} className={isCritical ? "text-red-500 mt-0.5" : "text-orange-500 mt-0.5"} />
           <span>Threshold breach detected. Check cooling unit immediately.</span>
        </div>
      )}
    </div>
  );
};
