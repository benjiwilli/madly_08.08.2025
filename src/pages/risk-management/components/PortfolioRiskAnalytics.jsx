import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import { 
  PieChart, 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle,
  Target,
  Zap,
  Filter,
  Download,
  Eye,
  ArrowUp,
  ArrowDown,
  Minus,
  Building,
  Globe,
  DollarSign,
  Percent,
  Activity
} from 'lucide-react';

const CONCENTRATION_THRESHOLD = 0.25; // 25%
const CORRELATION_THRESHOLD = 0.7; // 70%

export default function PortfolioRiskAnalytics() {
  const [selectedMetric, setSelectedMetric] = useState('sector');
  const [timeframe, setTimeframe] = useState('1y');

  // Sample portfolio data
  const portfolioData = useMemo(() => ({
    totalValue: 2500000000, // $2.5B
    companies: 45,
    sectors: [
      { name: 'Technology', value: 875000000, percentage: 35.0, companies: 12, risk: 'HIGH' },
      { name: 'Healthcare', value: 625000000, percentage: 25.0, companies: 8, risk: 'MEDIUM' },
      { name: 'Financial Services', value: 500000000, percentage: 20.0, companies: 10, risk: 'MEDIUM' },
      { name: 'Manufacturing', value: 300000000, percentage: 12.0, companies: 8, risk: 'LOW' },
      { name: 'Energy', value: 125000000, percentage: 5.0, companies: 4, risk: 'HIGH' },
      { name: 'Real Estate', value: 75000000, percentage: 3.0, companies: 3, risk: 'MEDIUM' }
    ],
    regions: [
      { name: 'North America', value: 1500000000, percentage: 60.0, risk: 'MEDIUM' },
      { name: 'Europe', value: 625000000, percentage: 25.0, risk: 'LOW' },
      { name: 'Asia Pacific', value: 250000000, percentage: 10.0, risk: 'HIGH' },
      { name: 'Latin America', value: 125000000, percentage: 5.0, risk: 'HIGH' }
    ],
    stages: [
      { name: 'Growth', value: 1000000000, percentage: 40.0, risk: 'MEDIUM' },
      { name: 'Mature', value: 875000000, percentage: 35.0, risk: 'LOW' },
      { name: 'Early Stage', value: 375000000, percentage: 15.0, risk: 'HIGH' },
      { name: 'Turnaround', value: 250000000, percentage: 10.0, risk: 'HIGH' }
    ],
    riskMetrics: {
      var95: 2.8, // Value at Risk (95% confidence)
      var99: 4.2,
      expectedShortfall: 5.1,
      sharpeRatio: 1.24,
      volatility: 18.5,
      maxDrawdown: 12.3,
      beta: 1.15,
      alpha: 2.4
    }
  }), []);

  // Correlation matrix data
  const correlationMatrix = useMemo(() => [
    { sector: 'Technology', Technology: 1.00, Healthcare: 0.32, Financial: 0.45, Manufacturing: 0.28, Energy: 0.18, RealEstate: 0.35 },
    { sector: 'Healthcare', Technology: 0.32, Healthcare: 1.00, Financial: 0.28, Manufacturing: 0.22, Energy: 0.15, RealEstate: 0.20 },
    { sector: 'Financial', Technology: 0.45, Healthcare: 0.28, Financial: 1.00, Manufacturing: 0.38, Energy: 0.42, RealEstate: 0.55 },
    { sector: 'Manufacturing', Technology: 0.28, Healthcare: 0.22, Financial: 0.38, Manufacturing: 1.00, Energy: 0.35, RealEstate: 0.30 },
    { sector: 'Energy', Technology: 0.18, Healthcare: 0.15, Financial: 0.42, Manufacturing: 0.35, Energy: 1.00, RealEstate: 0.25 },
    { sector: 'Real Estate', Technology: 0.35, Healthcare: 0.20, Financial: 0.55, Manufacturing: 0.30, Energy: 0.25, RealEstate: 1.00 }
  ], []);

  const formatCurrency = (value) => {
    if (value >= 1000000000) return `$${(value / 1000000000).toFixed(1)}B`;
    if (value >= 1000000) return `$${(value / 1000000).toFixed(0)}M`;
    return `$${(value / 1000).toFixed(0)}K`;
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'LOW': return 'text-green-600 bg-green-50';
      case 'MEDIUM': return 'text-yellow-600 bg-yellow-50';
      case 'HIGH': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getCorrelationColor = (value) => {
    if (value >= 0.7) return 'bg-red-100 text-red-800';
    if (value >= 0.5) return 'bg-yellow-100 text-yellow-800';
    if (value >= 0.3) return 'bg-blue-100 text-blue-800';
    return 'bg-gray-100 text-gray-800';
  };

  const concentrationAlerts = useMemo(() => {
    const alerts = [];
    const data = selectedMetric === 'sector' ? portfolioData.sectors : 
                 selectedMetric === 'region' ? portfolioData.regions : 
                 portfolioData.stages;
    
    data.forEach(item => {
      if (item.percentage / 100 > CONCENTRATION_THRESHOLD) {
        alerts.push({
          type: 'concentration',
          level: item.percentage > 30 ? 'HIGH' : 'MEDIUM',
          message: `${item.name} concentration (${item.percentage}%) exceeds threshold`,
          category: selectedMetric
        });
      }
    });
    
    return alerts;
  }, [selectedMetric, portfolioData]);

  const renderConcentrationChart = () => {
    const data = selectedMetric === 'sector' ? portfolioData.sectors : 
                 selectedMetric === 'region' ? portfolioData.regions : 
                 portfolioData.stages;

    return (
      <div className="space-y-4">
        {data.map((item, index) => (
          <div key={item.name} className="flex items-center justify-between p-3 border border-border rounded-lg">
            <div className="flex items-center gap-3">
              <div 
                className={`w-4 h-4 rounded-full`}
                style={{ 
                  backgroundColor: `hsl(${(index * 360) / data.length}, 70%, 50%)` 
                }}
              />
              <div>
                <div className="font-medium">{item.name}</div>
                <div className="text-sm text-muted-foreground">
                  {item.companies && `${item.companies} companies`}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-semibold">{formatCurrency(item.value)}</div>
              <div className="flex items-center gap-2">
                <span className="text-sm">{item.percentage}%</span>
                <Badge size="sm" className={getRiskColor(item.risk)}>
                  {item.risk}
                </Badge>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderCorrelationMatrix = () => (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th className="text-left p-2">Sector</th>
            {portfolioData.sectors.slice(0, 6).map(sector => (
              <th key={sector.name} className="text-center p-2 text-xs">
                {sector.name.split(' ')[0]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {correlationMatrix.map(row => (
            <tr key={row.sector}>
              <td className="p-2 font-medium text-xs">{row.sector}</td>
              {Object.entries(row).slice(1).map(([key, value]) => (
                <td key={key} className="p-1 text-center">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getCorrelationColor(value)}`}>
                    {value.toFixed(2)}
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Portfolio Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Portfolio Value</p>
                <p className="text-2xl font-bold">{formatCurrency(portfolioData.totalValue)}</p>
              </div>
              <DollarSign className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Portfolio Companies</p>
                <p className="text-2xl font-bold">{portfolioData.companies}</p>
              </div>
              <Building className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">VaR (95%)</p>
                <p className="text-2xl font-bold text-red-600">{portfolioData.riskMetrics.var95}%</p>
              </div>
              <TrendingDown className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Sharpe Ratio</p>
                <p className="text-2xl font-bold text-green-600">{portfolioData.riskMetrics.sharpeRatio}</p>
              </div>
              <Target className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Concentration Alerts */}
      {concentrationAlerts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              Concentration Risk Alerts
              <Badge variant="destructive">{concentrationAlerts.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {concentrationAlerts.map((alert, index) => (
                <div key={index} className="flex items-center gap-3 p-3 border border-red-200 bg-red-50 rounded-lg">
                  <AlertTriangle className="w-4 h-4 text-red-600" />
                  <div className="flex-1">
                    <p className="text-sm">{alert.message}</p>
                  </div>
                  <Badge variant="destructive" size="sm">
                    {alert.level}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Concentration Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <PieChart className="w-5 h-5" />
                Concentration Analysis
              </span>
              <div className="flex gap-2">
                <select 
                  value={selectedMetric} 
                  onChange={(e) => setSelectedMetric(e.target.value)}
                  className="text-sm border border-border rounded px-2 py-1"
                >
                  <option value="sector">By Sector</option>
                  <option value="region">By Region</option>
                  <option value="stage">By Stage</option>
                </select>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {renderConcentrationChart()}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Risk Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Value at Risk (95%)</p>
                  <p className="text-xl font-bold text-red-600">{portfolioData.riskMetrics.var95}%</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Value at Risk (99%)</p>
                  <p className="text-xl font-bold text-red-600">{portfolioData.riskMetrics.var99}%</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Expected Shortfall</p>
                  <p className="text-xl font-bold text-red-600">{portfolioData.riskMetrics.expectedShortfall}%</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Volatility</p>
                  <p className="text-xl font-bold text-yellow-600">{portfolioData.riskMetrics.volatility}%</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Max Drawdown</p>
                  <p className="text-xl font-bold text-red-600">{portfolioData.riskMetrics.maxDrawdown}%</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Beta</p>
                  <p className="text-xl font-bold">{portfolioData.riskMetrics.beta}</p>
                </div>
              </div>
              <div className="pt-4 border-t border-border">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">Risk-Adjusted Return (Alpha)</p>
                  <div className="flex items-center gap-2">
                    <ArrowUp className="w-4 h-4 text-green-600" />
                    <span className="text-xl font-bold text-green-600">{portfolioData.riskMetrics.alpha}%</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Correlation Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Sector Correlation Matrix
            </span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="flex items-center gap-2">
                <Download className="w-4 h-4" />
                Export
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <p className="text-sm text-muted-foreground mb-2">
              Correlation coefficients between sector exposures. Values above 0.7 indicate high correlation risk.
            </p>
            <div className="flex gap-4 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-100 border border-red-200 rounded"></div>
                <span>High (≥0.7)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-100 border border-yellow-200 rounded"></div>
                <span>Medium (0.5-0.7)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-100 border border-blue-200 rounded"></div>
                <span>Low (0.3-0.5)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-gray-100 border border-gray-200 rounded"></div>
                <span>Minimal (&lt;0.3)</span>
              </div>
            </div>
          </div>
          {renderCorrelationMatrix()}
        </CardContent>
      </Card>

      {/* Action Items */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Recommended Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 border border-orange-200 bg-orange-50 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5" />
              <div>
                <h4 className="font-medium">Reduce Technology Concentration</h4>
                <p className="text-sm text-muted-foreground">
                  Technology sector exposure (35%) exceeds recommended threshold. Consider diversifying into other sectors.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 border border-blue-200 bg-blue-50 rounded-lg">
              <Target className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <h4 className="font-medium">Monitor Financial-Real Estate Correlation</h4>
                <p className="text-sm text-muted-foreground">
                  High correlation (0.55) between Financial Services and Real Estate sectors may amplify risk during market stress.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 border border-green-200 bg-green-50 rounded-lg">
              <TrendingUp className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <h4 className="font-medium">Strong Risk-Adjusted Performance</h4>
                <p className="text-sm text-muted-foreground">
                  Sharpe ratio of 1.24 and positive alpha of 2.4% indicate good risk-adjusted returns.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}