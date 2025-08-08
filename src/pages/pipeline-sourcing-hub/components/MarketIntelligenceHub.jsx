import React, { useCallback, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { TrendingUp, BarChart3, Activity, Globe, RefreshCw } from 'lucide-react';
import { cn } from '../../../utils/cn';

// Real-time Market Intelligence scaffold for institutional-grade sourcing
export default function MarketIntelligenceHub({
  sector = 'Technology',
  horizon = '12M',
  onRefresh = () => {},
  fetchSectorTrends,     // async (sector, horizon) => { attractivenessScore, currentTrend, drivers[] }
  fetchTransactions,     // async (sector) => [{ id, company, date, value, type, multiple }]
  fetchComparables       // async (sector) => [{ metric, value, unit }]
}) {
  const [loading, setLoading] = useState(true);
  const [trends, setTrends] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [benchmarks, setBenchmarks] = useState([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [t, tx, comps] = await Promise.all([
        fetchSectorTrends?.(sector, horizon) ?? Promise.resolve({
          attractivenessScore: 0.76,
          currentTrend: 0.12,
          drivers: ['AI Adoption', 'Cloud Migration', 'Cybersecurity Spend'],
        }),
        fetchTransactions?.(sector) ?? Promise.resolve([
          { id: 'tx1', company: 'AlphaSoft', date: '2025-07-15', value: 240, type: 'Growth', multiple: '8.2x' },
          { id: 'tx2', company: 'BetaCloud', date: '2025-07-02', value: 410, type: 'Buyout', multiple: '10.4x' },
          { id: 'tx3', company: 'GammaSec', date: '2025-06-20', value: 120, type: 'Minority', multiple: '7.5x' },
        ]),
        fetchComparables?.(sector) ?? Promise.resolve([
          { metric: 'EV/Revenue (Median)', value: 8.6, unit: 'x' },
          { metric: 'EV/EBITDA (Median)', value: 15.2, unit: 'x' },
          { metric: 'Revenue Growth (Median)', value: 18, unit: '%' },
        ])
      ]);
      setTrends(t);
      setTransactions(tx);
      setBenchmarks(comps);
    } catch (e) {
      // Fallback to empty
      setTrends(null);
      setTransactions([]);
      setBenchmarks([]);
      console.error('MarketIntelligenceHub: failed to load', e);
    } finally {
      setLoading(false);
    }
  }, [fetchComparables, fetchSectorTrends, fetchTransactions, horizon, sector]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground dark:text-white">Market Intelligence</h3>
          <p className="text-sm text-muted-foreground dark:text-gray-400">Sector: {sector} • Horizon: {horizon}</p>
        </div>
        <button
          onClick={() => { onRefresh(); load(); }}
          className="inline-flex items-center px-3 py-2 rounded-lg border border-border dark:border-gray-600 hover:bg-muted/50 dark:hover:bg-gray-700"
        >
          <RefreshCw className="w-4 h-4 mr-2" /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
        </div>
      ) : (
        <>
          {/* Trend KPIs */}
          {trends && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <KpiCard title="Attractiveness Score" icon={TrendingUp} value={Math.round((trends.attractivenessScore ?? 0) * 100)} suffix="" tone="blue" />
              <KpiCard title="Current Trend" icon={Activity} value={(trends.currentTrend ?? 0) * 100} suffix="%" tone="green" />
              <KpiCard title="Key Drivers" icon={Globe} value={trends.drivers?.length ?? 0} suffix="" tone="purple" />
            </div>
          )}

          {/* Transactions */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-border dark:border-gray-700 overflow-hidden">
            <div className="px-6 py-4 border-b border-border dark:border-gray-700">
              <h4 className="text-sm font-semibold text-foreground dark:text-white">Recent Transactions</h4>
            </div>
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {transactions.map(tx => (
                <div key={tx.id} className="px-6 py-3 text-sm flex items-center justify-between">
                  <div>
                    <div className="font-medium text-foreground dark:text-white">{tx.company}</div>
                    <div className="text-xs text-muted-foreground dark:text-gray-400">{tx.date} • {tx.type}</div>
                  </div>
                  <div className="flex items-center gap-6">
                    <span className="text-foreground dark:text-gray-300">${tx.value}M</span>
                    <span className="text-foreground dark:text-gray-300">{tx.multiple}</span>
                  </div>
                </div>
              ))}
              {transactions.length === 0 && (
                <div className="px-6 py-8 text-center text-sm text-muted-foreground dark:text-gray-400">No transactions available.</div>
              )}
            </div>
          </div>

          {/* Benchmarks */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-border dark:border-gray-700 overflow-hidden">
            <div className="px-6 py-4 border-b border-border dark:border-gray-700 flex items-center justify-between">
              <h4 className="text-sm font-semibold text-foreground dark:text-white">Valuation Benchmarks</h4>
              <BarChart3 className="w-4 h-4 text-primary" />
            </div>
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {benchmarks.map((b) => (
                <div key={`${b.metric}-${b.unit}`} className="px-6 py-3 text-sm flex items-center justify-between">
                  <div className="text-foreground dark:text-gray-200">{b.metric}</div>
                  <div className="font-medium">{b.value}{b.unit}</div>
                </div>
              ))}
              {benchmarks.length === 0 && (
                <div className="px-6 py-8 text-center text-sm text-muted-foreground dark:text-gray-400">No benchmarks available.</div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

MarketIntelligenceHub.propTypes = {
  sector: PropTypes.string,
  horizon: PropTypes.string,
  onRefresh: PropTypes.func,
  fetchSectorTrends: PropTypes.func,
  fetchTransactions: PropTypes.func,
  fetchComparables: PropTypes.func,
};

function KpiCard({ title, icon: Icon, value, suffix = '', tone = 'blue' }) {
  const color = {
    blue: 'text-primary bg-primary/10 dark:bg-blue-900/20',
    green: 'text-success bg-success/10 dark:bg-green-900/20',
    purple: 'text-primary bg-purple-100 dark:bg-purple-900/20',
  }[tone] || 'text-primary bg-indigo-100 dark:bg-indigo-900/20';

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground dark:text-gray-400">{title}</p>
          <p className={cn('text-2xl font-bold mt-1', color.split(' ')[0])}>
            {typeof value === 'number' ? Math.round(value) : value}{suffix}
          </p>
        </div>
        <div className={cn('w-12 h-12 rounded-lg flex items-center justify-center', color)}>
          <Icon className={cn('w-6 h-6', color.split(' ')[0])} />
        </div>
      </div>
    </div>
  );
}

KpiCard.propTypes = {
  title: PropTypes.string.isRequired,
  icon: PropTypes.elementType.isRequired,
  value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  suffix: PropTypes.string,
  tone: PropTypes.oneOf(['blue', 'green', 'purple'])
};
