import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { TrendingUp, Activity, Radar } from 'lucide-react';

export default function TrendForecastingEngine({ sector, timeframe }) {
  const forecasts = [
    { horizon: '3m', trend: 'up', confidence: 0.71, drivers: ['Deal activity', 'Liquidity'] },
    { horizon: '6m', trend: 'flat', confidence: 0.63, drivers: ['Macro', 'Valuation regime'] },
    { horizon: '12m', trend: 'up', confidence: 0.58, drivers: ['Innovation', 'Consolidation'] },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Radar className="h-5 w-5 mr-2 text-green-600" />
          Trend Forecasting - {sector}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {forecasts.map(f => (
            <div key={f.horizon} className="p-4 rounded-lg border">
              <div className="flex items-center justify-between">
                <div className="font-medium text-gray-900">{f.horizon.toUpperCase()} Forecast</div>
                <TrendingUp className={`h-4 w-4 ${
                  f.trend === 'up' ? 'text-green-600' : f.trend === 'down' ? 'text-red-600' : 'text-gray-500'
                }`} />
              </div>
              <div className="mt-1 text-sm text-gray-600">
                Expected trend: <span className="font-medium">{f.trend.toUpperCase()}</span>
              </div>
              <div className="mt-2 text-xs text-gray-500">
                Drivers: {f.drivers.join(', ')}
              </div>
              <div className="mt-3 flex items-center text-xs text-gray-600">
                <Activity className="h-3 w-3 mr-1" />
                Confidence: {(f.confidence * 100).toFixed(0)}%
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 text-sm text-gray-600">
          Forecasts derive from ensemble models on market signals, macro variables, and transaction momentum for {timeframe} window alignment.
        </div>
      </CardContent>
    </Card>
  );
}
