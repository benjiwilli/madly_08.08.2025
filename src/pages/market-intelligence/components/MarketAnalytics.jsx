import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { 
  LineChart, 
  BarChart3,
  PieChart,
  TrendingUp,
  Activity,
  Target,
  Brain,
  Zap
} from 'lucide-react';

export default function MarketAnalytics({ sector = 'Technology', timeframe = '12m' }) {
  const [analyticsData] = useState({
    predictiveMetrics: {
      dealVolumeProjection: {
        next3Months: 340,
        next6Months: 720,
        next12Months: 1450,
        confidence: 0.82
      },
      valuationForecast: {
        evEbitdaTrend: 'stable',
        projectedMultiple: 12.8,
        confidence: 0.76
      }
    },
    marketSegmentation: {
      byDealSize: [
        { segment: 'Mega Deals (>$1B)', count: 45, value: 78000000000, percentage: 0.68 },
        { segment: 'Large ($100M-$1B)', count: 178, value: 28000000000, percentage: 0.24 },
        { segment: 'Mid-Market ($10M-$100M)', count: 524, value: 8500000000, percentage: 0.08 }
      ],
      byGeography: [
        { region: 'North America', deals: 567, value: 72000000000 },
        { region: 'Europe', deals: 423, value: 31000000000 },
        { region: 'Asia Pacific', deals: 257, value: 18000000000 }
      ]
    },
    aiInsights: [
      {
        insight: 'Healthcare sector deals likely to increase 25% next quarter',
        confidence: 0.87,
        type: 'prediction',
        impact: 'high'
      },
      {
        insight: 'Tech valuations may compress 5-8% due to rate environment',
        confidence: 0.73,
        type: 'warning',
        impact: 'medium'
      },
      {
        insight: 'ESG-focused deals showing premium valuations of 12%',
        confidence: 0.91,
        type: 'opportunity',
        impact: 'high'
      }
    ],
    performanceMetrics: {
      dealSuccessRate: 0.84,
      avgTimeToClose: 142,
      synergiesRealized: 0.78,
      returnMultiples: 2.4
    }
  });

  const getInsightIcon = (type) => {
    switch (type) {
      case 'prediction':
        return <TrendingUp className="h-4 w-4 text-primary" />;
      case 'warning':
        return <Activity className="h-4 w-4 text-warning" />;
      case 'opportunity':
        return <Target className="h-4 w-4 text-success" />;
      default:
        return <Brain className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getInsightColor = (type) => {
    switch (type) {
      case 'prediction':
        return 'bg-primary/5 border-primary/20';
      case 'warning':
        return 'bg-warning/5 border-warning/20';
      case 'opportunity':
        return 'bg-success/5 border-success/20';
      default:
        return 'bg-muted/50 border-border';
    }
  };

  return (
    <div className="space-y-6">
      {/* Predictive Analytics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <LineChart className="h-5 w-5 mr-2" />
              Deal Volume Projections
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Next 3 Months:</span>
                <span className="font-medium text-lg">
                  {analyticsData.predictiveMetrics.dealVolumeProjection.next3Months}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Next 6 Months:</span>
                <span className="font-medium text-lg">
                  {analyticsData.predictiveMetrics.dealVolumeProjection.next6Months}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Next 12 Months:</span>
                <span className="font-medium text-lg">
                  {analyticsData.predictiveMetrics.dealVolumeProjection.next12Months}
                </span>
              </div>
              <div className="pt-3 border-t">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Confidence Level:</span>
                  <Badge className="bg-success/10 text-green-800">
                    {(analyticsData.predictiveMetrics.dealVolumeProjection.confidence * 100).toFixed(0)}%
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="h-5 w-5 mr-2" />
              Valuation Forecast
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Trend Direction:</span>
                <Badge className="bg-warning/10 text-yellow-800">
                  {analyticsData.predictiveMetrics.valuationForecast.evEbitdaTrend}
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Projected EV/EBITDA:</span>
                <span className="font-medium text-lg">
                  {analyticsData.predictiveMetrics.valuationForecast.projectedMultiple}x
                </span>
              </div>
              <div className="pt-3 border-t">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Confidence Level:</span>
                  <Badge className="bg-warning/10 text-yellow-800">
                    {(analyticsData.predictiveMetrics.valuationForecast.confidence * 100).toFixed(0)}%
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Market Segmentation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <PieChart className="h-5 w-5 mr-2" />
            Market Segmentation Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-foreground mb-4">By Deal Size</h4>
              <div className="space-y-3">
                {analyticsData.marketSegmentation.byDealSize.map((segment, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div>
                      <div className="font-medium text-foreground">{segment.segment}</div>
                      <div className="text-sm text-muted-foreground">
                        {segment.count} deals • ${(segment.value / 1000000000).toFixed(0)}B
                      </div>
                    </div>
                    <div className="text-lg font-bold text-primary">
                      {(segment.percentage * 100).toFixed(0)}%
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-medium text-foreground mb-4">By Geography</h4>
              <div className="space-y-3">
                {analyticsData.marketSegmentation.byGeography.map((region, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div>
                      <div className="font-medium text-foreground">{region.region}</div>
                      <div className="text-sm text-muted-foreground">
                        {region.deals} deals
                      </div>
                    </div>
                    <div className="text-lg font-bold text-success">
                      ${(region.value / 1000000000).toFixed(0)}B
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI-Powered Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Brain className="h-5 w-5 mr-2" />
            AI-Powered Market Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analyticsData.aiInsights.map((insight, index) => (
              <div key={index} className={`border rounded-lg p-4 ${getInsightColor(insight.type)}`}>
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 mt-1">
                    {getInsightIcon(insight.type)}
                  </div>
                  <div className="flex-1">
                    <p className="text-foreground font-medium">{insight.insight}</p>
                    <div className="flex items-center space-x-4 mt-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-muted-foreground">Confidence:</span>
                        <Badge variant="outline">
                          {(insight.confidence * 100).toFixed(0)}%
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-muted-foreground">Impact:</span>
                        <Badge className={
                          insight.impact === 'high' ? 'bg-destructive/10 text-red-800' :
                          insight.impact === 'medium' ? 'bg-warning/10 text-yellow-800' :
                          'bg-success/10 text-green-800'
                        }>
                          {insight.impact}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Performance Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Zap className="h-5 w-5 mr-2" />
            Market Performance Metrics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-primary/5 rounded-lg">
              <div className="text-2xl font-bold text-primary">
                {(analyticsData.performanceMetrics.dealSuccessRate * 100).toFixed(0)}%
              </div>
              <div className="text-sm text-muted-foreground">Deal Success Rate</div>
            </div>
            
            <div className="text-center p-4 bg-success/5 rounded-lg">
              <div className="text-2xl font-bold text-success">
                {analyticsData.performanceMetrics.avgTimeToClose}
              </div>
              <div className="text-sm text-muted-foreground">Avg Days to Close</div>
            </div>
            
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-primary">
                {(analyticsData.performanceMetrics.synergiesRealized * 100).toFixed(0)}%
              </div>
              <div className="text-sm text-muted-foreground">Synergies Realized</div>
            </div>
            
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-warning">
                {analyticsData.performanceMetrics.returnMultiples}x
              </div>
              <div className="text-sm text-muted-foreground">Avg Return Multiple</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
