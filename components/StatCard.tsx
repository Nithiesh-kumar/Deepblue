import React from 'react';
import { ArrowUp, ArrowDown, Minus } from 'lucide-react';
import { StatMetric } from '../types';

export const StatCard: React.FC<StatMetric> = ({ label, value, trend, trendValue, icon }) => {
  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{value}</h3>
        </div>
        {icon && (
          <div className="p-2 bg-slate-50 rounded-lg text-slate-600">
            {icon}
          </div>
        )}
      </div>
      
      {(trend || trendValue) && (
        <div className="mt-4 flex items-center text-sm">
          {trend === 'up' && <ArrowUp size={16} className="text-green-500 mr-1" />}
          {trend === 'down' && <ArrowDown size={16} className="text-red-500 mr-1" />}
          {trend === 'neutral' && <Minus size={16} className="text-slate-400 mr-1" />}
          
          <span className={`font-medium ${
            trend === 'up' ? 'text-green-600' : 
            trend === 'down' ? 'text-red-600' : 'text-slate-600'
          }`}>
            {trendValue}
          </span>
          <span className="text-slate-400 ml-1">vs last 24h</span>
        </div>
      )}
    </div>
  );
};
