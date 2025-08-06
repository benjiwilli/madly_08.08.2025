import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { RefreshCw, Database, Network, Activity } from '../../../lib/iconsSafe';

export default function AdvancedMarketAnalysisEngine({ sector, timeframe, onRefresh }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center">
            <Database className="h-5 w-5 mr-2 text-primary" />
            Real-time Data Integration
          </span>
          <button
            onClick={onRefresh}
            className="inline-flex items-center text-sm px-3 py-1.5 border rounded-md hover:bg-muted/50"
          >
            <RefreshCw className="h-4 w-4 mr-1" />
            Refresh
          </button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-primary/5">
            <div className="text-sm text-primary font-medium mb-1">Primary Feeds</div>
            <ul className="text-sm text-blue-800 list-disc ml-4 space-y-1">
              <li>Transactions and M&A Wire</li>
              <li>Public Markets (Pricing, Multiples)</li>
              <li>Private Market Data Providers</li>
            </ul>
          </div>
          <div className="p-4 rounded-lg bg-indigo-50">
            <div className="text-sm text-indigo-700 font-medium mb-1">Normalization & QC</div>
            <ul className="text-sm text-indigo-800 list-disc ml-4 space-y-1">
              <li>Entity Resolution & Deduplication</li>
              <li>Outlier Detection</li>
              <li>Latency-aware Merge</li>
            </ul>
          </div>
          <div className="p-4 rounded-lg bg-success/5">
            <div className="text-sm text-success font-medium mb-1">Live Status</div>
            <div className="flex items-center text-sm text-green-800">
              <Activity className="h-4 w-4 mr-2" />
              Streaming updates active for {sector} / {timeframe}
            </div>
          </div>
        </div>
        <div className="mt-4 flex items-center text-sm text-muted-foreground">
          <Network className="h-4 w-4 mr-2" />
          Aggregating multi-source market data with schema mapping and quality checks.
        </div>
      </CardContent>
    </Card>
  );
}
