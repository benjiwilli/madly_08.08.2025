import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { 
  TrendingUp, 
  TrendingDown,
  BarChart3, 
  Activity,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  Minus,
  Globe,
  Target
} from 'lucide-react';

export default function IndustryTrends({ sector = 'Technology', timeframe = '12m' }) {
  const [trendData] = useState({
    marketGrowth: {
      current: 0.14,
      trend: 'up',
      previousPeriod: 0.11,
      projection: 0.18
    },
    dealActivity: {
      volume: 1247,
      value: 45600000000,
      avgSize: 36500000,
      trend: 'up'
    },
    valuationTrends: {
      evEbitda: {
        current: 12.4,
        trend: 'stable',
        high: 14.2,
        low: 10.8,
        median: 12.1
      },
      evRevenue: {
        current: 3.2,
        trend: 'down',
        high: 3.8,
        low: 2.9,
        median: 3.1
      }
    },
    emergingThemes: [
      {
        theme: 'AI & Machine Learning',
        growth: 0.45,
        dealCount: 287,
        avgValuation: 18.2,
        impact: 'high'
      },
      {
        theme: 'Cybersecurity',
        growth: 0.32,
        dealCount: 156,
        avgValuation: 15.6,
        impact: 'high'
      },
      {
        theme: 'Cloud Infrastructure',
        growth: 0.28,
        dealCount: 203,
        avgValuation: 14.8,
        impact: 'medium'
      },
      {
        theme: 'Fintech',
        growth: 0.19,
        dealCount: 178,
        avgValuation: 12.3,
        impact: 'medium'
      }
    ],
    marketDrivers: [
      {
        driver: 'Digital Transformation',
        impact: 'positive',
        strength: 'high',
        description: 'Accelerated adoption driving M&A activity'
      },
      {
        driver: 'Regulatory Changes',
        impact: 'mixed',
        strength: 'medium',
        description: 'Data privacy regulations creating compliance opportunities'
      },
      {
        driver: 'Interest Rate Environment',
        impact: 'negative',
        strength: 'medium',
        description: 'Higher rates affecting financing availability'
      }
    ]
  });

  useEffect(() => {
    // Simulate loading updated trend data based on sector and timeframe
    const loadTrendData = () => {
      // In production, this would fetch data from APIs
      console.log(`Loading trend data for ${sector} over ${timeframe}`);
    };
    
    loadTrendData();
  }, [sector, timeframe]);

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up':
        return <ArrowUp className="h-4 w-4 text-green-600" />;
      case 'down':
        return <ArrowDown className="h-4 w-4 text-red-600" />;
      default:
        return <Minus className="h-4 w-4 text-gray-600" />;
    }
  };

  const getTrendColor = (trend) => {
    switch (trend) {
      case 'up':
        return 'text-green-600';
      case 'down':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getImpactBadge = (impact) => {
    const colors = {
      high: 'bg-red-100 text-red-800',
      medium: 'bg-yellow-100 text-yellow-800',
      low: 'bg-green-100 text-green-800',
      positive: 'bg-green-100 text-green-800',
      negative: 'bg-red-100 text-red-800',
      mixed: 'bg-yellow-100 text-yellow-800'
    };
    return colors[impact] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      {/* Market Growth Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Market Growth Rate</p>
                <p className="text-2xl font-bold text-gray-900">
                  {(trendData.marketGrowth.current * 100).toFixed(1)}%
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-600" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              {getTrendIcon(trendData.marketGrowth.trend)}
              <span className={`ml-1 ${getTrendColor(trendData.marketGrowth.trend)}`}>
                vs {(trendData.marketGrowth.previousPeriod * 100).toFixed(1)}% prior period
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Deal Volume</p>
                <p className="text-2xl font-bold text-gray-900">
                  {trendData.dealActivity.volume.toLocaleString()}
                </p>
              </div>
              <Activity className="h-8 w-8 text-green-600" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              {getTrendIcon(trendData.dealActivity.trend)}
              <span className={`ml-1 ${getTrendColor(trendData.dealActivity.trend)}`}>
                Active market conditions
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Market Projection</p>
                <p className="text-2xl font-bold text-gray-900">
                  {(trendData.marketGrowth.projection * 100).toFixed(1)}%
                </p>
              </div>
              <Target className="h-8 w-8 text-purple-600" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <ArrowUp className="h-4 w-4 text-green-600" />
              <span className="text-green-600 ml-1">
                Next 12 months outlook
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Valuation Trends */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart3 className="h-5 w-5 mr-2" />
            Valuation Multiple Trends
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-3">EV/EBITDA Multiples</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Current</span>
                  <div className="flex items-center">
                    <span className="font-medium">{trendData.valuationTrends.evEbitda.current}x</span>
                    {getTrendIcon(trendData.valuationTrends.evEbitda.trend)}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Median</span>
                  <span className="font-medium">{trendData.valuationTrends.evEbitda.median}x</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Range</span>
                  <span className="font-medium">
                    {trendData.valuationTrends.evEbitda.low}x - {trendData.valuationTrends.evEbitda.high}x
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-3">EV/Revenue Multiples</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Current</span>
                  <div className="flex items-center">
                    <span className="font-medium">{trendData.valuationTrends.evRevenue.current}x</span>
                    {getTrendIcon(trendData.valuationTrends.evRevenue.trend)}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Median</span>
                  <span className="font-medium">{trendData.valuationTrends.evRevenue.median}x</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Range</span>
                  <span className="font-medium">
                    {trendData.valuationTrends.evRevenue.low}x - {trendData.valuationTrends.evRevenue.high}x
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Emerging Themes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="h-5 w-5 mr-2" />
            Emerging Investment Themes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {trendData.emergingThemes.map((theme, index) => (
              <div key={index} className="border rounded-lg p-4 hover:bg-gray-50">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900">{theme.theme}</h4>
                  <Badge className={getImpactBadge(theme.impact)}>
                    {theme.impact} impact
                  </Badge>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Growth Rate:</span>
                    <span className="font-medium text-green-600">
                      +{(theme.growth * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Deal Count:</span>
                    <span className="font-medium">{theme.dealCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Avg Valuation:</span>
                    <span className="font-medium">{theme.avgValuation}x</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Market Drivers */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Globe className="h-5 w-5 mr-2" />
            Key Market Drivers
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {trendData.marketDrivers.map((driver, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className={`p-1 rounded-full ${
                  driver.impact === 'positive' ? 'bg-green-100' : 
                  driver.impact === 'negative' ? 'bg-red-100' : 'bg-yellow-100'
                }`}>
                  {driver.impact === 'positive' ? (
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  ) : driver.impact === 'negative' ? (
                    <TrendingDown className="h-4 w-4 text-red-600" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-yellow-600" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-gray-900">{driver.driver}</h4>
                    <div className="flex space-x-2">
                      <Badge className={getImpactBadge(driver.impact)}>
                        {driver.impact}
                      </Badge>
                      <Badge variant="outline">{driver.strength} impact</Badge>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{driver.description}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
