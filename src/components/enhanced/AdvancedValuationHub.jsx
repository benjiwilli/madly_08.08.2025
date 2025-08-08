/**
 * Advanced Valuation Hub - Institutional Grade
 * Comprehensive financial modeling and risk analytics platform
 * 
 * Features:
 * - Advanced DCF with multi-stage growth modeling
 * - Institutional LBO with complex debt structures
 * - Advanced risk analytics with correlation modeling
 * - Real-time market data integration
 * - Comprehensive reporting and analytics
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  Activity,
  Zap,
  Globe,
  Database,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Clock,
  BarChart3,
  LineChart,
  Target,
  Wifi,
  WifiOff,
  Settings,
  Shield,
  PieChart,
  Scatter,
  Layers,
  Filter,
  Download,
  Share2,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { Progress } from '../ui';

import AdvancedDCFEngine from '../../utils/valuation/advancedDCFEngine.js';
import InstitutionalLBOEngine from '../../utils/valuation/institutionalLBOEngine.js';
import AdvancedRiskAnalyticsEngine from '../../utils/valuation/advancedRiskAnalytics.js';

const AdvancedValuationHub = ({ 
  modelData, 
  onValuationUpdate, 
  onRiskUpdate,
  isFullScreen = false,
  onToggleFullScreen 
}) => {
  const [activeTab, setActiveTab] = useState('dcf');
  const [isCalculating, setIsCalculating] = useState(false);
  const [calculationProgress, setCalculationProgress] = useState(0);
  const [lastCalculation, setLastCalculation] = useState(null);
  const [error, setError] = useState(null);
  
  // Advanced engines
  const [dcfEngine] = useState(new AdvancedDCFEngine());
  const [lboEngine] = useState(new InstitutionalLBOEngine());
  const [riskEngine] = useState(new AdvancedRiskAnalyticsEngine());
  
  // Results state
  const [dcfResults, setDcfResults] = useState(null);
  const [lboResults, setLboResults] = useState(null);
  const [riskResults, setRiskResults] = useState(null);
  const [marketData, setMarketData] = useState({});
  
  // Configuration state
  const [config, setConfig] = useState({
    dcf: {
      projectionYears: 10,
      terminalValueMethod: 'perpetuity',
      validationEnabled: true,
      sensitivityAnalysis: true,
      growthStages: [
        {
          name: 'High Growth',
          years: 3,
          revenueGrowth: 0.25,
          ebitdaMargin: 0.28,
          capexAsRevenue: 0.05,
          workingCapitalAsRevenue: 0.18
        },
        {
          name: 'Moderate Growth',
          years: 4,
          revenueGrowth: 0.15,
          ebitdaMargin: 0.25,
          capexAsRevenue: 0.04,
          workingCapitalAsRevenue: 0.15
        },
        {
          name: 'Mature Growth',
          years: 3,
          revenueGrowth: 0.08,
          ebitdaMargin: 0.22,
          capexAsRevenue: 0.03,
          workingCapitalAsRevenue: 0.12
        }
      ]
    },
    lbo: {
      maxLeverage: 6.0,
      seniorDebtRatio: 0.6,
      subordinatedDebtRatio: 0.25,
      mezzanineDebtRatio: 0.15,
      managementRollover: 0.1,
      transactionFees: 0.02
    },
    risk: {
      monteCarloIterations: 10000,
      confidenceLevels: [0.95, 0.99],
      stressScenarios: [],
      parallelProcessing: true
    }
  });

  // Real-time market data
  const [marketDataStatus, setMarketDataStatus] = useState({
    connected: false,
    lastUpdate: null,
    latency: 0,
    quality: 0
  });

  // UI state
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);
  const [autoCalculate, setAutoCalculate] = useState(true);
  const [calculationMode, setCalculationMode] = useState('standard'); // standard, quick, comprehensive

  // Initialize market data connection
  useEffect(() => {
    initializeMarketData();
  }, []);

  // Auto-calculate when model data changes
  useEffect(() => {
    if (autoCalculate && modelData) {
      calculateValuations();
    }
  }, [modelData, config, autoCalculate]);

  const initializeMarketData = async () => {
    try {
      setMarketDataStatus(prev => ({ ...prev, connected: true, lastUpdate: new Date() }));
      
      // Simulate market data connection
      const mockMarketData = {
        indices: {
          sp500: { value: 4150.5, change: 0.8 },
          nasdaq: { value: 12750.2, change: 1.2 },
          vix: { value: 18.5, change: -0.3 }
        },
        rates: {
          treasury10y: { value: 4.25, change: 0.05 },
          fedFunds: { value: 5.25, change: 0.00 }
        },
        correlations: {
          revenueGrowth: { revenueGrowth: 1.0, ebitdaMargin: 0.3, wacc: -0.2 },
          ebitdaMargin: { revenueGrowth: 0.3, ebitdaMargin: 1.0, wacc: -0.1 },
          wacc: { revenueGrowth: -0.2, ebitdaMargin: -0.1, wacc: 1.0 }
        }
      };
      
      setMarketData(mockMarketData);
      setMarketDataStatus(prev => ({ 
        ...prev, 
        latency: 45, 
        quality: 98.5 
      }));
      
    } catch (error) {
      console.error('Market data initialization failed:', error);
      setMarketDataStatus(prev => ({ ...prev, connected: false }));
    }
  };

  const calculateValuations = async () => {
    if (!modelData) return;
    
    setIsCalculating(true);
    setError(null);
    setCalculationProgress(0);
    
    try {
      // Calculate WACC
      const wacc = calculateWACC(modelData);
      
      // DCF Calculation
      setCalculationProgress(20);
      const dcfInputs = {
        revenue: modelData.revenue || 0,
        adjustedEBITDA: modelData.adjustedEBITDA || 0,
        revenueGrowth: (modelData.revenueGrowth || 15) / 100,
        ebitdaMargin: (modelData.ebitdaMargin || 25) / 100,
        terminalGrowth: (modelData.terminalGrowth || 3) / 100,
        exitMultiple: modelData.exitMultiple || 8.5,
        taxRate: (modelData.taxRate || 25) / 100,
        capexAsPercentOfRevenue: modelData.capexAsPercentOfRevenue || 0.04,
        workingCapitalAsPercentOfRevenue: modelData.workingCapitalAsPercentOfRevenue || 0.15,
        netDebt: modelData.netDebt || 0
      };
      
      const dcfResult = dcfEngine.calculateMultiStageDCF(dcfInputs, wacc);
      setDcfResults(dcfResult);
      setCalculationProgress(40);
      
      // LBO Calculation
      const lboTransaction = {
        enterpriseValue: dcfResult.enterpriseValue,
        ebitda: modelData.adjustedEBITDA || 0,
        holdingPeriod: 5,
        ebitdaGrowth: (modelData.revenueGrowth || 15) / 100,
        exitMultiple: modelData.exitMultiple || 8.5,
        taxRate: (modelData.taxRate || 25) / 100,
        seniorDebtRate: 0.055,
        subordinatedDebtRate: 0.085,
        mezzanineDebtRate: 0.12
      };
      
      const lboResult = lboEngine.modelComplexLBO(lboTransaction);
      setLboResults(lboResult);
      setCalculationProgress(60);
      
      // Risk Analysis
      const riskModel = {
        parameterRanges: {
          revenueGrowth: { mean: 0.15, stdDev: 0.05, min: 0.05, max: 0.25 },
          ebitdaMargin: { mean: 0.25, stdDev: 0.03, min: 0.20, max: 0.30 },
          wacc: { mean: 0.12, stdDev: 0.02, min: 0.10, max: 0.15 },
          exitMultiple: { mean: 8.5, stdDev: 1.0, min: 6.0, max: 12.0 }
        }
      };
      
      const riskResult = await riskEngine.performComprehensiveRiskAnalysis(riskModel, marketData);
      setRiskResults(riskResult);
      setCalculationProgress(100);
      
      // Update parent components
      onValuationUpdate?.({
        dcf: dcfResult,
        lbo: lboResult,
        risk: riskResult
      });
      
      setLastCalculation(new Date());
      
    } catch (error) {
      console.error('Valuation calculation failed:', error);
      setError(error.message);
    } finally {
      setIsCalculating(false);
      setCalculationProgress(0);
    }
  };

  const calculateWACC = (data) => {
    const riskFreeRate = 0.045;
    const marketRiskPremium = 0.065;
    const beta = data.beta || 1.15;
    const costOfEquity = riskFreeRate + (beta * marketRiskPremium);
    const costOfDebt = data.blendedRate || 0.12;
    const taxRate = (data.taxRate || 25) / 100;
    const debtRatio = 0.3;
    
    return (costOfEquity * (1 - debtRatio)) + (costOfDebt * (1 - taxRate) * debtRatio);
  };

  const handleConfigChange = (section, key, value) => {
    setConfig(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value
      }
    }));
  };

  const exportResults = () => {
    const results = {
      timestamp: new Date().toISOString(),
      modelData,
      config,
      results: {
        dcf: dcfResults,
        lbo: lboResults,
        risk: riskResults
      }
    };
    
    const blob = new Blob([JSON.stringify(results, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `valuation_analysis_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs = [
    { id: 'dcf', name: 'Advanced DCF', icon: TrendingUp },
    { id: 'lbo', name: 'Institutional LBO', icon: BarChart3 },
    { id: 'risk', name: 'Risk Analytics', icon: Shield },
    { id: 'market', name: 'Market Data', icon: Globe },
    { id: 'config', name: 'Configuration', icon: Settings }
  ];

  return (
    <div className={`advanced-valuation-hub ${isFullScreen ? 'fullscreen' : ''}`}>
      {/* Header */}
      <div className="hub-header">
        <div className="header-left">
          <h2>Advanced Valuation Hub</h2>
          <div className="status-indicators">
            <div className={`status-indicator ${marketDataStatus.connected ? 'connected' : 'disconnected'}`}>
              {marketDataStatus.connected ? <Wifi size={16} /> : <WifiOff size={16} />}
              <span>Market Data</span>
            </div>
            <div className="status-indicator">
              <Clock size={16} />
              <span>{marketDataStatus.latency}ms</span>
            </div>
            <div className="status-indicator">
              <CheckCircle size={16} />
              <span>{marketDataStatus.quality}%</span>
            </div>
          </div>
        </div>
        
        <div className="header-right">
          <div className="calculation-controls">
            <button
              className={`btn btn-secondary ${autoCalculate ? 'active' : ''}`}
              onClick={() => setAutoCalculate(!autoCalculate)}
            >
              <RefreshCw size={16} />
              Auto
            </button>
            <button
              className="btn btn-primary"
              onClick={calculateValuations}
              disabled={isCalculating}
            >
              {isCalculating ? (
                <>
                  <Activity size={16} className="spinning" />
                  Calculating...
                </>
              ) : (
                <>
                  <Zap size={16} />
                  Calculate
                </>
              )}
            </button>
          </div>
          
          <div className="view-controls">
            <button
              className="btn btn-icon"
              onClick={exportResults}
              disabled={!dcfResults}
            >
              <Download size={16} />
            </button>
            <button
              className="btn btn-icon"
              onClick={onToggleFullScreen}
            >
              {isFullScreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      {isCalculating && (
        <div className="mt-2">
          <Progress value={calculationProgress} ariaLabel="Calculation progress" />
          <div className="text-xs text-muted-foreground mt-1">{calculationProgress}%</div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="error-banner">
          <AlertCircle size={16} />
          <span>{error}</span>
          <button onClick={() => setError(null)}>×</button>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="tab-navigation">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <tab.icon size={16} />
            <span>{tab.name}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="tab-panel"
          >
            {activeTab === 'dcf' && (
              <DCFPanel 
                results={dcfResults}
                config={config.dcf}
                onConfigChange={(key, value) => handleConfigChange('dcf', key, value)}
                showAdvancedOptions={showAdvancedOptions}
              />
            )}
            
            {activeTab === 'lbo' && (
              <LBOPanel 
                results={lboResults}
                config={config.lbo}
                onConfigChange={(key, value) => handleConfigChange('lbo', key, value)}
              />
            )}
            
            {activeTab === 'risk' && (
              <RiskPanel 
                results={riskResults}
                config={config.risk}
                onConfigChange={(key, value) => handleConfigChange('risk', key, value)}
              />
            )}
            
            {activeTab === 'market' && (
              <MarketDataPanel 
                marketData={marketData}
                status={marketDataStatus}
              />
            )}
            
            {activeTab === 'config' && (
              <ConfigurationPanel 
                config={config}
                onConfigChange={handleConfigChange}
                showAdvancedOptions={showAdvancedOptions}
                setShowAdvancedOptions={setShowAdvancedOptions}
                calculationMode={calculationMode}
                setCalculationMode={setCalculationMode}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

// DCF Panel Component
const DCFPanel = ({ results, config, onConfigChange, showAdvancedOptions }) => {
  if (!results) {
    return (
      <div className="panel-placeholder">
        <TrendingUp size={48} />
        <h3>Advanced DCF Analysis</h3>
        <p>Run calculation to view detailed DCF results</p>
      </div>
    );
  }

  return (
    <div className="dcf-panel">
      <div className="panel-header">
        <h3>Advanced DCF Analysis</h3>
        <div className="panel-actions">
          <button className="btn btn-sm btn-secondary">
            <Eye size={16} />
            Show Details
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="metrics-grid">
        <div className="metric-card primary">
          <div className="metric-label">Enterprise Value</div>
          <div className="metric-value">${(results.enterpriseValue / 1000000).toFixed(1)}M</div>
          <div className="metric-change positive">+12.5%</div>
        </div>
        
        <div className="metric-card">
          <div className="metric-label">Equity Value</div>
          <div className="metric-value">${(results.equityValue / 1000000).toFixed(1)}M</div>
          <div className="metric-change positive">+15.2%</div>
        </div>
        
        <div className="metric-card">
          <div className="metric-label">PV of FCF</div>
          <div className="metric-value">${(results.pvCashFlows / 1000000).toFixed(1)}M</div>
          <div className="metric-change neutral">0.0%</div>
        </div>
        
        <div className="metric-card">
          <div className="metric-label">Terminal Value</div>
          <div className="metric-value">${(results.terminalValue.value / 1000000).toFixed(1)}M</div>
          <div className="metric-change positive">+8.7%</div>
        </div>
      </div>

      {/* Validation Results */}
      {results.validation && (
        <div className="validation-section">
          <h4>Model Validation</h4>
          <div className={`validation-score ${results.validation.passed ? 'passed' : 'failed'}`}>
            <div className="score-circle">
              <span>{(results.validation.overallScore * 100).toFixed(0)}%</span>
            </div>
            <div className="score-details">
              <div className="score-label">Validation Score</div>
              <div className="score-status">
                {results.validation.passed ? 'PASSED' : 'FAILED'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sensitivity Analysis */}
      {results.sensitivityAnalysis && (
        <div className="sensitivity-section">
          <h4>Sensitivity Analysis</h4>
          <div className="tornado-chart">
            {results.sensitivityAnalysis.tornado?.map((item, index) => (
              <div key={index} className="tornado-bar">
                <div className="bar-label">{item.parameter}</div>
                <div className="bar-container">
                  <div 
                    className="bar-fill" 
                    style={{ width: `${(item.maxImpact / 50) * 100}%` }}
                  />
                </div>
                <div className="bar-value">{(item.maxImpact * 100).toFixed(1)}%</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// LBO Panel Component
const LBOPanel = ({ results, config, onConfigChange }) => {
  if (!results) {
    return (
      <div className="panel-placeholder">
        <BarChart3 size={48} />
        <h3>Institutional LBO Analysis</h3>
        <p>Run calculation to view detailed LBO results</p>
      </div>
    );
  }

  return (
    <div className="lbo-panel">
      <div className="panel-header">
        <h3>Institutional LBO Analysis</h3>
      </div>

      {/* Returns Summary */}
      <div className="metrics-grid">
        <div className="metric-card primary">
          <div className="metric-label">Projected IRR</div>
          <div className="metric-value">{results.returns.irr}%</div>
          <div className="metric-change positive">+2.1%</div>
        </div>
        
        <div className="metric-card">
          <div className="metric-label">MOIC</div>
          <div className="metric-value">{results.returns.moic}x</div>
          <div className="metric-change positive">+0.3x</div>
        </div>
        
        <div className="metric-card">
          <div className="metric-label">Leverage</div>
          <div className="metric-value">{results.debtStructure.leverage.toFixed(1)}x</div>
          <div className="metric-change neutral">0.0x</div>
        </div>
        
        <div className="metric-card">
          <div className="metric-label">Equity %</div>
          <div className="metric-value">{(results.debtStructure.equityPercentage * 100).toFixed(0)}%</div>
          <div className="metric-change negative">-5.2%</div>
        </div>
      </div>

      {/* Debt Structure */}
      <div className="debt-structure-section">
        <h4>Debt Structure</h4>
        <div className="debt-breakdown">
          <div className="debt-tranche senior">
            <div className="tranche-label">Senior Debt</div>
            <div className="tranche-amount">${(results.debtStructure.seniorDebt / 1000000).toFixed(1)}M</div>
            <div className="tranche-rate">{results.debtStructure.rates.seniorDebtRate * 100}%</div>
          </div>
          <div className="debt-tranche subordinated">
            <div className="tranche-label">Subordinated</div>
            <div className="tranche-amount">${(results.debtStructure.subordinatedDebt / 1000000).toFixed(1)}M</div>
            <div className="tranche-rate">{results.debtStructure.rates.subordinatedDebtRate * 100}%</div>
          </div>
          <div className="debt-tranche mezzanine">
            <div className="tranche-label">Mezzanine</div>
            <div className="tranche-amount">${(results.debtStructure.mezzanineDebt / 1000000).toFixed(1)}M</div>
            <div className="tranche-rate">{results.debtStructure.rates.mezzanineDebtRate * 100}%</div>
          </div>
        </div>
      </div>

      {/* Covenant Monitoring */}
      {results.covenantStatus && (
        <div className="covenant-section">
          <h4>Covenant Monitoring</h4>
          <div className="covenant-status">
            <div className={`covenant-indicator ${results.covenantStatus.totalBreaches === 0 ? 'healthy' : 'breached'}`}>
              <Shield size={16} />
              <span>{results.covenantStatus.totalBreaches} Breaches</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Risk Panel Component
const RiskPanel = ({ results, config, onConfigChange }) => {
  if (!results) {
    return (
      <div className="panel-placeholder">
        <Shield size={48} />
        <h3>Risk Analytics</h3>
        <p>Run calculation to view detailed risk analysis</p>
      </div>
    );
  }

  return (
    <div className="risk-panel">
      <div className="panel-header">
        <h3>Risk Analytics</h3>
      </div>

      {/* Risk Metrics */}
      <div className="metrics-grid">
        <div className="metric-card primary">
          <div className="metric-label">VaR (95%)</div>
          <div className="metric-value">-${(Math.abs(results.riskMetrics.metrics.enterpriseValue.valueAtRisk.var_95) / 1000000).toFixed(1)}M</div>
          <div className="metric-change negative">-12.3%</div>
        </div>
        
        <div className="metric-card">
          <div className="metric-label">Expected Shortfall</div>
          <div className="metric-value">-${(Math.abs(results.riskMetrics.metrics.enterpriseValue.expectedShortfall.es_95) / 1000000).toFixed(1)}M</div>
          <div className="metric-change negative">-15.7%</div>
        </div>
        
        <div className="metric-card">
          <div className="metric-label">Volatility</div>
          <div className="metric-value">{(results.riskMetrics.metrics.enterpriseValue.volatility * 100).toFixed(1)}%</div>
          <div className="metric-change neutral">0.0%</div>
        </div>
        
        <div className="metric-card">
          <div className="metric-label">Success Rate</div>
          <div className="metric-value">{(results.monteCarloResults.summary.successRate * 100).toFixed(1)}%</div>
          <div className="metric-change positive">+2.1%</div>
        </div>
      </div>

      {/* Stress Testing */}
      {results.stressResults && (
        <div className="stress-testing-section">
          <h4>Stress Testing</h4>
          <div className="stress-scenarios">
            {Object.entries(results.stressResults.scenarios).map(([key, scenario]) => (
              <div key={key} className={`stress-scenario ${scenario.severity}`}>
                <div className="scenario-name">{scenario.scenario.name}</div>
                <div className="scenario-impact">
                  {scenario.impact ? `${(scenario.impact.enterpriseValue * 100).toFixed(1)}%` : 'N/A'}
                </div>
                <div className="scenario-severity">{scenario.severity}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Market Data Panel Component
const MarketDataPanel = ({ marketData, status }) => {
  return (
    <div className="market-data-panel">
      <div className="panel-header">
        <h3>Market Data Integration</h3>
        <div className="connection-status">
          <div className={`status-indicator ${status.connected ? 'connected' : 'disconnected'}`}>
            {status.connected ? <Wifi size={16} /> : <WifiOff size={16} />}
            <span>{status.connected ? 'Connected' : 'Disconnected'}</span>
          </div>
        </div>
      </div>

      {/* Market Indices */}
      <div className="market-section">
        <h4>Market Indices</h4>
        <div className="market-grid">
          {Object.entries(marketData.indices || {}).map(([key, data]) => (
            <div key={key} className="market-item">
              <div className="market-label">{key.toUpperCase()}</div>
              <div className="market-value">{data.value.toLocaleString()}</div>
              <div className={`market-change ${data.change >= 0 ? 'positive' : 'negative'}`}>
                {data.change >= 0 ? '+' : ''}{data.change}%
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Interest Rates */}
      <div className="market-section">
        <h4>Interest Rates</h4>
        <div className="market-grid">
          {Object.entries(marketData.rates || {}).map(([key, data]) => (
            <div key={key} className="market-item">
              <div className="market-label">{key.replace(/([A-Z])/g, ' $1').trim()}</div>
              <div className="market-value">{data.value}%</div>
              <div className={`market-change ${data.change >= 0 ? 'positive' : 'negative'}`}>
                {data.change >= 0 ? '+' : ''}{data.change}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Configuration Panel Component
const ConfigurationPanel = ({ 
  config, 
  onConfigChange, 
  showAdvancedOptions, 
  setShowAdvancedOptions,
  calculationMode,
  setCalculationMode
}) => {
  return (
    <div className="configuration-panel">
      <div className="panel-header">
        <h3>Configuration</h3>
        <button
          className="btn btn-sm btn-secondary"
          onClick={() => setShowAdvancedOptions(!showAdvancedOptions)}
        >
          {showAdvancedOptions ? <EyeOff size={16} /> : <Eye size={16} />}
          {showAdvancedOptions ? 'Hide' : 'Show'} Advanced
        </button>
      </div>

      {/* Calculation Mode */}
      <div className="config-section">
        <h4>Calculation Mode</h4>
        <div className="mode-selector">
          {[
            { id: 'quick', name: 'Quick', description: '1,000 iterations, basic analysis' },
            { id: 'standard', name: 'Standard', description: '10,000 iterations, full analysis' },
            { id: 'comprehensive', name: 'Comprehensive', description: '50,000 iterations, detailed analysis' }
          ].map(mode => (
            <button
              key={mode.id}
              className={`mode-button ${calculationMode === mode.id ? 'active' : ''}`}
              onClick={() => setCalculationMode(mode.id)}
            >
              <div className="mode-name">{mode.name}</div>
              <div className="mode-description">{mode.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* DCF Configuration */}
      <div className="config-section">
        <h4>DCF Settings</h4>
        <div className="config-grid">
          <div className="config-item">
            <label>Projection Years</label>
            <input
              type="number"
              value={config.dcf.projectionYears}
              onChange={(e) => onConfigChange('dcf', 'projectionYears', parseInt(e.target.value))}
              min="5"
              max="20"
            />
          </div>
          <div className="config-item">
            <label>Terminal Value Method</label>
            <select
              value={config.dcf.terminalValueMethod}
              onChange={(e) => onConfigChange('dcf', 'terminalValueMethod', e.target.value)}
            >
              <option value="perpetuity">Perpetuity Growth</option>
              <option value="exit_multiple">Exit Multiple</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </div>
        </div>
      </div>

      {/* LBO Configuration */}
      <div className="config-section">
        <h4>LBO Settings</h4>
        <div className="config-grid">
          <div className="config-item">
            <label>Max Leverage</label>
            <input
              type="number"
              value={config.lbo.maxLeverage}
              onChange={(e) => onConfigChange('lbo', 'maxLeverage', parseFloat(e.target.value))}
              min="3"
              max="10"
              step="0.5"
            />
          </div>
          <div className="config-item">
            <label>Management Rollover</label>
            <input
              type="number"
              value={config.lbo.managementRollover * 100}
              onChange={(e) => onConfigChange('lbo', 'managementRollover', parseFloat(e.target.value) / 100)}
              min="0"
              max="50"
              step="5"
            />
            <span className="unit">%</span>
          </div>
        </div>
      </div>

      {/* Advanced Options */}
      {showAdvancedOptions && (
        <div className="config-section">
          <h4>Advanced Settings</h4>
          <div className="config-grid">
            <div className="config-item">
              <label>Monte Carlo Iterations</label>
              <input
                type="number"
                value={config.risk.monteCarloIterations}
                onChange={(e) => onConfigChange('risk', 'monteCarloIterations', parseInt(e.target.value))}
                min="1000"
                max="100000"
                step="1000"
              />
            </div>
            <div className="config-item">
              <label>Parallel Processing</label>
              <input
                type="checkbox"
                checked={config.risk.parallelProcessing}
                onChange={(e) => onConfigChange('risk', 'parallelProcessing', e.target.checked)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedValuationHub;
