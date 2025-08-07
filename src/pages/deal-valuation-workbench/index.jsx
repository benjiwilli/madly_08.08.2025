import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Breadcrumb, QuickActionToolbar } from '../../components/ui';
// Phase D: centralize icon imports when needed; DVW predominantly uses SVG or UI-provided icons.
// If adding lucide icons here in future, import from "../../components/ui/icons".
import DealNavigationSidebar from './components/DealNavigationSidebar';
import ValuationWorkspace from './components/ValuationWorkspace';
import SensitivityPanel from './components/SensitivityPanel';
import QuickStatsBar from './components/QuickStatsBar';
import InstitutionalCommandCenter from './components/InstitutionalCommandCenter';
import EnhancedAnalyticsPanel from './components/EnhancedAnalyticsPanel';
import { toEnginePercent } from '../../utils/valuation/units';
import { MarketDataProvider } from '../../contexts/MarketDataContext';
import { getValuationData, getPnlData, getKeyMetrics, getSensitivityAnalysis } from '../../utils/demoData/financialData';
import { computeDCF, computeTerminalValue, computeMultiStageDCF } from '../../finance/valuation-core/dcfEngine';
import { runCorrelatedMonteCarloSimulation } from '../../finance/risk-analytics/monteCarloEngine';
import { analyzeDCFRisk } from '../../finance/risk-analytics/valuationRiskAnalytics';
import { calculateDynamicWorkingCapital } from '../../finance/working-capital/dynamicWorkingCapitalModel';
import { validateFinancialModel } from '../../finance/validation/statisticalValidationFramework';
import PageScaffold from '../../components/layout/PageScaffold';
import PageToolbar from '../../components/layout/PageToolbar';
// Phase C: import canonical dashboard tokens
import '../dashboard/dashboard.tokens.css';
// Phase C: icon-only button a11y primitive
import IconButton from '../../components/ui/IconButton';
/* Phase D: centralize icon imports if used directly in this file (DVW mostly uses SVGs and UI components, so minimal here) */

