import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { 
  Brain, 
  Target, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Star,
  BarChart3,
  DollarSign,
  Users,
  MapPin,
  Clock,
  Zap
} from 'lucide-react';

const DealScoringPanel = ({ dealScore, aiInsights, extractedData, riskAssessment }) => {
  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-blue-600 bg-blue-100';
    if (score >= 40) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getScoreLabel = (score) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Poor';
  };

  const formatCurrency = (value) => {
    if (!value) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercentage = (value) => {
    if (!value) return 'N/A';
    return `${value.toFixed(1)}%`;
  };

  return (
    <div className="space-y-6">
      {/* Deal Score Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Deal Score & Assessment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Deal Score */}
            <div className="text-center">
              <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 ${getScoreColor(dealScore)}`}>
                <span className="text-2xl font-bold">{dealScore || 'N/A'}</span>
              </div>
              <h3 className="font-semibold text-lg mb-1">{getScoreLabel(dealScore)}</h3>
              <p className="text-sm text-gray-600">Overall Deal Score</p>
            </div>

            {/* Risk Assessment */}
            <div className="text-center">
              <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 ${
                riskAssessment?.overallRisk === 'low' ? 'text-green-600 bg-green-100' :
                riskAssessment?.overallRisk === 'medium' ? 'text-yellow-600 bg-yellow-100' :
                'text-red-600 bg-red-100'
              }`}>
                <AlertTriangle className="w-8 h-8" />
              </div>
              <h3 className="font-semibold text-lg mb-1 capitalize">
                {riskAssessment?.overallRisk || 'Not Assessed'}
              </h3>
              <p className="text-sm text-gray-600">Risk Level</p>
            </div>

            {/* Key Metrics */}
            <div className="text-center">
              <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 bg-blue-100 text-blue-600">
                <BarChart3 className="w-8 h-8" />
              </div>
              <h3 className="font-semibold text-lg mb-1">
                {extractedData?.financial_metrics?.ebitda_margin?.value ? 
                  formatPercentage(extractedData.financial_metrics.ebitda_margin.value) : 'N/A'}
              </h3>
              <p className="text-sm text-gray-600">EBITDA Margin</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Insights */}
      {aiInsights && aiInsights.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5" />
              AI-Powered Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {aiInsights.map((insight, index) => (
                <div key={index} className={`p-4 rounded-lg border ${
                  insight.impact === 'positive' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                }`}>
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      insight.impact === 'positive' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                    }`}>
                      {insight.impact === 'positive' ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 mb-1">{insight.title}</h4>
                      <p className="text-sm text-gray-600 mb-2">{insight.description}</p>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {Math.round(insight.confidence * 100)}% confidence
                        </Badge>
                        <Badge variant={insight.impact === 'positive' ? 'default' : 'destructive'} className="text-xs">
                          {insight.impact === 'positive' ? 'Opportunity' : 'Risk'}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Extracted Financial Data */}
      {extractedData && Object.keys(extractedData).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Extracted Financial Data
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Financial Metrics */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  Financial Metrics
                </h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Revenue:</span>
                    <span className="text-sm font-medium">
                      {formatCurrency(extractedData.financial_metrics?.revenue?.value)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">EBITDA:</span>
                    <span className="text-sm font-medium">
                      {formatCurrency(extractedData.financial_metrics?.ebitda?.value)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">EBITDA Margin:</span>
                    <span className="text-sm font-medium">
                      {formatPercentage(extractedData.financial_metrics?.ebitda_margin?.value)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Growth Rate:</span>
                    <span className="text-sm font-medium">
                      {formatPercentage(extractedData.financial_metrics?.growth_rate?.value)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Operational Metrics */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Operational Metrics
                </h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Employees:</span>
                    <span className="text-sm font-medium">
                      {extractedData.operational_metrics?.employee_count?.value?.toLocaleString() || 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Locations:</span>
                    <span className="text-sm font-medium">
                      {extractedData.operational_metrics?.locations?.value || 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Customers:</span>
                    <span className="text-sm font-medium">
                      {extractedData.operational_metrics?.customer_count?.value?.toLocaleString() || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Market Data */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Market Data
                </h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Industry Multiple:</span>
                    <span className="text-sm font-medium">
                      {extractedData.market_data?.industry_multiple?.value?.toFixed(1) || 'N/A'}x
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Market Size:</span>
                    <span className="text-sm font-medium">
                      {formatCurrency(extractedData.market_data?.market_size?.value)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Comparables:</span>
                    <span className="text-sm font-medium">
                      {extractedData.market_data?.comparable_companies?.length || 0}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Risk Assessment Details */}
      {riskAssessment && riskAssessment.risks && riskAssessment.risks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Risk Assessment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {riskAssessment.risks.map((risk, index) => (
                <div key={index} className={`p-4 rounded-lg border ${
                  risk.severity === 'high' ? 'border-red-200 bg-red-50' :
                  risk.severity === 'medium' ? 'border-yellow-200 bg-yellow-50' :
                  'border-blue-200 bg-blue-50'
                }`}>
                  <div className="flex items-start gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      risk.severity === 'high' ? 'bg-red-100 text-red-600' :
                      risk.severity === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                      'bg-blue-100 text-blue-600'
                    }`}>
                      <AlertTriangle className="w-3 h-3" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-gray-900">{risk.title}</h4>
                        <Badge variant={
                          risk.severity === 'high' ? 'destructive' :
                          risk.severity === 'medium' ? 'secondary' : 'default'
                        } className="text-xs">
                          {risk.severity.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{risk.description}</p>
                      <p className="text-sm text-gray-500">
                        <span className="font-medium">Mitigation:</span> {risk.mitigation}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default DealScoringPanel; 