import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';
import RiskAssessmentEngine from '../../../utils/riskModeling';

const RiskAssessmentPanel = ({ modelData, industryContext = {} }) => {
  const [activeView, setActiveView] = useState('overview');
  const [stressScenario, setStressScenario] = useState('moderate');

  // Initialize risk assessment engine
  const riskEngine = useMemo(() => new RiskAssessmentEngine(), []);

  // Calculate comprehensive risk assessment
  const riskAssessment = useMemo(() => {
    if (!modelData) return null;
    
    const companyData = {
      revenue: modelData.revenue || 3726.101,
      adjustedEBITDA: modelData.adjustedEBITDA || 687.626,
      totalDebt: modelData.netDebt || 1948.12,
      interestExpense: modelData.interestExpense || 194.812,
      cash: modelData.cash || 0,
      equity: modelData.equityValue || 2865.264,
      currentAssets: modelData.revenue * 0.4, // Estimate
      currentLiabilities: modelData.revenue * 0.2, // Estimate
      ebitdaMultiple: modelData.ebitdaMultiple || 7.0,
      revenueGrowth: (modelData.revenueGrowth || 15) / 100,
      beta: 1.15,
      marketShare: 0.05, // Estimate for medical aesthetics
      top5CustomerPercentage: 0.25, // Estimate
      revenueVolatility: 0.18 // Healthcare services volatility
    };

    const industryData = {
      industryGrowth: 0.12, // Medical aesthetics industry growth
      regulatoryIntensity: 'high',
      ...industryContext
    };

    return riskEngine.assessComprehensiveRisk(companyData, industryData);
  }, [riskEngine, modelData, industryContext]);

  // Calculate stress testing results
  const stressTestResults = useMemo(() => {
    if (!modelData) return null;

    const companyData = {
      revenue: modelData.revenue || 3726.101,
      adjustedEBITDA: modelData.adjustedEBITDA || 687.626,
      ebitdaMultiple: modelData.ebitdaMultiple || 7.0,
      totalDebt: modelData.netDebt || 1948.12,
      interestExpense: modelData.interestExpense || 194.812,
      freeCashFlow: (modelData.adjustedEBITDA || 687.626) * 0.7
    };

    return riskEngine.performStressTesting(companyData);
  }, [riskEngine, modelData]);

  // Calculate credit analysis
  const creditAnalysis = useMemo(() => {
    if (!modelData) return null;

    const companyData = {
      revenue: modelData.revenue || 3726.101,
      adjustedEBITDA: modelData.adjustedEBITDA || 687.626,
      totalDebt: modelData.netDebt || 1948.12,
      interestExpense: modelData.interestExpense || 194.812,
      cash: modelData.cash || 0,
      equity: modelData.equityValue || 2865.264,
      currentAssets: modelData.revenue * 0.4,
      currentLiabilities: modelData.revenue * 0.2,
      freeCashFlow: (modelData.adjustedEBITDA || 687.626) * 0.7
    };

    return riskEngine.performCreditAnalysis(companyData);
  }, [riskEngine, modelData]);

  const formatCurrency = (value) => {
    if (isNaN(value) || value === 0) return '$0';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value * 1000); // Convert from thousands
  };

  const formatPercentage = (value) => {
    if (isNaN(value) || value === 0) return '0.0%';
    return `${(value * 100).toFixed(1)}%`;
  };

  const formatRatio = (value) => {
    if (isNaN(value) || value === 0) return '0.0x';
    return `${value.toFixed(1)}x`;
  };

  const getRiskColor = (score) => {
    if (score >= 0.8) return 'text-destructive bg-destructive/5';
    if (score >= 0.6) return 'text-warning bg-orange-50';
    if (score >= 0.4) return 'text-warning bg-warning/5';
    if (score >= 0.2) return 'text-primary bg-primary/5';
    return 'text-success bg-success/5';
  };

  const renderOverviewView = () => (
    <div className="space-y-4">
      {riskAssessment && (
        <>
          {/* Overall Risk Rating */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-muted-foreground">Overall Risk Rating</div>
                  <div className="text-2xl font-bold" style={{ color: riskAssessment.riskRating.color }}>
                    {riskAssessment.riskRating.rating}
                  </div>
                  <div className="text-sm" style={{ color: riskAssessment.riskRating.color }}>
                    {riskAssessment.riskRating.description}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-muted-foreground">Risk Score</div>
                  <div className="text-lg font-semibold">
                    {(riskAssessment.compositeScore * 100).toFixed(0)}/100
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Risk Factor Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Risk Factor Analysis</CardTitle>
            </CardHeader>
            <CardContent className="p-3">
              <div className="space-y-3">
                {Object.entries(riskAssessment.riskFactors).map(([category, assessment]) => (
                  <div key={category} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className={`px-2 py-1 rounded text-xs font-medium ${getRiskColor(assessment.score)}`}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {assessment.rating}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">
                        {(assessment.score * 100).toFixed(0)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Key Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Risk Mitigation Recommendations</CardTitle>
            </CardHeader>
            <CardContent className="p-3">
              <div className="space-y-2">
                {riskAssessment.recommendations.slice(0, 4).map((rec, index) => (
                  <div key={index} className="flex items-start space-x-2">
                    <Icon name="AlertTriangle" size={12} className="text-orange-500 mt-0.5" />
                    <div className="text-xs text-muted-foreground">{rec}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );

  const renderStressTestView = () => (
    <div className="space-y-4">
      {stressTestResults && (
        <>
          {/* Scenario Selection */}
          <Card>
            <CardContent className="p-3">
              <div className="text-xs text-muted-foreground mb-2">Stress Scenario</div>
              <div className="flex space-x-1">
                {['mild', 'moderate', 'severe'].map((scenario) => (
                  <button
                    key={scenario}
                    onClick={() => setStressScenario(scenario)}
                    className={`px-2 py-1 text-xs rounded ${
                      stressScenario === scenario
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    }`}
                  >
                    {scenario.charAt(0).toUpperCase() + scenario.slice(1)}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Base vs Stressed Metrics */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Valuation Impact Analysis</CardTitle>
            </CardHeader>
            <CardContent className="p-3">
              {stressTestResults.stressResults[stressScenario] && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="text-muted-foreground">Base Valuation</div>
                      <div className="font-semibold">{formatCurrency(stressTestResults.baseValuation / 1000)}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Stressed Valuation</div>
                      <div className="font-semibold">{formatCurrency(stressTestResults.stressResults[stressScenario].impact.newValuation / 1000)}</div>
                    </div>
                  </div>
                  
                  <div className="border-t pt-2">
                    <div className="flex justify-between items-center">
                      <div className="text-muted-foreground text-xs">Valuation Change</div>
                      <div className={`text-xs font-semibold ${
                        stressTestResults.stressResults[stressScenario].impact.valuationChangePercent < 0 
                          ? 'text-destructive' : 'text-success'
                      }`}>
                        {stressTestResults.stressResults[stressScenario].impact.valuationChangePercent.toFixed(1)}%
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Stress Factors */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Stress Assumptions</CardTitle>
            </CardHeader>
            <CardContent className="p-3">
              {stressTestResults.stressResults[stressScenario] && (
                <div className="space-y-2">
                  {Object.entries(stressTestResults.stressResults[stressScenario].scenario).map(([factor, value]) => (
                    <div key={factor} className="flex justify-between text-xs">
                      <div className="text-muted-foreground">
                        {factor.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                      </div>
                      <div className="font-medium text-destructive">
                        {formatPercentage(value)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );

  const renderCreditView = () => (
    <div className="space-y-4">
      {creditAnalysis && (
        <>
          {/* Credit Rating */}
          <Card>
            <CardContent className="p-4">
              <div className="text-center">
                <div className="text-sm text-muted-foreground">Credit Rating</div>
                <div className="text-2xl font-bold text-primary">
                  {creditAnalysis.creditRating.rating || 'B+'}
                </div>
                <div className="text-xs text-muted-foreground">
                  {creditAnalysis.creditRating.description || 'Investment Grade'}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Key Credit Metrics */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Credit Metrics</CardTitle>
            </CardHeader>
            <CardContent className="p-3">
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <div className="text-muted-foreground">Debt/EBITDA</div>
                  <div className="font-medium">{formatRatio(creditAnalysis.creditMetrics.totalDebtToEBITDA)}</div>
                </div>
                <div className="flex justify-between text-xs">
                  <div className="text-muted-foreground">Interest Coverage</div>
                  <div className="font-medium">{formatRatio(creditAnalysis.creditMetrics.interestCoverage)}</div>
                </div>
                <div className="flex justify-between text-xs">
                  <div className="text-muted-foreground">Current Ratio</div>
                  <div className="font-medium">{formatRatio(creditAnalysis.creditMetrics.currentRatio)}</div>
                </div>
                <div className="flex justify-between text-xs">
                  <div className="text-muted-foreground">Quick Ratio</div>
                  <div className="font-medium">{formatRatio(creditAnalysis.creditMetrics.quickRatio)}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Debt Capacity */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Debt Capacity Analysis</CardTitle>
            </CardHeader>
            <CardContent className="p-3">
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <div className="text-muted-foreground">Current Debt</div>
                  <div className="font-medium">{formatCurrency((modelData.netDebt || 1948.12) / 1000)}</div>
                </div>
                <div className="flex justify-between text-xs">
                  <div className="text-muted-foreground">Max Debt Capacity</div>
                  <div className="font-medium">{formatCurrency(creditAnalysis.debtCapacity?.maxDebt / 1000 || 2500)}</div>
                </div>
                <div className="flex justify-between text-xs">
                  <div className="text-muted-foreground">Additional Capacity</div>
                  <div className="font-medium text-success">
                    {formatCurrency((creditAnalysis.debtCapacity?.maxDebt / 1000 || 2500) - (modelData.netDebt || 1948.12) / 1000)}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );

  const viewTabs = [
    { id: 'overview', label: 'Overview', icon: 'Shield' },
    { id: 'stress', label: 'Stress Test', icon: 'TrendingDown' },
    { id: 'credit', label: 'Credit', icon: 'CreditCard' }
  ];

  return (
    <div className="h-full bg-background flex flex-col">
      {/* Header */}
      <div className="bg-card border-b border-border p-3">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Risk Assessment</h3>
            <p className="text-xs text-muted-foreground">
              Comprehensive risk analysis
            </p>
          </div>
          <Button variant="ghost" size="sm">
            <Icon name="RefreshCw" size={12} />
          </Button>
        </div>

        {/* View Tabs */}
        <div className="flex space-x-1">
          {viewTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveView(tab.id)}
              className={`flex items-center space-x-1 px-2 py-1 rounded text-xs font-medium transition-smooth ${
                activeView === tab.id
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              <Icon name={tab.icon} size={12} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3">
        {activeView === 'overview' && renderOverviewView()}
        {activeView === 'stress' && renderStressTestView()}
        {activeView === 'credit' && renderCreditView()}
      </div>
    </div>
  );
};

export default RiskAssessmentPanel;