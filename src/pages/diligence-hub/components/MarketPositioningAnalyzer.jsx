import React, { useMemo } from "react";
import PropTypes from "prop-types";

/**
 * MarketPositioningAnalyzer
 * Competitive positioning and market share assessment with simple peer benchmarking.
 * Accepts peers array [{ id, sector, ev, revenue, ebitda, price, eps, flags }]
 */

export default function MarketPositioningAnalyzer({ target, peers = [], className = "" }) {
  const sectorPeers = useMemo(() => {
    if (!target?.sector) return peers;
    return peers.filter(p => p.sector === target.sector);
  }, [peers, target]);

  const metrics = useMemo(() => {
    if (!sectorPeers.length) return null;
    const revs = sectorPeers.map(p => p.revenue).filter(Boolean);
    const evs = sectorPeers.map(p => p.ev).filter(Boolean);
    const ebitdas = sectorPeers.map(p => p.ebitda).filter(Boolean);

    const avg = (arr) => arr.reduce((a, b) => a + b, 0) / Math.max(1, arr.length);
    const median = (arr) => {
      const s = [...arr].sort((a,b)=>a-b);
      const m = Math.floor(s.length / 2);
      return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
    };

    const evToRev = sectorPeers
      .filter(p => p.ev && p.revenue)
      .map(p => p.ev / p.revenue);

    const evToEbitda = sectorPeers
      .filter(p => p.ev && p.ebitda)
      .map(p => p.ev / p.ebitda);

    return {
      count: sectorPeers.length,
      avgRevenue: Math.round(avg(revs) || 0),
      medianRevenue: Math.round(median(revs) || 0),
      avgEV: Math.round(avg(evs) || 0),
      medianEV: Math.round(median(evs) || 0),
      avgEVRev: +(avg(evToRev) || 0).toFixed(2),
      medianEVRev: +(median(evToRev) || 0).toFixed(2),
      avgEVEbitda: +(avg(evToEbitda) || 0).toFixed(2),
      medianEVEbitda: +(median(evToEbitda) || 0).toFixed(2),
    };
  }, [sectorPeers]);

  const targetPosition = useMemo(() => {
    if (!metrics || !target?.revenue || !target?.ev || !target?.ebitda) return null;
    const evRev = target.ev / Math.max(1, target.revenue);
    const evEbitda = target.ev / Math.max(1, target.ebitda);

    const score =
      (evRev >= metrics.medianEVRev ? 1 : 0) +
      (evEbitda >= metrics.medianEVEbitda ? 1 : 0) +
      (target.revenue >= metrics.medianRevenue ? 1 : 0);

    const quadrant = ["Underdog", "Emerging", "Challenger", "Leader"][score] || "Undefined";
    return { evRev, evEbitda, quadrant };
  }, [metrics, target]);

  return (
    <section className={["space-y-4", className].join(" ")} aria-labelledby="market-positioning-analyzer-heading">
      <header>
        <h3 id="market-positioning-analyzer-heading" className="text-lg font-semibold text-foreground dark:text-white">
          Market Positioning Analyzer
        </h3>
        <p className="text-sm text-muted-foreground dark:text-gray-400">
          Sector: {target?.sector || "N/A"} • Peers considered: {metrics?.count || 0}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="p-4 border border-border dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
          <h4 className="text-sm font-medium mb-3">Peer Benchmarks</h4>
          {!metrics ? (
            <p className="text-sm text-muted-foreground dark:text-gray-400">Insufficient peer data.</p>
          ) : (
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground dark:text-gray-400">Median Revenue</dt>
                <dd className="font-semibold">{metrics.medianRevenue.toLocaleString()}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground dark:text-gray-400">Median EV</dt>
                <dd className="font-semibold">{metrics.medianEV.toLocaleString()}</dd>
              </div>
              <div className="flex justify-between border-t pt-2">
                <dt className="text-foreground dark:text-gray-300">Median EV/Rev</dt>
                <dd className="font-bold">{metrics.medianEVRev}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-foreground dark:text-gray-300">Median EV/EBITDA</dt>
                <dd className="font-bold">{metrics.medianEVEbitda}</dd>
              </div>
            </dl>
          )}
        </div>

        <div className="p-4 border border-border dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
          <h4 className="text-sm font-medium mb-3">Target Position</h4>
          {!targetPosition ? (
            <p className="text-sm text-muted-foreground dark:text-gray-400">Provide target financials to assess position.</p>
          ) : (
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground dark:text-gray-400">EV/Revenue</dt>
                <dd className="font-semibold">{targetPosition.evRev.toFixed(2)}x</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground dark:text-gray-400">EV/EBITDA</dt>
                <dd className="font-semibold">{targetPosition.evEbitda.toFixed(2)}x</dd>
              </div>
              <div className="flex justify-between border-t pt-2">
                <dt className="text-foreground dark:text-gray-300">Quadrant</dt>
                <dd className="font-bold">{targetPosition.quadrant}</dd>
              </div>
            </dl>
          )}
        </div>

        <div className="p-4 border border-border dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
          <h4 className="text-sm font-medium mb-3">Peer List</h4>
          <div className="max-h-56 overflow-auto">
            {!sectorPeers.length ? (
              <p className="text-sm text-muted-foreground dark:text-gray-400">No peers available.</p>
            ) : (
              <table className="min-w-full text-xs">
                <thead>
                  <tr className="text-left text-muted-foreground dark:text-gray-400">
                    <th className="px-2 py-1">ID</th>
                    <th className="px-2 py-1">EV</th>
                    <th className="px-2 py-1">Revenue</th>
                    <th className="px-2 py-1">EBITDA</th>
                  </tr>
                </thead>
                <tbody>
                  {sectorPeers.map((p) => (
                    <tr key={p.id} className="border-t border-gray-100 dark:border-gray-700">
                      <td className="px-2 py-1">{p.id}</td>
                      <td className="px-2 py-1">{(p.ev || 0).toLocaleString()}</td>
                      <td className="px-2 py-1">{(p.revenue || 0).toLocaleString()}</td>
                      <td className="px-2 py-1">{(p.ebitda || 0).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

MarketPositioningAnalyzer.propTypes = {
  target: PropTypes.shape({
    id: PropTypes.string,
    sector: PropTypes.string,
    ev: PropTypes.number,
    revenue: PropTypes.number,
    ebitda: PropTypes.number,
  }),
  peers: PropTypes.array,
  className: PropTypes.string,
};
