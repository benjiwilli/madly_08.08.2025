import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import { 
  Network, 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Activity,
  Target,
  Filter,
  Calendar,
  Download,
  RefreshCw,
  Settings,
  AlertTriangle,
  CheckCircle,
  Eye,
  Search,
  Grid3X3,
  ArrowUp,
  ArrowDown,
  Minus,
  Zap,
  Building2,
  Globe,
  PieChart,
  LineChart
} from 'lucide-react';

const ASSET_CLASSES = {
  PRIVATE_EQUITY: { label: 'Private Equity', color: 'text-primary', bg: 'bg-primary/5' },
  PUBLIC_EQUITY: { label: 'Public Equity', color: 'text-success', bg: 'bg-success/5' },
  FIXED_INCOME: { label: 'Fixed Income', color: 'text-primary', bg: 'bg-purple-50' },
  REAL_ESTATE: { label: 'Real Estate', color: 'text-warning', bg: 'bg-orange-50' },
  INFRASTRUCTURE: { label: 'Infrastructure', color: 'text-cyan-600', bg: 'bg-cyan-50' },
  COMMODITIES: { label: 'Commodities', color: 'text-warning', bg: 'bg-warning/5' }
};

const CORRELATION_LEVELS = {
  STRONG_POSITIVE: { label: 'Strong Positive', range: [0.7, 1.0], color: 'text-destructive', bg: 'bg-destructive/5' },
  MODERATE_POSITIVE: { label: 'Moderate Positive', range: [0.3, 0.7], color: 'text-warning', bg: 'bg-orange-50' },
  WEAK: { label: 'Weak', range: [-0.3, 0.3], color: 'text-success', bg: 'bg-success/5' },
  MODERATE_NEGATIVE: { label: 'Moderate Negative', range: [-0.7, -0.3], color: 'text-primary', bg: 'bg-primary/5' },
  STRONG_NEGATIVE: { label: 'Strong Negative', range: [-1.0, -0.7], color: 'text-primary', bg: 'bg-purple-50' }
};

const SECTORS = [
  'Technology', 'Healthcare', 'Financial Services', 'Consumer Goods', 'Energy', 
  'Industrials', 'Real Estate', 'Telecommunications', 'Utilities', 'Materials'
];

