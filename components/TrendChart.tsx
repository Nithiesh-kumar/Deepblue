import React, { useState } from 'react';
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, ReferenceLine } from 'recharts';
import { CHART_DATA_1H, CHART_DATA_24H, CHART_DATA_7D } from '../constants';

type TimeRange = '1H' | '24H' | '7D';

interface TrendChartProps {
  title?: string;
  sensorName?: string;
}

export const TrendChart: React.FC<TrendChartProps> = ({ title = "Temperature Trend", sensorName = "Zone B - Transit" }) => {
  const [range, setRange] = useState<TimeRange>('24H');

  const getData = () => {
    switch (range) {
      case '1H': return CHART_DATA_1H;
      case '7D': return CHART_DATA_7D;
      case '24H':
      default: return CHART_DATA_24H;
    }
  };

  const data = getData();

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-800">{title}</h3>
          <p className="text-slate-500 text-sm">Monitoring: <span className="font-medium text-slate-700">{sensorName}</span></p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-lg self-start sm:self-auto">
          {(['1H', '24H', '7D'] as TimeRange[]).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                range === r 
                  ? 'bg-white text-slate-900 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="h-64 w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis 
              dataKey="time" 
              axisLine={false} 
              tickLine={false} 
              tick={{fontSize: 12, fill: '#64748b'}}
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{fontSize: 12, fill: '#64748b'}}
              unit="°C"
              domain={['auto', 'auto']}
            />
            <Tooltip 
              contentStyle={{ 
                borderRadius: '8px', 
                border: 'none', 
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                backgroundColor: 'rgba(255, 255, 255, 0.95)'
              }}
              labelStyle={{ color: '#64748b', marginBottom: '0.25rem' }}
            />
            
            {/* Safe Range Indicators (2°C - 8°C) */}
            <ReferenceLine y={8} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Max Limit (8°C)', position: 'insideTopRight', fill: '#ef4444', fontSize: 10 }} />
            <ReferenceLine y={2} stroke="#3b82f6" strokeDasharray="3 3" label={{ value: 'Min Limit (2°C)', position: 'insideBottomRight', fill: '#3b82f6', fontSize: 10 }} />
            
            <Area 
              type="monotone" 
              dataKey="temp" 
              stroke="#0ea5e9" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorTemp)" 
              animationDuration={1000}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      
      <div className="mt-4 flex items-center justify-center space-x-6 text-xs text-slate-500">
        <div className="flex items-center">
            <div className="w-2 h-2 rounded-full bg-sky-500 mr-2"></div>
            Current Trend
        </div>
        <div className="flex items-center">
            <div className="w-2 h-0.5 bg-red-500 mr-2"></div>
            Critical Threshold
        </div>
      </div>
    </div>
  );
};
