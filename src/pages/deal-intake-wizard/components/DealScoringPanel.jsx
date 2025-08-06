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
    if (score >= 80) return 'text-success bg-success/10';
    if (score >= 60) return 'text-primary bg-primary/10';
    if (score >= 40) return 'text-warning bg-warning/10';
    return 'text-destructive bg-destructive/10';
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
              <p className="text-sm text-muted-foreground">Overall Deal Score</p>
            </div>

            {/* Risk Assessment */}
            <div className="text-center">
              <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 ${
                riskAssessment?.overallRisk === 'low' ? 'text-success bg-success/10' :
                riskAssessment?.overallRisk === 'medium' ? 'text-warning bg-warning/10' :
                'text-destructive bg-destructive/10'
              }`}>
                <AlertTriangle className="w-8 h-8" />
              </div>
              <h3 className="font-semibold text-lg mb-1 capitalize">
                {riskAssessment?.overallRisk || 'Not Assessed'}
              </h3>
              <p className="text-sm text-muted-foreground">Risk Level</p>
            </div>

            {/* Key Metrics */}
            <div className="text-center">
              <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 bg-primary/10 text-primary">
                <BarChart3 className="w-8 h-8" />
              </div>
              <h3 className="font-semibold text-lg mb-1">
                {extractedData?.financial_metrics?.ebitda_margin?.value ? 
                  formatPercentage(extractedData.financial_metrics.ebitda_margin.value) : 'N/A'}
              </h3>
              <p className="text-sm text-muted-foreground">EBITDA Margin</p>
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
                  insight.impact === 'positive' ? 'border-success/20 bg-success/5' : 'border-destructive/20 bg-destructive/5'
                }`}>
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      insight.impact === 'positive' ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'
                    }`}>
                      {insight.impact === 'positive' ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-foreground mb-1">{insight.title}</h4>
                      <p className="text-sm text-muted-foreground mb-2">{insight.description}</p>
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
                <h4 className="font-medium text-foreground mb-3 flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  Financial Metrics
                </h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Revenue:</span>
                    <span className="text-sm font-medium">
                      {formatCurrency(extractedData.financial_metrics?.revenue?.value)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">EBITDA:</span>
                    <span className="text-sm font-medium">
                      {formatCurrency(extractedData.financial_metrics?.ebitda?.value)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">EBITDA Margin:</span>
                    <span className="text-sm font-medium">
                      {formatPercentage(extractedData.financial_metrics?.ebitda_margin?.value)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Growth Rate:</span>
                    <span className="text-sm font-medium">
                      {formatPercentage(extractedData.financial_metrics?.growth_rate?.value)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Operational Metrics */}
              <div>
                <h4 className="font-medium text-foreground mb-3 flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Operational Metrics
                </h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Employees:</span>
                    <span className="text-sm font-medium">
                      {extractedData.operational_metrics?.employee_count?.value?.toLocaleString() || 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Locations:</span>
                    <span className="text-sm font-medium">
                      {extractedData.operational_metrics?.locations?.value || 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Customers:</span>
                    <span className="text-sm font-medium">
                      {extractedData.operational_metrics?.customer_count?.value?.toLocaleString() || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Market Data */}
              <div>
                <h4 className="font-medium text-foreground mb-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Market Data
                </h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Industry Multiple:</span>
                    <span className="text-sm font-medium">
                      {extractedData.market_data?.industry_multiple?.value?.toFixed(1) || 'N/A'}x
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Market Size:</span>
                    <span className="text-sm font-medium">
                      {formatCurrency(extractedData.market_data?.market_size?.value)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Comparables:</span>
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
                  risk.severity === 'high' ? 'border-destructive/20 bg-destructive/5' :
                  risk.severity === 'medium' ? 'border-warning/20 bg-warning/5' :
                  'border-primary/20 bg-primary/5'
                }`}>
                  <div className="flex items-start gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      risk.severity === 'high' ? 'bg-destructive/10 text-destructive' :
                      risk.severity === 'medium' ? 'bg-warning/10 text-warning' :
                      'bg-primary/10 text-primary'
                    }`}>
                      <AlertTriangle className="w-3 h-3" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-foreground">{risk.title}</h4>
                        <Badge variant={
                          risk.severity === 'high' ? 'destructive' :
                          risk.severity === 'medium' ? 'secondary' : 'default'
                        } className="text-xs">
                          {risk.severity.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{risk.description}</p>
                      <p className="text-sm text-muted-foreground">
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