// Defensive shims to keep the page rendering in demo/offline mode
const safeNumber = (v, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

// Enhanced Deal Valuation Workbench with advanced modeling capabilities
const DealValuationWorkbench = () => {
  const [selectedDeal, setSelectedDeal] = useState('cpp-target-clinic');
  const [selectedScenario, setSelectedScenario] = useState('optimistic');
  const [overrides, setOverrides] = useState({});
  const [activeTab, setActiveTab] = useState('summary');
  
  // Enhanced state management for advanced modeling
  const [modelVersion, setModelVersion] = useState('v1.0');
  const [calculationMode, setCalculationMode] = useState('real-time'); // 'real-time' | 'batch'
  const [autoSave, setAutoSave] = useState(true);
  const [lastSaved, setLastSaved] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [calculationProgress, setCalculationProgress] = useState(0);
  const [modelHistory, setModelHistory] = useState([]);
  const [comparisonMode, setComparisonMode] = useState(false);
  const [selectedScenarios, setSelectedScenarios] = useState(['base', 'optimistic']);
  const [customScenarios, setCustomScenarios] = useState([]);
  const [sensitivityRanges, setSensitivityRanges] = useState({
    revenueGrowth: { min: -10, max: 30, step: 2 },
    ebitdaMargin: { min: 10, max: 25, step: 1 },
    wacc: { min: 8, max: 16, step: 0.5 },
    exitMultiple: { min: 6, max: 12, step: 0.5 }
  });
  const [monteCarloEnabled, setMonteCarloEnabled] = useState(false);
  const [monteCarloIterations, setMonteCarloIterations] = useState(1000);
  const [realTimeUpdates, setRealTimeUpdates] = useState(true);
  const [validationErrors, setValidationErrors] = useState({});
  const [modelAssumptions, setModelAssumptions] = useState({});
  const [valuationResults, setValuationResults] = useState({});
  const [riskAnalysis, setRiskAnalysis] = useState(null);
  const [validationResults, setValidationResults] = useState(null);
  const [workingCapitalAnalysis, setWorkingCapitalAnalysis] = useState(null);

  // Initialize with CPP financial data
  // Guard demo data providers with fallbacks to avoid runtime crashes
  const valuationData = (() => {
    try { return getValuationData() || {}; } catch { return {}; }
  })();
  const pnlData = (() => {
    try { return getPnlData() || { revenue: { total: 0 } }; } catch { return { revenue: { total: 0 } }; }
  })();
  const keyMetrics = (() => {
    try { return getKeyMetrics() || {}; } catch { return {}; }
  })();
  const sensitivityData = (() => {
    try { return getSensitivityAnalysis() || []; } catch { return []; }
  })();
  
  // Move calculators above modelData to avoid TDZ when referenced inside useMemo
  // Helper function to calculate IRR
  const calculateIRR = useCallback((cashFlows, initialInvestment) => {
    // Guard against invalid inputs
    const flows = Array.isArray(cashFlows) ? cashFlows.filter(n => Number.isFinite(n)) : [];
    const n = flows.length || 1;
    const invested = safeNumber(initialInvestment, 0);
    if (invested === 0) return 0;

    // Simplified IRR approximation using aggregate return
    const totalCashFlow = flows.reduce((sum, cf) => sum + cf, 0);
    const totalReturn = (totalCashFlow - invested) / Math.abs(invested);
    const irr = Math.pow(1 + totalReturn, 1 / n) - 1;
    return Number.isFinite(irr) ? irr : 0;
  }, []);

  // Enhanced DCF calculation using institutional-grade engine
  const calculateDCF = useCallback((params) => {
    const {
      revenue,
      revenueGrowth,
      ebitdaMargin,
      terminalGrowth,
      wacc,
      exitMultiple,
      taxRate = 25,
      capexRatio = 0.05,
      workingCapitalRatio = 0.15
    } = params;

    try {
      const projectionYears = 5;
      const projections = [];
      let currentRevenue = revenue;

      // Build detailed projections with enhanced working capital modeling
      let previousWorkingCapital = 0;
      const ebit = [];
      const dna = [];
      const capex = [];
      const deltaNWC = [];

      for (let year = 1; year <= projectionYears; year++) {
        const yearRevenue = currentRevenue * Math.pow(1 + revenueGrowth / 100, year);
        const yearEBITDA = yearRevenue * (ebitdaMargin / 100);
        const yearDepreciation = yearRevenue * 0.02; // 2% of revenue
        const yearEBIT = yearEBITDA - yearDepreciation;
        const yearCapex = yearRevenue * capexRatio;
        
        // Enhanced working capital calculation
        const yearWorkingCapital = yearRevenue * workingCapitalRatio;
        const yearWorkingCapitalChange = yearWorkingCapital - previousWorkingCapital;
        
        ebit.push(yearEBIT);
        dna.push(yearDepreciation);
        capex.push(yearCapex);
        deltaNWC.push(yearWorkingCapitalChange);
        
        const yearTaxes = yearEBIT * (taxRate / 100);
        const yearNOPAT = yearEBIT * (1 - taxRate / 100);
        const yearFreeCashFlow = yearNOPAT + yearDepreciation - yearCapex - yearWorkingCapitalChange;

        projections.push({
          year,
          revenue: yearRevenue,
          ebitda: yearEBITDA,
          ebit: yearEBIT,
          nopat: yearNOPAT,
          freeCashFlow: yearFreeCashFlow,
          workingCapital: yearWorkingCapital,
          workingCapitalChange: yearWorkingCapitalChange
        });

        currentRevenue = yearRevenue;
        previousWorkingCapital = yearWorkingCapital;
      }

      // Use enhanced terminal value methodology
      const cashFlows = projections.map(p => p.freeCashFlow);

      // Defensive bounds
      const discountRate = Math.max(0.0001, (safeNumber(wacc, 12)) / 100);
      const requestedGrowth = Math.max(0, (safeNumber(terminalGrowth, 3)) / 100);
      const lastEBITDA = Math.max(0, projections[projections.length - 1]?.ebitda || 0);
      const safeExitMultiple = Math.min(25, Math.max(1, safeNumber(exitMultiple, 8.5)));

      // If growth is too close to or above discount, or EBITDA is non-positive, prefer exit multiple method
      const EPS = 5e-4; // slightly larger epsilon for stability in dev/demo runs
      const preferExitMultiple = (requestedGrowth >= discountRate - EPS) || (lastEBITDA <= 0);

      const growthRate = preferExitMultiple
        ? Math.max(0, Math.min(discountRate - EPS, requestedGrowth))
        : Math.min(discountRate - EPS, requestedGrowth);

      // Compute terminal value with guarded method switching
      const terminalValueResult = computeTerminalValue({
        method: preferExitMultiple ? "exit_multiple" : "gordon_growth",
        cashFlows,
        discountRate,
        growthRate,
        ebitda: lastEBITDA,
        exitMultiple: safeExitMultiple
      });

      // Use institutional-grade DCF engine
      const stableTV = Number.isFinite(terminalValueResult.terminalValue)
        ? Math.max(0, terminalValueResult.terminalValue)
        : Math.max(0, lastEBITDA * safeExitMultiple);

      const dcfResult = computeDCF({
        cashFlows,
        discountRate,
        terminal: {
          tv: stableTV,
          method: preferExitMultiple ? "exit_multiple" : "gordon_growth",
          growthRate: Math.max(0, Math.min((requestedGrowth), discountRate - EPS))
        },
        midYear: false
      });

      const equityValue = dcfResult.enterpriseValue - (safeNumber(overrides.netDebt, 0));

      return {
        enterpriseValue: dcfResult.enterpriseValue,
        equityValue: Math.max(0, equityValue),
        projections,
        terminalValue: stableTV,
        terminalValuePercent: terminalValueResult.qualityMetrics?.terminalValueAsPercentOfEV ?? 0,
        pvCashFlows: dcfResult.sumPVCashFlows,
        pvTerminalValue: dcfResult.pvTerminal,
        irr: calculateIRR(projections.map(p => p.freeCashFlow), dcfResult.enterpriseValue),
        dcfComponents: dcfResult,
        terminalValueAnalysis: terminalValueResult,
        validationNeeded: true
      };
    } catch (error) {
      console.error('Enhanced DCF calculation failed:', error);
      // Fallback to basic calculation
      return {
        enterpriseValue: revenue * 8,
        equityValue: revenue * 6,
        projections: [],
        error: error.message
      };
    }
  }, [overrides]);

  // Enhanced LBO calculation
  const calculateLBO = useCallback((params) => {
    const {
      purchasePrice,
      equityContribution,
      debtFinancing,
      debtCost,
      exitYear,
      exitMultiple,
      revenueGrowth,
      ebitdaMargin
    } = params;

    const equityInvestment = safeNumber(purchasePrice, 0) * (safeNumber(equityContribution, 40) / 100);
    const debtAmount = safeNumber(purchasePrice, 0) * (safeNumber(debtFinancing, 60) / 100);
    
    // Project exit scenario
    let exitRevenue = safeNumber(pnlData?.revenue?.total, 0);
    for (let year = 1; year <= safeNumber(exitYear, 5); year++) {
      exitRevenue *= (1 + safeNumber(revenueGrowth, 0) / 100);
    }
    
    const exitEBITDA = exitRevenue * (safeNumber(ebitdaMargin, 0) / 100);
    const exitValue = exitEBITDA * safeNumber(exitMultiple, 8.5);
    const debtOutstanding = debtAmount; // Simplified - assume no debt paydown
    const equityValue = exitValue - debtOutstanding;
    
    const moic = equityInvestment > 0 ? (equityValue / equityInvestment) : 0;
    const irr = moic > 0 ? Math.pow(moic, 1 / safeNumber(exitYear, 5)) - 1 : 0;

    return {
      equityInvestment,
      debtAmount,
      exitValue,
      equityValue,
      moic,
      irr: irr * 100,
      exitYear
    };
  }, [pnlData]);

  // Enhanced comparable analysis
  const calculateComparables = useCallback((params) => {
    const { ebitda, revenue, industryMultiple, revenueMultiple, peerCompanies } = params;
    
    const ebitdaValue = safeNumber(ebitda, 0) * safeNumber(industryMultiple, 8.5);
    const revenueValue = safeNumber(revenue, 0) * safeNumber(revenueMultiple, 2.0);
    
    // Calculate peer analysis if available
    let peerAnalysis = null;
    if (peerCompanies.length > 0) {
      const peerMultiples = peerCompanies.map(peer => ({
        name: peer.name,
        ebitdaMultiple: peer.ebitdaMultiple,
        revenueMultiple: peer.revenueMultiple,
        impliedValue: ebitda * peer.ebitdaMultiple
      }));
      
      const avgEbitdaMultiple = peerCompanies.reduce((sum, peer) => sum + peer.ebitdaMultiple, 0) / peerCompanies.length;
      const avgRevenueMultiple = peerCompanies.reduce((sum, peer) => sum + peer.revenueMultiple, 0) / peerCompanies.length;
      
      peerAnalysis = {
        peers: peerMultiples,
        averageEbitdaMultiple: avgEbitdaMultiple,
        averageRevenueMultiple: avgRevenueMultiple,
        impliedValue: ebitda * avgEbitdaMultiple
      };
    }

    return {
      ebitdaValue,
      revenueValue,
      averageValue: (ebitdaValue + revenueValue) / 2,
      peerAnalysis
    };
  }, []);

  // Enhanced sensitivity analysis
  const calculateSensitivityAnalysis = useCallback((params) => {
    const { baseValue, ranges, assumptions } = params;
    const sensitivity = {};

    // Revenue growth sensitivity
    sensitivity.revenueGrowth = [];
    for (let growth = ranges.revenueGrowth.min; growth <= ranges.revenueGrowth.max; growth += ranges.revenueGrowth.step) {
      const adjustedValue = baseValue * (1 + (growth - assumptions.revenueGrowth) / 100);
      sensitivity.revenueGrowth.push({ growth, value: adjustedValue });
    }

    // EBITDA margin sensitivity
    sensitivity.ebitdaMargin = [];
    for (let margin = ranges.ebitdaMargin.min; margin <= ranges.ebitdaMargin.max; margin += ranges.ebitdaMargin.step) {
      const marginImpact = (margin - assumptions.ebitdaMargin) / 100;
      const adjustedValue = baseValue * (1 + marginImpact);
      sensitivity.ebitdaMargin.push({ margin, value: adjustedValue });
    }

    // WACC sensitivity
    sensitivity.wacc = [];
    for (let wacc = ranges.wacc.min; wacc <= ranges.wacc.max; wacc += ranges.wacc.step) {
      const waccImpact = (assumptions.wacc - wacc) / 100;
      const adjustedValue = baseValue * (1 + waccImpact);
      sensitivity.wacc.push({ wacc, value: adjustedValue });
    }

    // Exit multiple sensitivity
    sensitivity.exitMultiple = [];
    for (let multiple = ranges.exitMultiple.min; multiple <= ranges.exitMultiple.max; multiple += ranges.exitMultiple.step) {
      const multipleImpact = (multiple - assumptions.exitMultiple) / assumptions.exitMultiple;
      const adjustedValue = baseValue * (1 + multipleImpact);
      sensitivity.exitMultiple.push({ multiple, value: adjustedValue });
    }

    return sensitivity;
  }, []);

  // Defer analytics trigger to effect to avoid state updates during render
  const [deferredAnalytics, setDeferredAnalytics] = useState(null);

  // Enhanced scenario-aware model data with real-time calculations
  const modelData = useMemo(() => {
    if (isCalculating) return null; // Don't recalculate while calculating
    
    // Get scenario-specific data
    const getScenarioData = (scenarioId) => {
      switch (scenarioId) {
        case 'base':
          return sensitivityData.find(s => s.rate === 0.10);
        case 'conservative':
          return sensitivityData.find(s => s.rate === 0.12);
        case 'optimistic':
          return sensitivityData.find(s => s.rate === 0.08);
        case 'synergy':
          return {
            rate: 0.10,
            impliedGrossDebt: 1948.12,
            equityValue: 3200.000,
            cash: 2240.000,
            rollover: 960.000,
            synergyAdjustments: {
              ebitdaMargin: 22.0,
              revenueGrowth: 20,
              costSavings: 150
            }
          };
        default:
          // Check custom scenarios
          const customScenario = customScenarios.find(s => s.id === scenarioId);
          if (customScenario) {
            return {
              rate: customScenario.wacc / 100,
              impliedGrossDebt: customScenario.grossDebt,
              equityValue: customScenario.equityValue,
              cash: customScenario.cash,
              rollover: customScenario.rollover,
              customAdjustments: customScenario.adjustments
            };
          }
          return sensitivityData.find(s => s.rate === 0.10);
      }
    };

    const currentScenarioData = getScenarioData(selectedScenario);
    const baseEBITDA = safeNumber(valuationData.adjustedEBITDA, 0);
    const baseRevenue = safeNumber(pnlData?.revenue?.total, 0);
    
    // Apply scenario-specific adjustments
    let adjustedEBITDA = baseEBITDA;
    let adjustedRevenue = baseRevenue;
    let scenarioWACC = 12;
    let scenarioGrowth = 15;
    
    if (selectedScenario === 'synergy' && currentScenarioData.synergyAdjustments) {
      adjustedEBITDA = baseEBITDA + currentScenarioData.synergyAdjustments.costSavings;
      adjustedRevenue = baseRevenue * (1 + currentScenarioData.synergyAdjustments.revenueGrowth / 100);
      scenarioWACC = 11;
      scenarioGrowth = currentScenarioData.synergyAdjustments.revenueGrowth;
    } else if (selectedScenario === 'optimistic') {
      adjustedEBITDA = baseEBITDA * 1.1;
      scenarioWACC = 10;
      scenarioGrowth = 18;
    } else if (selectedScenario === 'conservative') {
      adjustedEBITDA = baseEBITDA * 0.95;
      scenarioWACC = 14;
      scenarioGrowth = 12;
    } else if (currentScenarioData.customAdjustments) {
      // Apply custom scenario adjustments
      adjustedEBITDA = baseEBITDA * (1 + (currentScenarioData.customAdjustments.ebitdaAdjustment || 0) / 100);
      adjustedRevenue = baseRevenue * (1 + (currentScenarioData.customAdjustments.revenueAdjustment || 0) / 100);
      scenarioWACC = currentScenarioData.customAdjustments.wacc || 12;
      scenarioGrowth = currentScenarioData.customAdjustments.growth || 15;
    }

    // Apply user overrides from the Analysis Panel
    const revenueGrowth = overrides.revenueGrowth ?? scenarioGrowth;
    const ebitdaMargin = overrides.ebitdaMargin ?? ((adjustedEBITDA / adjustedRevenue) * 100);
    const terminalGrowth = overrides.terminalGrowth ?? 3;
    const wacc = overrides.wacc ?? scenarioWACC;
    const exitMultiple = overrides.exitMultiple ?? 8.5;
    
    // Enhanced DCF calculation with more sophisticated modeling
    const dcfCalculation = calculateDCF({
      revenue: adjustedRevenue,
      revenueGrowth,
      ebitdaMargin,
      terminalGrowth,
      wacc,
      exitMultiple,
      taxRate: overrides.taxRate ?? 25,
      capexRatio: overrides.capexRatio ?? 0.05,
      workingCapitalRatio: overrides.workingCapitalRatio ?? 0.15
    });

    // Enhanced LBO calculation
    const lboCalculation = calculateLBO({
      purchasePrice: overrides.purchasePrice ?? dcfCalculation.enterpriseValue,
      equityContribution: overrides.equityContribution ?? 40,
      debtFinancing: overrides.debtFinancing ?? 60,
      debtCost: overrides.debtCost ?? 8,
      exitYear: overrides.exitYear ?? 5,
      exitMultiple: overrides.exitMultiple ?? 8.5,
      revenueGrowth,
      ebitdaMargin
    });

    // Enhanced comparable analysis
    const comparableAnalysis = calculateComparables({
      ebitda: adjustedEBITDA,
      revenue: adjustedRevenue,
      industryMultiple: overrides.industryMultiple ?? 8.5,
      revenueMultiple: overrides.revenueMultiple ?? 2.0,
      peerCompanies: overrides.peerCompanies ?? []
    });

    // Enhanced analytics integration
    const modelResults = {
      scenario: selectedScenario,
      baseData: {
        revenue: adjustedRevenue,
        ebitda: adjustedEBITDA,
        ebitdaMargin: (adjustedEBITDA / adjustedRevenue) * 100
      },
      assumptions: {
        revenueGrowth,
        ebitdaMargin,
        terminalGrowth,
        wacc,
        exitMultiple,
        taxRate: overrides.taxRate ?? 25
      },
      calculations: {
        dcf: dcfCalculation,
        lbo: lboCalculation,
        comparables: comparableAnalysis
      },
      sensitivity: calculateSensitivityAnalysis({
        baseValue: dcfCalculation.enterpriseValue,
        ranges: sensitivityRanges,
        assumptions: {
          revenueGrowth,
          ebitdaMargin,
          wacc,
          exitMultiple
        }
      }),
      timestamp: new Date().toISOString()
    };

    // Run enhanced analytics if DCF calculation succeeded
    if (dcfCalculation.validationNeeded && !dcfCalculation.error) {
      // Defer side-effects to effects to avoid setState during render
      setDeferredAnalytics({
        key: Date.now(),
        adjustedRevenue,
        revenueGrowth,
        ebitdaMargin,
        wacc,
        terminalGrowth,
        exitMultiple,
        netDebt: overrides.netDebt || 0,
        dcfCalculation
      });
    }

    return modelResults;
  }, [
    selectedScenario, 
    overrides, 
    customScenarios, 
    sensitivityRanges, 
    isCalculating,
    valuationData,
    pnlData,
    sensitivityData
  ]);

  // (moved calculateDCF above modelData to avoid TDZ)

  // (moved calculateLBO above modelData to avoid TDZ)

  // (moved calculateComparables above modelData to avoid TDZ)

  // (moved calculateSensitivityAnalysis above modelData to avoid TDZ)

  useEffect(() => {
    if (!deferredAnalytics) return;

    const {
      adjustedRevenue,
      revenueGrowth,
      ebitdaMargin,
      wacc,
      terminalGrowth,
      exitMultiple,
      netDebt,
      dcfCalculation
    } = deferredAnalytics;

    // Trigger risk analysis (async)
    if (!riskAnalysis || Date.now() - (riskAnalysis.timestamp || 0) > 300000) {
      (async () => {
        try {
          const riskResult = await analyzeDCFRisk({
            baseParams: {
              revenue: adjustedRevenue,
              revenueGrowth: revenueGrowth / 100,
              ebitdaMargin: ebitdaMargin / 100,
              wacc: wacc / 100,
              terminalGrowth: terminalGrowth / 100,
              exitMultiple,
              netDebt
            },
            iterations: monteCarloEnabled ? monteCarloIterations : 1000,
            correlationAssumptions: {
              revenueGrowthStdDev: 0.05,
              ebitdaMarginStdDev: 0.03,
              waccStdDev: 0.02
            }
          });
          setRiskAnalysis({ ...riskResult, timestamp: Date.now() });
        } catch (error) {
          console.warn('Risk analysis failed:', error.message);
        }
      })();
    }

    // Trigger model validation (async)
    if (!validationResults || Date.now() - (validationResults.timestamp || 0) > 600000) {
      (async () => {
        try {
          const validation = await validateFinancialModel({
            modelType: 'dcf',
            modelParams: {
              revenueGrowth,
              ebitdaMargin,
              wacc,
              terminalGrowth,
              exitMultiple
            },
            modelResults: dcfCalculation,
            validationTests: ['statistical', 'stability', 'sensitivity']
          });
          setValidationResults({ ...validation, timestamp: Date.now() });
        } catch (error) {
          console.warn('Model validation failed:', error.message);
        }
      })();
    }

    // Trigger working capital analysis (async)
    if (!workingCapitalAnalysis) {
      try {
        const wcAnalysis = calculateDynamicWorkingCapital({
          baseParams: {
            baseRevenue: adjustedRevenue,
            growthRate: revenueGrowth / 100,
            workingCapitalIntensity: 0.12,
            baseDSO: 45,
            baseDIO: 60,
            baseDPO: 30
          },
          projectionYears: 5
        });
        setWorkingCapitalAnalysis(wcAnalysis);
      } catch (error) {
        console.warn('Working capital analysis failed:', error.message);
      }
    }

    // Clear the trigger
    setDeferredAnalytics(null);
  }, [
    deferredAnalytics,
    riskAnalysis,
    validationResults,
    workingCapitalAnalysis,
    monteCarloEnabled,
    monteCarloIterations
  ]);

  // Enhanced input validation
  const validateModelInput = useCallback((key, value) => {
    const errors = {};
    
    switch (key) {
      case 'revenueGrowth':
        if (value < -50 || value > 100) {
          errors[key] = 'Revenue growth must be between -50% and 100%';
        }
        break;
      case 'ebitdaMargin':
        if (value < 0 || value > 50) {
          errors[key] = 'EBITDA margin must be between 0% and 50%';
        }
        break;
      case 'wacc':
        if (value < 5 || value > 25) {
          errors[key] = 'WACC must be between 5% and 25%';
        }
        break;
      case 'exitMultiple':
        if (value < 1 || value > 20) {
          errors[key] = 'Exit multiple must be between 1x and 20x';
        }
        break;
      default:
        break;
    }
    
    return errors;
  }, []);

  // Enhanced model state saving
  const saveModelState = useCallback(() => {
    const modelState = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      scenario: selectedScenario,
      overrides,
      modelData,
      version: modelVersion
    };
    // Persist to in-memory history and mirror to localStorage for session durability
    setModelHistory(prev => {
      const next = [modelState, ...prev.slice(0, 19)]; // keep last 20
      try {
        window.localStorage.setItem('dvw:modelHistory', JSON.stringify(next));
      } catch {}
      return next;
    });
    setLastSaved(new Date());
  }, [selectedScenario, overrides, modelData, modelVersion]);

  // Enhanced Monte Carlo simulation
  const runMonteCarloSimulation = useCallback(async () => {
    if (!monteCarloEnabled) return;
    
    setIsCalculating(true);
    setCalculationProgress(0);
    
    const results = [];
    const batchSize = 100;
    const totalBatches = Math.ceil(monteCarloIterations / batchSize);
    
    for (let batch = 0; batch < totalBatches; batch++) {
      for (let i = 0; i < batchSize && (batch * batchSize + i) < monteCarloIterations; i++) {
        // Generate random parameters within ranges
        const randomRevenueGrowth = sensitivityRanges.revenueGrowth.min + 
          Math.random() * (sensitivityRanges.revenueGrowth.max - sensitivityRanges.revenueGrowth.min);
        const randomEbitdaMargin = sensitivityRanges.ebitdaMargin.min + 
          Math.random() * (sensitivityRanges.ebitdaMargin.max - sensitivityRanges.ebitdaMargin.min);
        const randomWacc = sensitivityRanges.wacc.min + 
          Math.random() * (sensitivityRanges.wacc.max - sensitivityRanges.wacc.min);
        const randomExitMultiple = sensitivityRanges.exitMultiple.min + 
          Math.random() * (sensitivityRanges.exitMultiple.max - sensitivityRanges.exitMultiple.min);
        
        // Calculate valuation with random parameters
        const randomValuation = calculateDCF({
          revenue: pnlData.revenue.total,
          revenueGrowth: randomRevenueGrowth,
          ebitdaMargin: randomEbitdaMargin,
          terminalGrowth: 3,
          wacc: randomWacc,
          exitMultiple: randomExitMultiple,
          taxRate: 25,
          capexRatio: 0.05,
          workingCapitalRatio: 0.15
        });
        
        results.push(randomValuation.enterpriseValue);
      }
      
      // Update progress
      setCalculationProgress(((batch + 1) / totalBatches) * 100);
      
      // Yield to main thread
      await new Promise(resolve => setTimeout(resolve, 0));
    }
    
    // Calculate statistics
    const sortedResults = results.sort((a, b) => a - b);
    const mean = results.reduce((sum, val) => sum + val, 0) / results.length;
    const median = sortedResults[Math.floor(results.length / 2)];
    const percentile95 = sortedResults[Math.floor(results.length * 0.95)];
    const percentile5 = sortedResults[Math.floor(results.length * 0.05)];
    
    setValuationResults({
      monteCarlo: {
        mean,
        median,
        percentile5,
        percentile95,
        distribution: results
      }
    });
    
    setIsCalculating(false);
  }, [monteCarloEnabled, monteCarloIterations, sensitivityRanges, calculateDCF, pnlData]);

  // Load persisted run history on mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem('dvw:modelHistory');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setModelHistory(parsed);
        }
      }
    } catch {}
  }, []);

  // Run Monte Carlo when enabled
  useEffect(() => {
    if (monteCarloEnabled && modelData) {
      runMonteCarloSimulation();
    }
  }, [monteCarloEnabled, modelData, runMonteCarloSimulation]);

  // Enhanced deal selection
  const handleDealSelect = useCallback((dealId) => {
    setSelectedDeal(dealId);
    // Reset calculations when deal changes
    setIsCalculating(true);
    setTimeout(() => setIsCalculating(false), 500);
  }, []);

  // Enhanced scenario selection
  const handleScenarioSelect = useCallback((scenarioId) => {
    setSelectedScenario(scenarioId);
    if (realTimeUpdates) {
      setIsCalculating(true);
      setCalculationProgress(0);
      
      // Simulate calculation progress
      const interval = setInterval(() => {
        setCalculationProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsCalculating(false);
            return 100;
          }
          return prev + 10;
        });
      }, 100);
    }
  }, [realTimeUpdates]);

  // Enhanced model change handling
  const handleModelChange = useCallback((key, value) => {
    setOverrides(prev => ({ ...prev, [key]: value }));
    
    // Validate input
    const errors = validateModelInput(key, value);
    setValidationErrors(prev => ({
      ...prev,
      [key]: errors[key]
    }));
    
    // Auto-save if enabled
    if (autoSave) {
      setTimeout(() => {
        saveModelState();
      }, 1000);
    }
  }, [autoSave, validateModelInput, saveModelState]);

  const breadcrumbItems = [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Deal Valuation', href: '/deal-valuation-workbench' },
    { label: selectedDeal, href: '#' }
  ];

  // Enhanced base parameters for calculations
  const coarseBaseParams = useMemo(() => ({
    revenue: modelData?.baseData?.revenue || 0,
    ebitda: modelData?.baseData?.ebitda || 0,
    ebitdaMargin: modelData?.baseData?.ebitdaMargin || 0,
    revenueGrowth: modelData?.assumptions?.revenueGrowth || 0,
    wacc: modelData?.assumptions?.wacc || 12,
    exitMultiple: modelData?.assumptions?.exitMultiple || 8.5,
    terminalGrowth: modelData?.assumptions?.terminalGrowth || 3
  }), [modelData]);

  // Enhanced run function for calculations (coarse model)
  const coarseRun = useMemo(() => {
    if (!modelData) return null;
    return (p) => {
      const EV = safeNumber(p.ebitda, 0) * safeNumber(p.exitMultiple, 8.5);
      const equityValue = EV - safeNumber(p.netDebt, 0);
      const growth = safeNumber(p.revenueGrowth, 0);
      const lev = safeNumber(p.leverage, 0);
      const w = safeNumber(p.wacc, 0);
      const MOIC = Math.max(0, 1 + (growth * 4) - (w * 1.2) + (lev * 0.02));
      const IRR = Math.max(0, 0.10 + (growth * 0.6) - (w * 0.3) + (lev * 0.005));
      return { equityValue, EV, IRR, MOIC };
    };
  }, [modelData]);

  // Build baseParams in engine-native units expected by SensitivityPanel
  const baseParams = useMemo(() => {
    return {
      exitMultiple: Number(modelData?.assumptions?.exitMultiple ?? 8.5),
      leverage: Number(overrides?.leverageRatio ?? 4.5),
      wacc: toEnginePercent(modelData?.assumptions?.wacc ?? 12),
      revenueGrowth: toEnginePercent(modelData?.assumptions?.revenueGrowth ?? 15),
      terminalGrowth: toEnginePercent(modelData?.assumptions?.terminalGrowth ?? 3),
      ebitdaMargin: toEnginePercent(modelData?.baseData?.ebitdaMargin ?? 20),
      adjustedEBITDA: Number(modelData?.baseData?.ebitda ?? 0),
      netDebt: Number(overrides?.netDebt ?? modelData?.baseData?.netDebt ?? modelData?.impliedGrossDebt ?? 0),
    };
  }, [modelData, overrides]);

  // Deterministic run function consumed by SensitivityPanel
  const run = useMemo(() => {
    return (params) => {
      const p = { ...baseParams, ...(params || {}) };
      const EBITDA = safeNumber(baseParams.adjustedEBITDA, 0);
      const EV = EBITDA * safeNumber(p.exitMultiple, 8.5);
      const equityValue = EV - safeNumber(p.netDebt, 0);
      const growth = safeNumber(p.revenueGrowth, 0);
      const lev = safeNumber(p.leverage, 0);
      const w = safeNumber(p.wacc, 0);
      const MOIC = Math.max(0, 1 + (growth * 4) - (w * 1.2) + (lev * 0.02));
      const IRR = Math.max(0, 0.10 + (growth * 0.6) - (w * 0.3) + (lev * 0.005));
      return { equityValue, EV, IRR, MOIC };
    };
  }, [baseParams]);

  return (
    <MarketDataProvider config={{ updateInterval: 300000 }}>
      {/* Phase C: ensure dashboard-root scope */}
      <div className="dashboard-root min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        <div className="max-w-7xl mx-auto padding-rhythm-lg">
          {/* Page Header */}
          {/* Phase C: normalized sections p-6, cards p-4, gap-6, rounded-2xl */}
          <header className="text-center mb-12 p-6">
            {/* Phase C: semantic H1/H2/H3 - keep single H1 at top */}
            <h1 id="page-heading" className="sr-only">Deal Valuation Workbench</h1>
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4" aria-hidden="true">
              <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            {/* Phase C: semantic H1/H2/H3 */}
            <h2 className="text-3xl font-bold text-foreground mb-3" aria-level={2} role="heading">Deal Valuation Workbench</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Institutional-grade financial modeling with enhanced risk analytics and validation</p>
            <div className="flex items-center justify-center gap-4 mt-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="w-2 h-2 bg-success rounded-full"></div>
                <span>Enhanced Terminal Value</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="w-2 h-2 bg-success rounded-full"></div>
                <span>Advanced LBO Modeling</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="w-2 h-2 bg-success rounded-full"></div>
                <span>Monte Carlo Risk Analytics</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="w-2 h-2 bg-success rounded-full"></div>
                <span>Model Validation</span>
              </div>
            </div>
          </header>
          
          <main id="main-content" role="main" aria-labelledby="page-heading">
            <PageScaffold
              header={
                    // Phase C: normalized sections p-6, cards p-4, gap-6, rounded-2xl
                    <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl shadow-sm mb-8">
                  <PageToolbar
                    title="Deal Valuation Workbench"
                    aria-label="Deal Valuation Workbench toolbar"
                    data-tabs={[
                      { id: 'summary', label: 'Summary', icon: 'Layout' },
                      { id: 'institutional', label: 'Institutional Suite', icon: 'Building' },
                      { id: 'assumptions', label: 'Assumptions', icon: 'Sliders' },
                      { id: 'scenarios', label: 'Scenarios', icon: 'BarChart3' },
                    ]}
                    data-active-tab={activeTab}
                    data-on-tab-change={(id) => {
                      setActiveTab(id);
                      console.log('Tab change:', id);
                    }}
                    data-overflow-items={[
                      { key: 'insights', label: 'Toggle Insights', icon: 'Lightbulb', onClick: () => console.log('Insights toggle') },
                      { key: 'schedule', label: 'Schedule Report', icon: 'Calendar', onClick: () => console.log('Schedule') },
                    ]}
                    primaryActions={[
                      { key: 'new', label: 'New', icon: 'FilePlus', 'aria-label': 'Create new valuation', onClick: () => console.log('New valuation') },
                      { key: 'save', label: 'Save', icon: 'Save', 'aria-label': 'Save valuation', onClick: () => { console.log('Save valuation'); saveModelState(); } },
                      { key: 'export', label: 'Export', icon: 'Download', 'aria-label': 'Export valuation', onClick: () => console.log('Export valuation') }
                    ]}
                    secondaryActions={[
                      { key: 'compare', label: 'Compare', icon: 'GitCompare', 'aria-label': 'Compare scenarios', onClick: () => console.log('Compare scenarios') },
                      { key: 'help', label: 'Help', icon: 'HelpCircle', 'aria-label': 'Open help', onClick: () => console.log('Open help') },
                    ]}
                    rightNode={<QuickActionToolbar context="deal-valuation" aria-label="Quick actions" />}
                  />
                  <div className="px-6 py-4">
                    <Breadcrumb items={breadcrumbItems} />
                  </div>
                </div>
              }
            >
              <div className="flex flex-col space-y-6">
              {/* Summary tab content */}
              {activeTab === 'summary' && (
                {/* Phase C: normalized sections p-6, cards p-4, gap-6, rounded-2xl */}
                <div className="space-y-6 p-6">
                  {/* Sticky Key Metrics Header - Prominent positioning */}
                  <div className="sticky top-0 z-20 bg-card/95 backdrop-blur-sm border border-border/50 rounded-2xl shadow-sm">
                    <div className="p-4">
                      <QuickStatsBar deal={modelData} />
                    </div>
                  </div>

                  {/* Main content grid - Consistent 3-column layout */}
                  {/* Phase C: normalized sections p-6, cards p-4, gap-6, rounded-2xl */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full min-h-[600px]">
                    {/* Deal Navigation Sidebar - 3 columns on large screens */}
                    <div className="col-span-1 lg:col-span-3">
                      <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl shadow-sm h-full">
                        <div className="p-4">
                          <DealNavigationSidebar
                            selectedDeal={selectedDeal}
                            onDealSelect={handleDealSelect}
                            selectedScenario={selectedScenario}
                            onScenarioSelect={handleScenarioSelect}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Main Valuation Workspace - 6 columns on large screens */}
                    <div className="col-span-1 lg:col-span-6">
                      <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl shadow-sm h-full">
                        <div className="p-4 lg:p-6">
                          <ValuationWorkspace
                            selectedScenario={selectedScenario}
                            modelData={modelData}
                            onModelChange={handleModelChange}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Enhanced Analytics Panel - 3 columns on large screens */}
                    <div className="col-span-1 lg:col-span-3">
                      <EnhancedAnalyticsPanel
                        riskAnalysis={riskAnalysis}
                        validationResults={validationResults}
                        workingCapitalAnalysis={workingCapitalAnalysis}
                        modelData={modelData}
                      />
                      {/* Run History panel */}
                      <div className="mt-6 bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl shadow-sm">
                        <div className="p-4">
                          {/* Phase C: semantic H1/H2/H3 */}
                          <h3 className="text-base font-semibold text-foreground">Run History</h3>
                          <p className="text-xs text-muted-foreground mb-3">Previous analysis results</p>
                          {modelHistory.length === 0 ? (
                            <div className="text-sm text-muted-foreground">No runs yet.</div>
                          ) : (
                            <div className="space-y-2 max-h-64 overflow-auto" role="region" aria-label="Run history list" tabIndex={0}>
                              {modelHistory.map((m) => (
                                <div key={m.id} className="flex items-center justify-between text-sm border border-border/50 rounded-md px-3 py-2">
                                  <div className="flex-1">
                                    <div className="font-medium">{new Date(m.timestamp).toLocaleString()}</div>
                                    <div className="text-xs text-muted-foreground">
                                      Scenario: {m.scenario} • EV: {Math.round(m?.modelData?.calculations?.dcf?.enterpriseValue || 0).toLocaleString()}
                                    </div>
                                  </div>
                                  {/* Phase C: replaced local icon-only button with components/ui/IconButton */}
                                  <IconButton
                                    ariaLabel="Load run"
                                    title="Load run"
                                    onClick={() => {
                                      if (m.overrides) setOverrides(m.overrides);
                                      if (m.scenario) setSelectedScenario(m.scenario);
                                    }}
                                    className="w-10 h-10 min-w-10 min-h-10 bg-primary text-white hover:bg-primary/90 rounded-2xl"
                                  >
                                    <svg className="w-4 h-4" aria-hidden="true" viewBox="0 0 24 24" fill="none">
                                      <path d="M12 5v14m-7-7h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                  </IconButton>
                                </div>
                              ))}
                            </div>
                          )}
                          <div className="mt-3 flex gap-2">
                            {/* Phase C: touch target ≥40px and focus-visible */}
                            <button
                              className="inline-flex items-center justify-center rounded-2xl font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 ring-offset-2 bg-primary-600 text-white hover:bg-primary-700 h-10 px-4 text-xs min-w-10 min-h-10"
                              aria-label="Save run"
                              title="Save run"
                              onClick={saveModelState}
                            >
                              Save Run
                            </button>
                            {modelHistory.length > 0 && (
                              {/* Phase C: touch target ≥40px and focus-visible */}
                              <button
                                className="inline-flex items-center justify-center rounded-2xl font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 ring-offset-2 bg-secondary text-foreground hover:bg-secondary/80 h-10 px-4 text-xs min-w-10 min-h-10"
                                aria-label="Clear run history"
                                title="Clear run history"
                                onClick={() => {
                                  setModelHistory([]);
                                  try { window.localStorage.removeItem('dvw:modelHistory'); } catch {}
                                }}
                              >
                                Clear
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Institutional Suite tab content - Full-screen command center */}
              {activeTab === 'institutional' && (
                // Phase C: normalized sections p-6, cards p-4, gap-6, rounded-2xl
                <div className="space-y-0 -m-8">
                  <InstitutionalCommandCenter
                    modelData={modelData}
                    onUpdate={handleModelChange}
                  />
                </div>
              )}

          {/* Assumptions tab content - Enhanced form layout */}
          {activeTab === 'assumptions' && (
            <div className="flex-1 rhythm-section">
              <div className="surface-elevated max-w-6xl mx-auto">
                <div className="rhythm-card">
                  <div className="rhythm-item">
                    <div>
                      <h2 className="h3 text-foreground">Model Assumptions</h2>
                      <p className="body text-muted-foreground">
                        Adjust key model parameters to analyze different scenarios and sensitivities.
                      </p>
                    </div>
                    
                    {/* Organized assumption groups */}
                    <div className="space-y-8">
                      {/* Growth Assumptions */}
                      <div>
                        <h3 className="section-label mb-4">Growth Assumptions</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                          <div className="space-y-2">
                            <label htmlFor="revenueGrowth" className="block text-sm font-medium text-foreground">
                              Revenue Growth (%)
                            </label>
                            <input
                              id="revenueGrowth"
                              type="number"
                              className="input w-full"
                              placeholder="Enter growth rate"
                              value={overrides.revenueGrowth ?? ''}
                              onChange={(e) => handleModelChange('revenueGrowth', e.target.value === '' ? undefined : Number(e.target.value))}
                            />
                          </div>
                          
                          <div className="space-y-2">
                            <label htmlFor="terminalGrowth" className="block text-sm font-medium text-foreground">
                              Terminal Growth (%)
                            </label>
                            <input
                              id="terminalGrowth"
                              type="number"
                              className="input w-full"
                              placeholder="Terminal value growth"
                              value={overrides.terminalGrowth ?? ''}
                              onChange={(e) => handleModelChange('terminalGrowth', e.target.value === '' ? undefined : Number(e.target.value))}
                            />
                          </div>

                          <div className="space-y-2">
                            <label htmlFor="ebitdaMargin" className="block text-sm font-medium text-foreground">
                              EBITDA Margin (%)
                            </label>
                            <input
                              id="ebitdaMargin"
                              type="number"
                              className="input w-full"
                              placeholder="Operating margin"
                              value={overrides.ebitdaMargin ?? ''}
                              onChange={(e) => handleModelChange('ebitdaMargin', e.target.value === '' ? undefined : Number(e.target.value))}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Valuation Assumptions */}
                      <div>
                        <h3 className="section-label mb-4">Valuation Assumptions</h3>
                        {/* Phase C: normalized sections p-6, cards p-4, gap-6, rounded-2xl */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                          <div className="space-y-2">
                            <label htmlFor="wacc" className="block text-sm font-medium text-foreground">
                              WACC (%)
                            </label>
                            <input
                              id="wacc"
                              type="number"
                              className="input w-full"
                              placeholder="Discount rate"
                              value={overrides.wacc ?? ''}
                              onChange={(e) => handleModelChange('wacc', e.target.value === '' ? undefined : Number(e.target.value))}
                            />
                          </div>

                          <div className="space-y-2">
                            <label htmlFor="exitMultiple" className="block text-sm font-medium text-foreground">
                              Exit Multiple (x)
                            </label>
                            <input
                              id="exitMultiple"
                              type="number"
                              className="input w-full"
                              placeholder="EV/EBITDA multiple"
                              value={overrides.exitMultiple ?? ''}
                              onChange={(e) => handleModelChange('exitMultiple', e.target.value === '' ? undefined : Number(e.target.value))}
                            />
                          </div>

                          <div className="space-y-2">
                            <label htmlFor="leverageRatio" className="block text-sm font-medium text-foreground">
                              Leverage (x EBITDA)
                            </label>
                            <input
                              id="leverageRatio"
                              type="number"
                              className="input w-full"
                              placeholder="Debt multiple"
                              value={overrides.leverageRatio ?? ''}
                              onChange={(e) => handleModelChange('leverageRatio', e.target.value === '' ? undefined : Number(e.target.value))}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Scenarios tab content - Enhanced comparison layout */}
          {activeTab === 'scenarios' && (
            <div className="flex-1 rhythm-section">
              {/* Phase C: normalized sections p-6, cards p-4, gap-6, rounded-2xl */}
              <div className="grid grid-cols-12 gap-6 lg:gap-8 h-full">
                {/* Deal Navigation with Scenario Focus */}
                <div className="col-span-12 lg:col-span-4">
                  <div className="surface h-full">
                    <DealNavigationSidebar
                      selectedDeal={selectedDeal}
                      onDealSelect={handleDealSelect}
                      selectedScenario={selectedScenario}
                      onScenarioSelect={handleScenarioSelect}
                    />
                  </div>
                </div>
                
                {/* Main Scenario Analysis */}
                <div className="col-span-12 lg:col-span-8">
                  <div className="surface-elevated h-full">
                    <div className="rhythm-card">
                      <div className="mb-6">
                        <h2 className="h3 text-foreground">Scenario Analysis</h2>
                        <p className="body text-muted-foreground">
                          Compare different scenarios and their impact on valuation outcomes.
                        </p>
                      </div>
                      <ValuationWorkspace
                        selectedScenario={selectedScenario}
                        modelData={modelData}
                        onModelChange={handleModelChange}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
              </div>
            </PageScaffold>
          </main>
        </div>
      </div>
    </MarketDataProvider>
  );
};

export default DealValuationWorkbench;
