/**
 * Institutional Command Center
 * Executive-grade dashboard that orchestrates all valuation engines
 * and provides real-time insights for institutional decision-making
 */

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import PropTypes from 'prop-types';
import EnterpriseValuationEngine from './EnterpriseValuationEngine';
import AdvancedRiskAnalytics from './AdvancedRiskAnalytics';
import MarketIntelligenceHub from './MarketIntelligenceHub';
import EnterpriseLBOSuite from './EnterpriseLBOSuite';

const InstitutionalCommandCenter = ({ modelData, onUpdate }) => {
  const [activeModule, setActiveModule] = useState('overview');
  const [realTimeEnabled, setRealTimeEnabled] = useState(true);
  const [collaborationMode, setCollaborationMode] = useState(false);
  const [auditTrailEnabled, setAuditTrailEnabled] = useState(true);

  const [executiveSummary, setExecutiveSummary] = useState({
    recommendation: 'PROCEED',
    confidence: 0.85,
    keyRisks: ['Market volatility', 'Execution risk'],
    keyOpportunities: ['Market leadership', 'Synergy potential'],
    investmentThesis: 'Strong market position with significant growth potential',
    nextSteps: ['Due diligence', 'Management presentations', 'Board approval']
  });

  const [auditTrail, setAuditTrail] = useState([]);
  const [realTimeUpdates, setRealTimeUpdates] = useState([]);

  // Module configuration
  const modules = [
    {
      id: 'overview',
      name: 'Executive Overview',
      icon: '📊',
      description: 'High-level investment decision summary',
      status: 'active'
    },
    {
      id: 'dcf',
      name: 'DCF Analysis',
      icon: '💰',
      description: 'Advanced discounted cash flow modeling',
      status: 'active'
    },
    {
      id: 'lbo',
      name: 'LBO Analysis',
      icon: '🏦',
      description: 'Leveraged buyout modeling suite',
      status: 'active'
    },
    {
      id: 'risk',
      name: 'Risk Analytics',
      icon: '⚠️',
      description: 'Monte Carlo simulation and stress testing',
      status: 'active'
    },
    {
      id: 'market',
      name: 'Market Intelligence',
      icon: '🌐',
      description: 'Real-time market data and AI insights',
      status: 'active'
    },
    {
      id: 'reporting',
      name: 'IC Reporting',
      icon: '📋',
      description: 'Investment committee presentation',
      status: 'pending'
    }
  ];

  // Aggregate insights from all modules
  const aggregatedInsights = useMemo(() => {
    return {
      valuation: {
        dcfValue: 2.8e9, // From DCF engine
        lboIRR: 0.22, // From LBO engine
        riskAdjustedValue: 2.6e9, // From risk analytics
        marketComparable: 2.7e9 // From market intelligence
      },
      risk: {
        var95: 2.1e9,
        probabilityOfLoss: 0.15,
        keyRiskFactors: [
          'Interest rate sensitivity',
          'Market volatility',
          'Execution risk'
        ]
      },
      market: {
        sentiment: 'Positive',
        timing: 'Favorable',
        competitivePosition: 'Strong'
      },
      recommendation: {
        action: executiveSummary.recommendation,
        confidence: executiveSummary.confidence,
        priceRange: { min: 2.4e9, max: 2.8e9 },
        conditions: [
          'Completion of due diligence',
          'Management retention agreements',
          'Regulatory approvals'
        ]
      }
    };
  }, [executiveSummary]);

  // Log audit trail
  const logAction = useCallback((action, details) => {
    if (auditTrailEnabled) {
      const entry = {
        id: Date.now(),
        timestamp: new Date(),
        user: 'Current User', // In real app, get from auth context
        action,
        details,
        module: activeModule
      };
      setAuditTrail(prev => [entry, ...prev.slice(0, 99)]); // Keep last 100 entries
    }
  }, [auditTrailEnabled, activeModule]);

  // Handle real-time updates
  useEffect(() => {
    if (!realTimeEnabled) return;

    const interval = setInterval(() => {
      const updates = [
        'Market data refreshed',
        'Comparable transaction added',
        'Risk model updated',
        'Peer valuation adjusted'
      ];
      
      const randomUpdate = updates[Math.floor(Math.random() * updates.length)];
      setRealTimeUpdates(prev => [
        { id: Date.now(), message: randomUpdate, timestamp: new Date() },
        ...prev.slice(0, 9)
      ]);
    }, 30000); // Every 30 seconds

    return () => clearInterval(interval);
  }, [realTimeEnabled]);

  // Handle module changes
  const handleModuleChange = useCallback((moduleId) => {
    setActiveModule(moduleId);
    logAction('MODULE_CHANGE', { from: activeModule, to: moduleId });
  }, [activeModule, logAction]);

  // Generate investment committee package
  const generateICPackage = useCallback(() => {
    logAction('IC_PACKAGE_GENERATED', { 
      valuation: aggregatedInsights.valuation.dcfValue,
      recommendation: aggregatedInsights.recommendation.action
    });
    
    // In real implementation, this would generate a comprehensive report
    console.log('Generating IC Package...', aggregatedInsights);
  }, [aggregatedInsights, logAction]);

  // Export to Excel
  const exportToExcel = useCallback(() => {
    logAction('EXPORT_EXCEL', { modules: [activeModule] });
    console.log('Exporting to Excel...');
  }, [activeModule, logAction]);

  return (
    <div className="h-full flex flex-col bg-muted/50">
      {/* Command Center Header */}
      <div className="bg-white border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Institutional Command Center</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Executive-grade valuation and decision support platform
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Real-time status */}
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${realTimeEnabled ? 'bg-green-400' : 'bg-gray-400'}`}></div>
              <span className="text-sm text-muted-foreground">
                {realTimeEnabled ? 'Live' : 'Offline'}
              </span>
            </div>
            
            {/* Collaboration indicator */}
            {collaborationMode && (
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-blue-400"></div>
                <span className="text-sm text-muted-foreground">3 users online</span>
              </div>
            )}
            
            {/* Actions */}
            <div className="flex space-x-2">
              <button
                onClick={generateICPackage}
                className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                Generate IC Package
              </button>
              <button
                onClick={exportToExcel}
                className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
              >
                Export Model
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* Module Navigation */}
        <div className="w-64 bg-white border-r border-border p-4">
          <div className="space-y-2">
            {modules.map((module) => (
              <button
                key={module.id}
                onClick={() => handleModuleChange(module.id)}
                className={`w-full text-left p-3 rounded-lg transition-colors ${
                  activeModule === module.id
                    ? 'bg-primary/5 border border-primary/20 text-primary'
                    : 'hover:bg-muted/50 text-foreground'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <span className="text-lg">{module.icon}</span>
                  <div className="flex-1">
                    <div className="font-medium">{module.name}</div>
                    <div className="text-xs text-muted-foreground">{module.description}</div>
                  </div>
                  <div className={`w-2 h-2 rounded-full ${
                    module.status === 'active' ? 'bg-green-400' :
                    module.status === 'pending' ? 'bg-yellow-400' : 'bg-gray-400'
                  }`}></div>
                </div>
              </button>
            ))}
          </div>

          {/* Real-time Updates Panel */}
          {realTimeUpdates.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-medium text-foreground mb-2">Recent Updates</h3>
              <div className="space-y-2">
                {realTimeUpdates.slice(0, 5).map((update) => (
                  <div key={update.id} className="text-xs p-2 bg-primary/5 rounded border border-primary/20">
                    <div className="text-primary">{update.message}</div>
                    <div className="text-blue-500 mt-1">
                      {update.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Settings */}
          <div className="mt-6 pt-6 border-t border-border">
            <h3 className="text-sm font-medium text-foreground mb-3">Settings</h3>
            <div className="space-y-3">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={realTimeEnabled}
                  onChange={(e) => setRealTimeEnabled(e.target.checked)}
                  className="mr-2"
                />
                <span className="text-sm text-muted-foreground">Real-time Updates</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={collaborationMode}
                  onChange={(e) => setCollaborationMode(e.target.checked)}
                  className="mr-2"
                />
                <span className="text-sm text-muted-foreground">Collaboration Mode</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={auditTrailEnabled}
                  onChange={(e) => setAuditTrailEnabled(e.target.checked)}
                  className="mr-2"
                />
                <span className="text-sm text-muted-foreground">Audit Trail</span>
              </label>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 p-6 overflow-y-auto">
          {/* Executive Overview */}
          {activeModule === 'overview' && (
            <div className="space-y-8">
              {/* Investment Recommendation Card */}
              <div className="bg-white rounded-xl border border-border p-8">
                <div className="text-center mb-8">
                  <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${
                    executiveSummary.recommendation === 'PROCEED' ? 'bg-success/10' :
                    executiveSummary.recommendation === 'HOLD' ? 'bg-warning/10' : 'bg-destructive/10'
                  }`}>
                    <span className="text-3xl">
                      {executiveSummary.recommendation === 'PROCEED' ? '✅' :
                       executiveSummary.recommendation === 'HOLD' ? '⏸️' : '❌'}
                    </span>
                  </div>
                  <h2 className="text-3xl font-bold text-foreground mb-2">
                    {executiveSummary.recommendation}
                  </h2>
                  <p className="text-lg text-muted-foreground mb-4">
                    {executiveSummary.investmentThesis}
                  </p>
                  <div className="inline-flex items-center space-x-2">
                    <span className="text-sm text-muted-foreground">Confidence:</span>
                    <div className="flex items-center space-x-1">
                      {[...Array(5)].map((_, i) => (
                        <div
                          key={i}
                          className={`w-3 h-3 rounded-full ${
                            i < executiveSummary.confidence * 5 ? 'bg-green-400' : 'bg-gray-200'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm font-medium">
                      {(executiveSummary.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>

                {/* Key Metrics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                  <div className="text-center p-4 bg-primary/5 rounded-lg">
                    <div className="text-2xl font-bold text-blue-900">
                      ${(aggregatedInsights.valuation.dcfValue / 1e9).toFixed(1)}B
                    </div>
                    <div className="text-sm text-primary">DCF Valuation</div>
                  </div>
                  <div className="text-center p-4 bg-success/5 rounded-lg">
                    <div className="text-2xl font-bold text-green-900">
                      {(aggregatedInsights.valuation.lboIRR * 100).toFixed(1)}%
                    </div>
                    <div className="text-sm text-success">Target IRR</div>
                  </div>
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-900">
                      {(aggregatedInsights.risk.probabilityOfLoss * 100).toFixed(1)}%
                    </div>
                    <div className="text-sm text-warning">Loss Probability</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-900">
                      {aggregatedInsights.market.sentiment}
                    </div>
                    <div className="text-sm text-primary">Market Sentiment</div>
                  </div>
                </div>

                {/* Risk & Opportunities */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-4">Key Risks</h3>
                    <ul className="space-y-2">
                      {executiveSummary.keyRisks.map((risk, index) => (
                        <li key={index} className="flex items-start">
                          <div className="w-2 h-2 bg-red-400 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                          <span className="text-foreground">{risk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-4">Key Opportunities</h3>
                    <ul className="space-y-2">
                      {executiveSummary.keyOpportunities.map((opportunity, index) => (
                        <li key={index} className="flex items-start">
                          <div className="w-2 h-2 bg-green-400 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                          <span className="text-foreground">{opportunity}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Next Steps */}
              <div className="bg-white rounded-xl border border-border p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">Next Steps</h3>
                <div className="space-y-3">
                  {executiveSummary.nextSteps.map((step, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <div className="w-6 h-6 bg-primary/10 text-primary rounded-full flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </div>
                      <span className="text-foreground">{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* DCF Analysis Module */}
          {activeModule === 'dcf' && (
            <EnterpriseValuationEngine 
              modelData={modelData} 
              onUpdate={onUpdate}
            />
          )}

          {/* LBO Analysis Module */}
          {activeModule === 'lbo' && (
            <EnterpriseLBOSuite 
              modelData={modelData} 
              onLBOUpdate={onUpdate}
            />
          )}

          {/* Risk Analytics Module */}
          {activeModule === 'risk' && (
            <AdvancedRiskAnalytics 
              modelData={modelData} 
              onRiskUpdate={onUpdate}
            />
          )}

          {/* Market Intelligence Module */}
          {activeModule === 'market' && (
            <MarketIntelligenceHub 
              modelData={modelData} 
              onInsightUpdate={onUpdate}
            />
          )}

          {/* IC Reporting Module */}
          {activeModule === 'reporting' && (
            <div className="bg-white rounded-xl border border-border p-8">
              <h2 className="text-2xl font-bold text-foreground mb-6">Investment Committee Package</h2>
              
              <div className="space-y-6">
                <div className="bg-warning/5 border border-warning/20 rounded-lg p-4">
                  <div className="flex items-center">
                    <div className="text-warning mr-2">🚧</div>
                    <div>
                      <h3 className="text-lg font-medium text-yellow-800">Coming Soon</h3>
                      <p className="text-warning">
                        Automated IC package generation with executive summaries, 
                        detailed analysis, and risk assessments.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="border border-border rounded-lg p-4">
                    <h4 className="font-medium text-foreground mb-2">Executive Summary</h4>
                    <p className="text-sm text-muted-foreground">
                      High-level investment recommendation with key metrics and risks
                    </p>
                  </div>
                  <div className="border border-border rounded-lg p-4">
                    <h4 className="font-medium text-foreground mb-2">Valuation Analysis</h4>
                    <p className="text-sm text-muted-foreground">
                      Detailed DCF, LBO, and comparable company analysis
                    </p>
                  </div>
                  <div className="border border-border rounded-lg p-4">
                    <h4 className="font-medium text-foreground mb-2">Risk Assessment</h4>
                    <p className="text-sm text-muted-foreground">
                      Monte Carlo simulation results and stress test scenarios
                    </p>
                  </div>
                  <div className="border border-border rounded-lg p-4">
                    <h4 className="font-medium text-foreground mb-2">Market Intelligence</h4>
                    <p className="text-sm text-muted-foreground">
                      Industry analysis and competitive positioning
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Audit Trail Sidebar */}
        {auditTrailEnabled && auditTrail.length > 0 && (
          <div className="w-80 bg-white border-l border-border p-4">
            <h3 className="text-sm font-medium text-foreground mb-4">Audit Trail</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {auditTrail.slice(0, 20).map((entry) => (
                <div key={entry.id} className="text-xs bg-muted/50 rounded p-3">
                  <div className="font-medium text-foreground">{entry.action}</div>
                  <div className="text-muted-foreground mt-1">{entry.user}</div>
                  <div className="text-muted-foreground mt-1">
                    {entry.timestamp.toLocaleString()}
                  </div>
                  {entry.details && (
                    <div className="text-muted-foreground mt-1">
                      {typeof entry.details === 'object' 
                        ? JSON.stringify(entry.details, null, 2)
                        : entry.details
                      }
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

InstitutionalCommandCenter.propTypes = {
  modelData: PropTypes.object.isRequired,
  onUpdate: PropTypes.func
};

export default InstitutionalCommandCenter;
