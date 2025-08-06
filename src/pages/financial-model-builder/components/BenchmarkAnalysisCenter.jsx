import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';

const BenchmarkAnalysisCenter = ({ isOpen, onClose, companyData, industryContext, onBenchmarkUpdate }) => {
  const [activeView, setActiveView] = useState('peer-analysis');
  const [benchmarkData, setBenchmarkData] = useState({});
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const peerCompanies = {
    'MSFT': {
      name: 'Microsoft Corporation',
      industry: 'technology',
      market_cap: 2750000,
      metrics: {
        ev_revenue: 9.8,
        ev_ebitda: 24.6,
        pe_ratio: 31.2,
        roe: 0.387,
        gross_margin: 0.691,
        revenue_growth: 0.125
      },
      selected: true
    },
    'GOOGL': {
      name: 'Alphabet Inc.',
      industry: 'technology',
      market_cap: 1680000,
      metrics: {
        ev_revenue: 4.8,
        ev_ebitda: 16.9,
        pe_ratio: 23.1,
        roe: 0.208,
        gross_margin: 0.566,
        revenue_growth: 0.095
      },
      selected: true
    }
  };

  const benchmarkMetrics = [
    { key: 'ev_revenue', name: 'EV/Revenue', format: 'multiple' },
    { key: 'ev_ebitda', name: 'EV/EBITDA', format: 'multiple' },
    { key: 'pe_ratio', name: 'P/E Ratio', format: 'multiple' },
    { key: 'roe', name: 'ROE', format: 'percentage' },
    { key: 'gross_margin', name: 'Gross Margin', format: 'percentage' },
    { key: 'revenue_growth', name: 'Revenue Growth', format: 'percentage' }
  ];

  const runBenchmarkAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2500));

      const selectedCompanies = Object.entries(peerCompanies)
        .filter(([_, company]) => company.selected)
        .map(([symbol, company]) => ({ symbol, ...company }));

      const benchmarkStats = {};
      benchmarkMetrics.forEach(metric => {
        const values = selectedCompanies.map(company => company.metrics[metric.key]);
        const validValues = values.filter(v => v != null && !isNaN(v));
        
        if (validValues.length > 0) {
          validValues.sort((a, b) => a - b);
          benchmarkStats[metric.key] = {
            min: validValues[0],
            max: validValues[validValues.length - 1],
            mean: validValues.reduce((sum, v) => sum + v, 0) / validValues.length,
            median: validValues[Math.floor(validValues.length / 2)]
          };
        }
      });

      setBenchmarkData({
        peer_companies: selectedCompanies,
        benchmark_stats: benchmarkStats,
        recommendations: [
          {
            category: 'Valuation',
            recommendation: 'Consider EV/EBITDA multiple of 18-22x based on peer median',
            impact: 'medium'
          },
          {
            category: 'Profitability',
            recommendation: 'Target operating margin improvement to reach peer 75th percentile',
            impact: 'high'
          }
        ]
      });

    } catch (error) {
      console.error('Benchmark analysis error:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const formatMetricValue = (value, format) => {
    if (value == null || isNaN(value)) return 'N/A';
    
    switch (format) {
      case 'percentage':
        return `${(value * 100).toFixed(1)}%`;
      case 'multiple':
        return `${value.toFixed(1)}x`;
      default:
        return value.toFixed(2);
    }
  };

  useEffect(() => {
    if (isOpen) {
      runBenchmarkAnalysis();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-[95%] max-w-6xl h-[90%] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <Icon name="bar-chart-2" className="w-6 h-6 text-primary" />
            <h2 className="text-xl font-semibold">Benchmark Analysis Center</h2>
            <div className="px-2 py-1 bg-primary/10 text-primary text-xs rounded font-medium">
              PEER COMPARISON
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-muted rounded-lg transition-colors"
          >
            <Icon name="x" className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b">
          <button
            onClick={() => setActiveView('peer-analysis')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeView === 'peer-analysis'
                ? 'border-b-2 border-blue-600 text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Peer Analysis
          </button>
          <button
            onClick={() => setActiveView('recommendations')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeView === 'recommendations'
                ? 'border-b-2 border-blue-600 text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Recommendations
          </button>
        </div>

        <div className="flex-1 overflow-hidden">
          {isAnalyzing ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-muted-foreground">Analyzing peer companies and industry benchmarks...</p>
              </div>
            </div>
          ) : (
            <div className="p-6 h-full overflow-auto">
              {activeView === 'peer-analysis' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold">Peer Company Comparison</h3>

                  {/* Metrics Comparison Table */}
                  {benchmarkData.benchmark_stats && (
                    <div className="bg-white border rounded-lg overflow-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-muted/50">
                          <tr>
                            <th className="p-3 text-left font-medium">Metric</th>
                            <th className="p-3 text-center font-medium">Min</th>
                            <th className="p-3 text-center font-medium">Median</th>
                            <th className="p-3 text-center font-medium">Mean</th>
                            <th className="p-3 text-center font-medium">Max</th>
                          </tr>
                        </thead>
                        <tbody>
                          {benchmarkMetrics.filter(metric => benchmarkData.benchmark_stats[metric.key]).map(metric => {
                            const stats = benchmarkData.benchmark_stats[metric.key];
                            return (
                              <tr key={metric.key} className="border-t">
                                <td className="p-3 font-medium">{metric.name}</td>
                                <td className="p-3 text-center">{formatMetricValue(stats.min, metric.format)}</td>
                                <td className="p-3 text-center font-medium bg-primary/5">{formatMetricValue(stats.median, metric.format)}</td>
                                <td className="p-3 text-center">{formatMetricValue(stats.mean, metric.format)}</td>
                                <td className="p-3 text-center">{formatMetricValue(stats.max, metric.format)}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {activeView === 'recommendations' && benchmarkData.recommendations && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold">Strategic Recommendations</h3>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {benchmarkData.recommendations.map((rec, index) => (
                      <div key={index} className="bg-white border rounded-lg p-6">
                        <div className="flex items-center gap-3 mb-4">
                          <div className={`w-3 h-3 rounded-full ${
                            rec.impact === 'high' ? 'bg-destructive/50' : 'bg-warning/50'
                          }`}></div>
                          <h4 className="font-semibold">{rec.category}</h4>
                        </div>
                        <p className="text-sm">{rec.recommendation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BenchmarkAnalysisCenter;
