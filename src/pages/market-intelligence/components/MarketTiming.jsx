import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { 
  Clock, 
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  Activity,
  Calendar
} from 'lucide-react';

export default function MarketTiming({ sector = 'Technology', timeframe = '12m' }) {
  const [timingData] = useState({
    currentConditions: {
      overall: 'favorable',
      valuation: 'moderate',
      liquidity: 'high',
      competition: 'high'
    },
    marketCycle: {
      phase: 'mid-cycle',
      confidence: 0.85,
      timeInPhase: 18,
      nextPhaseEstimate: '6-12 months'
    },
    indicators: [
      {
        name: 'Deal Volume',
        value: 1247,
        trend: 'up',
        change: 0.14,
        signal: 'bullish'
      },
      {
        name: 'Valuation Multiples',
        value: 12.4,
        trend: 'stable',
        change: -0.02,
        signal: 'neutral'
      },
      {
        name: 'Financing Availability',
        value: 0.78,
        trend: 'down',
        change: -0.08,
        signal: 'bearish'
      }
    ],
    recommendations: [
      {
        action: 'Accelerate Deal Sourcing',
        rationale: 'Market conditions remain favorable for the next 6-9 months',
        confidence: 'high',
        urgency: 'medium'
      },
      {
        action: 'Lock in Financing',
        rationale: 'Interest rate environment may become less favorable',
        confidence: 'medium',
        urgency: 'high'
      }
    ]
  });

  const getSignalColor = (signal) => {
    switch (signal) {
      case 'bullish':
        return 'text-green-600 bg-green-50';
      case 'bearish':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-yellow-600 bg-yellow-50';
    }
  };

  const getConditionColor = (condition) => {
    switch (condition) {
      case 'favorable':
      case 'high':
        return 'text-green-600 bg-green-50';
      case 'moderate':
      case 'medium':
        return 'text-yellow-600 bg-yellow-50';
      case 'unfavorable':
      case 'low':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      default:
        return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  const getUrgencyIcon = (urgency) => {
    switch (urgency) {
      case 'high':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'medium':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      default:
        return <CheckCircle className="h-4 w-4 text-green-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Market Conditions Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center mb-2">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="font-medium text-gray-900">Overall Conditions</h3>
            <Badge className={getConditionColor(timingData.currentConditions.overall)}>
              {timingData.currentConditions.overall}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center mb-2">
              <BarChart3 className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="font-medium text-gray-900">Valuation Environment</h3>
            <Badge className={getConditionColor(timingData.currentConditions.valuation)}>
              {timingData.currentConditions.valuation}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center mb-2">
              <Activity className="h-8 w-8 text-purple-600" />
            </div>
            <h3 className="font-medium text-gray-900">Market Liquidity</h3>
            <Badge className={getConditionColor(timingData.currentConditions.liquidity)}>
              {timingData.currentConditions.liquidity}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center mb-2">
              <TrendingUp className="h-8 w-8 text-orange-600" />
            </div>
            <h3 className="font-medium text-gray-900">Competition Level</h3>
            <Badge className={getConditionColor(timingData.currentConditions.competition)}>
              {timingData.currentConditions.competition}
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Market Cycle Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="h-5 w-5 mr-2" />
            Market Cycle Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-4">Current Phase</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Cycle Phase:</span>
                  <Badge className="bg-blue-100 text-blue-800">
                    {timingData.marketCycle.phase}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Confidence Level:</span>
                  <span className="font-medium">
                    {(timingData.marketCycle.confidence * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Time in Phase:</span>
                  <span className="font-medium">
                    {timingData.marketCycle.timeInPhase} months
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Next Phase Est.:</span>
                  <span className="font-medium">
                    {timingData.marketCycle.nextPhaseEstimate}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-4">Key Indicators</h4>
              <div className="space-y-3">
                {timingData.indicators.map((indicator, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      {getTrendIcon(indicator.trend)}
                      <span className="font-medium text-gray-900">{indicator.name}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">
                        {typeof indicator.value === 'number' && indicator.value < 1 
                          ? (indicator.value * 100).toFixed(0) + '%'
                          : indicator.value.toLocaleString()
                        }
                      </span>
                      <Badge className={getSignalColor(indicator.signal)}>
                        {indicator.signal}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Timing Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <AlertTriangle className="h-5 w-5 mr-2" />
            Strategic Timing Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {timingData.recommendations.map((rec, index) => (
              <div key={index} className="border-l-4 border-blue-500 pl-4 py-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      {getUrgencyIcon(rec.urgency)}
                      <h4 className="font-medium text-gray-900">{rec.action}</h4>
                      <Badge variant="outline">{rec.confidence} confidence</Badge>
                      <Badge className={
                        rec.urgency === 'high' ? 'bg-red-100 text-red-800' :
                        rec.urgency === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }>
                        {rec.urgency} urgency
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600">{rec.rationale}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