export default function CorrelationAnalyzer() {
  const [timeframe, setTimeframe] = useState('1Y');
  const [correlationType, setCorrelationType] = useState('PEARSON');
  const [selectedAssetClass, setSelectedAssetClass] = useState('ALL');
  const [heatmapView, setHeatmapView] = useState(true);

  const [correlationData, setCorrelationData] = useState({
    portfolioCorrelation: {
      average: 0.45,
      trend: 'up',
      change: 0.03,
      riskLevel: 'MEDIUM'
    },
    assetClassCorrelations: [
      { class1: 'PRIVATE_EQUITY', class2: 'PUBLIC_EQUITY', correlation: 0.72, trend: 'up', change: 0.05 },
      { class1: 'PRIVATE_EQUITY', class2: 'FIXED_INCOME', correlation: 0.23, trend: 'stable', change: 0.01 },
      { class1: 'PRIVATE_EQUITY', class2: 'REAL_ESTATE', correlation: 0.48, trend: 'down', change: -0.03 },
      { class1: 'PUBLIC_EQUITY', class2: 'FIXED_INCOME', correlation: 0.18, trend: 'down', change: -0.02 },
      { class1: 'PUBLIC_EQUITY', class2: 'REAL_ESTATE', correlation: 0.54, trend: 'up', change: 0.04 },
      { class1: 'FIXED_INCOME', class2: 'REAL_ESTATE', correlation: 0.31, trend: 'stable', change: 0.00 }
    ],
    sectorCorrelations: [
      { sector: 'Technology', avgCorrelation: 0.68, riskContribution: 0.28, trend: 'up' },
      { sector: 'Healthcare', avgCorrelation: 0.45, riskContribution: 0.18, trend: 'stable' },
      { sector: 'Financial Services', avgCorrelation: 0.52, riskContribution: 0.22, trend: 'up' },
      { sector: 'Consumer Goods', avgCorrelation: 0.38, riskContribution: 0.15, trend: 'down' },
      { sector: 'Energy', avgCorrelation: 0.41, riskContribution: 0.12, trend: 'stable' },
      { sector: 'Industrials', avgCorrelation: 0.49, riskContribution: 0.05, trend: 'up' }
    ],
    correlationMatrix: {
      'Technology': { 'Technology': 1.00, 'Healthcare': 0.45, 'Financial Services': 0.62, 'Consumer Goods': 0.38, 'Energy': 0.28 },
      'Healthcare': { 'Technology': 0.45, 'Healthcare': 1.00, 'Financial Services': 0.41, 'Consumer Goods': 0.52, 'Energy': 0.23 },
      'Financial Services': { 'Technology': 0.62, 'Healthcare': 0.41, 'Financial Services': 1.00, 'Consumer Goods': 0.48, 'Energy': 0.35 },
      'Consumer Goods': { 'Technology': 0.38, 'Healthcare': 0.52, 'Financial Services': 0.48, 'Consumer Goods': 1.00, 'Energy': 0.31 },
      'Energy': { 'Technology': 0.28, 'Healthcare': 0.23, 'Financial Services': 0.35, 'Consumer Goods': 0.31, 'Energy': 1.00 }
    },
    riskAlerts: [
      {
        id: 1,
        type: 'HIGH_CORRELATION',
        severity: 'HIGH',
        title: 'Increased Tech-Financial Correlation',
        description: 'Correlation between Technology and Financial Services increased to 0.72',
        previousValue: 0.62,
        currentValue: 0.72,
        riskImpact: 'Reduced diversification benefit',
        affectedAssets: ['TechCorp Holdings', 'FinTech Solutions']
      },
      {
        id: 2,
        type: 'CORRELATION_BREAKDOWN',
        severity: 'MEDIUM',
        title: 'Energy Sector Decoupling',
        description: 'Energy sector correlation with portfolio decreased significantly',
        previousValue: 0.45,
        currentValue: 0.28,
        riskImpact: 'Potential isolated risk exposure',
        affectedAssets: ['Energy Ventures', 'Green Power Inc']
      }
    ],
    diversificationMetrics: {
      effectiveAssets: 8.2,
      concentrationRatio: 0.35,
      diversificationRatio: 0.72,
      herfindahlIndex: 0.18
    }
  });

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up': return <ArrowUp className="w-4 h-4 text-destructive" />;
      case 'down': return <ArrowDown className="w-4 h-4 text-success" />;
      case 'stable': return <Minus className="w-4 h-4 text-muted-foreground" />;
      default: return <Minus className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getCorrelationLevel = (correlation) => {
    const absCorr = Math.abs(correlation);
    if (absCorr >= 0.7) return correlation > 0 ? CORRELATION_LEVELS.STRONG_POSITIVE : CORRELATION_LEVELS.STRONG_NEGATIVE;
    if (absCorr >= 0.3) return correlation > 0 ? CORRELATION_LEVELS.MODERATE_POSITIVE : CORRELATION_LEVELS.MODERATE_NEGATIVE;
    return CORRELATION_LEVELS.WEAK;
  };

  const getCorrelationColor = (correlation) => {
    if (correlation >= 0.7) return 'text-destructive bg-destructive/5';
    if (correlation >= 0.3) return 'text-warning bg-orange-50';
    if (correlation >= -0.3) return 'text-success bg-success/5';
    if (correlation >= -0.7) return 'text-primary bg-primary/5';
    return 'text-primary bg-purple-50';
  };

  const renderCorrelationMatrix = () => {
    const sectors = Object.keys(correlationData.correlationMatrix);
    
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="text-left p-2 border-b"></th>
              {sectors.map(sector => (
                <th key={sector} className="text-center p-2 border-b transform -rotate-45 min-w-[100px]">
                  <div className="text-xs">{sector}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sectors.map(sector1 => (
              <tr key={sector1}>
                <td className="font-medium p-2 border-r text-xs">{sector1}</td>
                {sectors.map(sector2 => {
                  const correlation = correlationData.correlationMatrix[sector1][sector2];
                  return (
                    <td key={sector2} className="text-center p-1">
                      <div 
                        className={`rounded px-2 py-1 text-xs font-medium ${getCorrelationColor(correlation)}`}
                        title={`${sector1} vs ${sector2}: ${correlation.toFixed(2)}`}
                      >
                        {correlation.toFixed(2)}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Correlation Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Network className="w-5 h-5" />
              Cross-Asset Correlation Analysis
            </CardTitle>
            <div className="flex items-center gap-3">
              <select 
                className="text-sm border border-border rounded px-2 py-1"
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
              >
                <option value="1M">1 Month</option>
                <option value="3M">3 Months</option>
                <option value="6M">6 Months</option>
                <option value="1Y">1 Year</option>
                <option value="2Y">2 Years</option>
              </select>
              <select 
                className="text-sm border border-border rounded px-2 py-1"
                value={correlationType}
                onChange={(e) => setCorrelationType(e.target.value)}
              >
                <option value="PEARSON">Pearson</option>
                <option value="SPEARMAN">Spearman</option>
                <option value="KENDALL">Kendall</option>
              </select>
              <Button 
                size="sm" 
                variant={heatmapView ? "default" : "outline"}
                onClick={() => setHeatmapView(!heatmapView)}
                className="flex items-center gap-2"
              >
                <Grid3X3 className="w-4 h-4" />
                {heatmapView ? 'List View' : 'Heatmap'}
              </Button>
              <Button size="sm" variant="outline" className="flex items-center gap-2">
                <Download className="w-4 h-4" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Portfolio Correlation</p>
              <div className="flex items-center justify-center gap-2 mt-1">
                <span className="text-2xl font-bold">{correlationData.portfolioCorrelation.average.toFixed(2)}</span>
                {getTrendIcon(correlationData.portfolioCorrelation.trend)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {correlationData.portfolioCorrelation.trend === 'up' ? '+' : ''}
                {correlationData.portfolioCorrelation.change.toFixed(2)} change
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Effective Assets</p>
              <div className="flex items-center justify-center gap-2 mt-1">
                <span className="text-2xl font-bold">{correlationData.diversificationMetrics.effectiveAssets.toFixed(1)}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Diversification measure</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Concentration Ratio</p>
              <div className="flex items-center justify-center gap-2 mt-1">
                <span className="text-2xl font-bold">{Math.round(correlationData.diversificationMetrics.concentrationRatio * 100)}%</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Top 5 holdings</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Risk Alerts</p>
              <div className="flex items-center justify-center gap-2 mt-1">
                <span className="text-2xl font-bold text-destructive">{correlationData.riskAlerts.length}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Active alerts</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Asset Class Correlations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PieChart className="w-5 h-5" />
            Asset Class Correlations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {correlationData.assetClassCorrelations.map((correlation, index) => (
              <div key={index} className="p-4 border border-border rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <div className={`p-1 rounded ${ASSET_CLASSES[correlation.class1].bg}`}>
                        <Building2 className={`w-3 h-3 ${ASSET_CLASSES[correlation.class1].color}`} />
                      </div>
                      <span className="text-sm font-medium">{ASSET_CLASSES[correlation.class1].label}</span>
                    </div>
                    <span className="text-muted-foreground">↔</span>
                    <div className="flex items-center gap-2">
                      <div className={`p-1 rounded ${ASSET_CLASSES[correlation.class2].bg}`}>
                        <Building2 className={`w-3 h-3 ${ASSET_CLASSES[correlation.class2].color}`} />
                      </div>
                      <span className="text-sm font-medium">{ASSET_CLASSES[correlation.class2].label}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold">{correlation.correlation.toFixed(2)}</span>
                        {getTrendIcon(correlation.trend)}
                      </div>
                      <Badge size="sm" variant={getCorrelationLevel(correlation.correlation).color.includes('red') ? 'destructive' : 'default'}>
                        {getCorrelationLevel(correlation.correlation).label}
                      </Badge>
                    </div>
                    <div className="w-24">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            Math.abs(correlation.correlation) >= 0.7 ? 'bg-red-600' :
                            Math.abs(correlation.correlation) >= 0.3 ? 'bg-orange-600' : 'bg-green-600'
                          }`}
                          style={{ width: `${Math.abs(correlation.correlation) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Sector Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Sector Correlation Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {correlationData.sectorCorrelations.map((sector, index) => (
              <div key={index} className="p-4 border border-border rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">{sector.sector}</h4>
                    <p className="text-sm text-muted-foreground">
                      Risk Contribution: {Math.round(sector.riskContribution * 100)}%
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold">{sector.avgCorrelation.toFixed(2)}</span>
                        {getTrendIcon(sector.trend)}
                      </div>
                      <p className="text-xs text-muted-foreground">Avg Correlation</p>
                    </div>
                    <div className="w-32">
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>Correlation</span>
                          <span>{Math.round(sector.avgCorrelation * 100)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${
                              sector.avgCorrelation >= 0.7 ? 'bg-red-600' :
                              sector.avgCorrelation >= 0.3 ? 'bg-orange-600' : 'bg-green-600'
                            }`}
                            style={{ width: `${sector.avgCorrelation * 100}%` }}
                          ></div>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span>Risk Contribution</span>
                          <span>{Math.round(sector.riskContribution * 100)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${sector.riskContribution * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Correlation Matrix */}
      {heatmapView && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Grid3X3 className="w-5 h-5" />
              Correlation Matrix Heatmap
            </CardTitle>
          </CardHeader>
          <CardContent>
            {renderCorrelationMatrix()}
          </CardContent>
        </Card>
      )}

      {/* Risk Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Correlation Risk Alerts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {correlationData.riskAlerts.map(alert => (
              <div key={alert.id} className="p-4 border border-border rounded-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-medium">{alert.title}</h4>
                      <Badge variant={alert.severity === 'HIGH' ? 'destructive' : 'secondary'}>
                        {alert.severity}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{alert.description}</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Previous:</span>
                        <p className="font-medium">{alert.previousValue.toFixed(2)}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Current:</span>
                        <p className="font-medium">{alert.currentValue.toFixed(2)}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Impact:</span>
                        <p className="font-medium">{alert.riskImpact}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Affected:</span>
                        <p className="font-medium">{alert.affectedAssets.length} assets</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <Button size="sm" variant="outline">
                      <Eye className="w-4 h-4 mr-1" />
                      Details
                    </Button>
                    <Button size="sm">
                      Mitigate
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Diversification Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Diversification Metrics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 border border-border rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Effective Number of Assets</p>
              <p className="text-2xl font-bold text-primary">{correlationData.diversificationMetrics.effectiveAssets.toFixed(1)}</p>
              <p className="text-xs text-muted-foreground mt-1">Higher is better</p>
            </div>
            <div className="text-center p-4 border border-border rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Diversification Ratio</p>
              <p className="text-2xl font-bold text-success">{correlationData.diversificationMetrics.diversificationRatio.toFixed(2)}</p>
              <p className="text-xs text-muted-foreground mt-1">Risk reduction benefit</p>
            </div>
            <div className="text-center p-4 border border-border rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Concentration Ratio</p>
              <p className="text-2xl font-bold text-warning">{Math.round(correlationData.diversificationMetrics.concentrationRatio * 100)}%</p>
              <p className="text-xs text-muted-foreground mt-1">Top 5 holdings</p>
            </div>
            <div className="text-center p-4 border border-border rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Herfindahl Index</p>
              <p className="text-2xl font-bold text-primary">{correlationData.diversificationMetrics.herfindahlIndex.toFixed(2)}</p>
              <p className="text-xs text-muted-foreground mt-1">Concentration measure</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}