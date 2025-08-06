import React, { useState } from 'react';

const EnhancedAnalyticsPanel = ({ 
  riskAnalysis, 
  validationResults, 
  workingCapitalAnalysis,
  modelData 
}) => {
  const [activeTab, setActiveTab] = useState('risk');

  if (!riskAnalysis && !validationResults && !workingCapitalAnalysis) {
    return (
      <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-xl p-6">
        <div className="flex items-center justify-center h-32">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
            <p className="text-sm text-muted-foreground">Loading enhanced analytics...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-xl">
      {/* Tab Navigation */}
      <div className="border-b border-border/50">
        <div className="flex space-x-1 p-1">
          {[
            { id: 'risk', label: 'Risk Analytics', count: riskAnalysis ? '✓' : '⏳' },
            { id: 'validation', label: 'Model Validation', count: validationResults ? '✓' : '⏳' },
            { id: 'working-capital', label: 'Working Capital', count: workingCapitalAnalysis ? '✓' : '⏳' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-2 text-xs font-medium rounded-md transition-colors ${
                activeTab === tab.id
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              {tab.label} {tab.count}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-4 max-h-96 overflow-y-auto">
        {activeTab === 'risk' && (
          <RiskAnalyticsTab riskAnalysis={riskAnalysis} />
        )}
        {activeTab === 'validation' && (
          <ValidationTab validationResults={validationResults} />
        )}
        {activeTab === 'working-capital' && (
          <WorkingCapitalTab workingCapitalAnalysis={workingCapitalAnalysis} />
        )}
      </div>
    </div>
  );
};

const RiskAnalyticsTab = ({ riskAnalysis }) => {
  if (!riskAnalysis) {
    return <div className="text-sm text-muted-foreground">Risk analysis in progress...</div>;
  }

  const { analytics, summary, sensitivities } = riskAnalysis;
  const enterpriseValue = analytics['Enterprise Value'];
  const equityValue = analytics['Equity Value'];

  return (
    <div className="space-y-4">
      <div>
        <h4 className="font-medium text-foreground mb-2">Monte Carlo Risk Analysis</h4>
        <div className="text-xs text-muted-foreground mb-3">
          {summary.successfulIterations.toLocaleString()} iterations • {(summary.successRate * 100).toFixed(1)}% success rate
        </div>
      </div>

      {enterpriseValue && (
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <h5 className="text-xs font-medium text-foreground">Enterprise Value</h5>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Mean:</span>
                <span className="font-medium">${enterpriseValue.mean.toFixed(0)}M</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Std Dev:</span>
                <span>${enterpriseValue.stdDev.toFixed(0)}M</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">VaR (95%):</span>
                <span className="text-destructive">${enterpriseValue.valueAtRisk.var_95.toFixed(0)}M</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h5 className="text-xs font-medium text-foreground">Key Percentiles</h5>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">P10:</span>
                <span>${enterpriseValue.percentiles.p10.toFixed(0)}M</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">P50:</span>
                <span>${enterpriseValue.percentiles.p50.toFixed(0)}M</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">P90:</span>
                <span>${enterpriseValue.percentiles.p90.toFixed(0)}M</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {sensitivities && (
        <div className="mt-4">
          <h5 className="text-xs font-medium text-foreground mb-2">Parameter Sensitivities</h5>
          <div className="space-y-1 text-xs">
            {Object.entries(sensitivities['Enterprise Value'] || {}).map(([param, sensitivity]) => (
              <div key={param} className="flex justify-between">
                <span className="text-muted-foreground capitalize">
                  {param.replace(/([A-Z])/g, ' $1').trim()}:
                </span>
                <span className={`${Math.abs(sensitivity.correlation) > 0.5 ? 'font-medium' : ''}`}>
                  ρ = {sensitivity.correlation.toFixed(3)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const ValidationTab = ({ validationResults }) => {
  if (!validationResults) {
    return <div className="text-sm text-muted-foreground">Model validation in progress...</div>;
  }

  const { overallScore, passedTests, totalTests, tests, recommendations } = validationResults;
  const scoreColor = overallScore >= 0.8 ? 'text-success' : overallScore >= 0.6 ? 'text-warning' : 'text-destructive';

  return (
    <div className="space-y-4">
      <div>
        <h4 className="font-medium text-foreground mb-2">Model Validation Results</h4>
        <div className="flex items-center gap-3 mb-3">
          <div className={`text-lg font-bold ${scoreColor}`}>
            {(overallScore * 100).toFixed(0)}%
          </div>
          <div className="text-xs text-muted-foreground">
            {passedTests}/{totalTests} tests passed
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <h5 className="text-xs font-medium text-foreground">Test Results</h5>
        {Object.entries(tests).map(([testName, testResult]) => (
          <div key={testName} className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground capitalize">
              {testName.replace(/([A-Z])/g, ' $1').trim()}:
            </span>
            <div className="flex items-center gap-2">
              <span className={testResult.passed ? 'text-success' : 'text-destructive'}>
                {testResult.passed ? '✓' : '✗'}
              </span>
              {testResult.score && (
                <span className="text-xs text-muted-foreground">
                  {(testResult.score * 100).toFixed(0)}%
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {recommendations && recommendations.length > 0 && (
        <div className="mt-4">
          <h5 className="text-xs font-medium text-foreground mb-2">Recommendations</h5>
          <div className="space-y-2">
            {recommendations.slice(0, 3).map((rec, index) => (
              <div key={index} className="text-xs">
                <div className="flex items-start gap-2">
                  <span className={`inline-block w-2 h-2 rounded-full mt-1.5 ${
                    rec.priority === 'High' ? 'bg-destructive/50' : 
                    rec.priority === 'Medium' ? 'bg-warning/50' : 'bg-success/50'
                  }`}></span>
                  <div>
                    <div className="font-medium text-foreground">{rec.recommendation}</div>
                    <div className="text-muted-foreground text-xs mt-1">{rec.rationale}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const WorkingCapitalTab = ({ workingCapitalAnalysis }) => {
  if (!workingCapitalAnalysis) {
    return <div className="text-sm text-muted-foreground">Working capital analysis in progress...</div>;
  }

  const { projections, optimization, financing } = workingCapitalAnalysis;
  
  // Calculate averages
  const avgCCC = projections.cashConversionCycle.reduce((sum, val) => sum + val, 0) / projections.cashConversionCycle.length;
  const avgDSO = projections.dso.reduce((sum, val) => sum + val, 0) / projections.dso.length;
  const avgDIO = projections.dio.reduce((sum, val) => sum + val, 0) / projections.dio.length;
  const avgDPO = projections.dpo.reduce((sum, val) => sum + val, 0) / projections.dpo.length;

  return (
    <div className="space-y-4">
      <div>
        <h4 className="font-medium text-foreground mb-2">Working Capital Analysis</h4>
        <div className="text-xs text-muted-foreground mb-3">
          {projections.cashConversionCycle.length} year projection with dynamic modeling
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <h5 className="text-xs font-medium text-foreground">Cash Conversion Cycle</h5>
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Average:</span>
              <span className="font-medium">{avgCCC.toFixed(0)} days</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">DSO:</span>
              <span>{avgDSO.toFixed(0)} days</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">DIO:</span>
              <span>{avgDIO.toFixed(0)} days</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">DPO:</span>
              <span>{avgDPO.toFixed(0)} days</span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <h5 className="text-xs font-medium text-foreground">Financing Impact</h5>
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Cumulative Investment:</span>
              <span className="font-medium">${financing.cumulativeInvestment.toFixed(0)}M</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Peak Funding:</span>
              <span>${financing.peakFunding.toFixed(0)}M</span>
            </div>
            {financing.seasonalFunding && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Seasonal Variance:</span>
                <span>${financing.seasonalFunding.variance.toFixed(0)}M</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {optimization.opportunities && optimization.opportunities.length > 0 && (
        <div className="mt-4">
          <h5 className="text-xs font-medium text-foreground mb-2">Optimization Opportunities</h5>
          <div className="space-y-2">
            {optimization.opportunities.slice(0, 2).map((opp, index) => (
              <div key={index} className="text-xs">
                <div className="flex justify-between items-start">
                  <span className="text-muted-foreground">{opp.component}:</span>
                  <span className="font-medium text-success">
                    ${opp.potentialSavings.toFixed(0)}M
                  </span>
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {opp.description}
                </div>
              </div>
            ))}
          </div>
          {optimization.potentialSavings.total > 0 && (
            <div className="mt-2 pt-2 border-t border-border/50">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-foreground">Total Potential:</span>
                <span className="text-success">
                  ${optimization.potentialSavings.total.toFixed(0)}M
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default EnhancedAnalyticsPanel;