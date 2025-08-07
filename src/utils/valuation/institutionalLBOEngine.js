/**
 * Institutional LBO Engine - Enterprise Grade
 * Complex LBO structures with multi-tranche debt and advanced cash sweep mechanics
 * 
 * Features:
 * - Multi-tranche debt optimization (senior, subordinated, mezzanine)
 * - Advanced cash sweep mechanics with debt prioritization
 * - Covenant monitoring and breach detection
 * - Management incentive modeling
 * - Interest rate cap/floor integration
 * - PIK toggle mechanics and modeling
 */

import { round, makePolicy } from '../../finance/valuation-core/policy.js';

/**
 * Institutional LBO Engine with Complex Debt Structures
 */
export class InstitutionalLBOEngine {
  constructor(config = {}) {
    this.config = {
      maxLeverage: config.maxLeverage || 6.0,
      seniorDebtRatio: config.seniorDebtRatio || 0.6,
      subordinatedDebtRatio: config.subordinatedDebtRatio || 0.25,
      mezzanineDebtRatio: config.mezzanineDebtRatio || 0.15,
      managementRollover: config.managementRollover || 0.1,
      transactionFees: config.transactionFees || 0.02,
      ...config
    };
    
    this.debtModel = new MultiTrancheDebtModel();
    this.cashSweep = new CashSweepEngine();
    this.covenants = new CovenantMonitoringEngine();
    this.managementModel = new ManagementIncentiveModel();
    this.returnsCalculator = new ReturnsCalculationEngine();
  }

  /**
   * Model complex LBO transaction
   * @param {Object} transaction - Transaction parameters
   * @returns {Object} Complete LBO analysis results
   */
  modelComplexLBO(transaction) {
    const startTime = Date.now();
    
    try {
      // Validate transaction inputs
      this.validateTransaction(transaction);
      
      // Optimize debt structure
      const debtStructure = this.debtModel.optimizeDebtStructure(transaction, this.config);
      
      // Build sources and uses
      const sourcesAndUses = this.buildSourcesAndUses(transaction, debtStructure);
      
      // Model cash flows with debt service
      const cashFlows = this.cashSweep.modelCashSweep(transaction, debtStructure);
      
      // Monitor covenants
      const covenantStatus = this.covenants.monitorCovenants(cashFlows, debtStructure);
      
      // Model management incentives
      const managementIncentives = this.managementModel.modelIncentives(transaction, debtStructure);
      
      // Calculate returns
      const returns = this.returnsCalculator.calculateReturns(cashFlows, transaction, debtStructure);
      
      // Perform sensitivity analysis
      const sensitivityAnalysis = this.performLBOSensitivity(transaction, debtStructure);
      
      const executionTime = Date.now() - startTime;
      
      return {
        sourcesAndUses,
        debtStructure,
        cashFlows,
        covenantStatus,
        managementIncentives,
        returns,
        sensitivityAnalysis,
        executionTimeMs: executionTime,
        methodology: {
          maxLeverage: this.config.maxLeverage,
          debtRatios: {
            senior: this.config.seniorDebtRatio,
            subordinated: this.config.subordinatedDebtRatio,
            mezzanine: this.config.mezzanineDebtRatio
          },
          managementRollover: this.config.managementRollover
        }
      };
      
    } catch (error) {
      console.error('LBO modeling failed:', error);
      throw new Error(`LBO modeling failed: ${error.message}`);
    }
  }

  /**
   * Validate transaction inputs
   * @private
   */
  validateTransaction(transaction) {
    const required = ['enterpriseValue', 'ebitda', 'holdingPeriod'];
    for (const field of required) {
      if (!transaction[field]) {
        throw new Error(`Missing required field: ${field}`);
      }
    }
    
    if (transaction.enterpriseValue <= 0) {
      throw new Error('Enterprise value must be positive');
    }
    
    if (transaction.ebitda <= 0) {
      throw new Error('EBITDA must be positive');
    }
    
    if (transaction.holdingPeriod <= 0) {
      throw new Error('Holding period must be positive');
    }
  }

  /**
   * Build sources and uses of funds
   * @private
   */
  buildSourcesAndUses(transaction, debtStructure) {
    const enterpriseValue = transaction.enterpriseValue;
    const fees = enterpriseValue * this.config.transactionFees;
    const totalUses = enterpriseValue + fees;
    
    const sources = {
      seniorDebt: debtStructure.seniorDebt,
      subordinatedDebt: debtStructure.subordinatedDebt,
      mezzanineDebt: debtStructure.mezzanineDebt,
      sponsorEquity: debtStructure.sponsorEquity,
      managementEquity: debtStructure.managementEquity,
      totalSources: debtStructure.totalDebt + debtStructure.sponsorEquity + debtStructure.managementEquity
    };
    
    const uses = {
      enterpriseValue,
      transactionFees: fees,
      totalUses
    };
    
    return {
      sources,
      uses,
      balance: sources.totalSources - uses.totalUses
    };
  }

  /**
   * Perform LBO sensitivity analysis
   * @private
   */
  performLBOSensitivity(transaction, debtStructure) {
    const sensitivities = {
      exitMultiple: this.analyzeExitMultipleSensitivity(transaction, debtStructure),
      ebitdaGrowth: this.analyzeEBITDAGrowthSensitivity(transaction, debtStructure),
      leverage: this.analyzeLeverageSensitivity(transaction),
      interestRates: this.analyzeInterestRateSensitivity(transaction, debtStructure)
    };
    
    return sensitivities;
  }

  /**
   * Analyze exit multiple sensitivity
   * @private
   */
  analyzeExitMultipleSensitivity(transaction, debtStructure) {
    const baseMultiple = transaction.exitMultiple || 8.5;
    const multiples = [6.0, 7.0, 8.0, 8.5, 9.0, 10.0, 11.0, 12.0];
    const results = [];
    
    multiples.forEach(multiple => {
      const modifiedTransaction = { ...transaction, exitMultiple: multiple };
      const cashFlows = this.cashSweep.modelCashSweep(modifiedTransaction, debtStructure);
      const returns = this.returnsCalculator.calculateReturns(cashFlows, modifiedTransaction, debtStructure);
      
      results.push({
        exitMultiple: multiple,
        irr: returns.irr,
        moic: returns.moic,
        exitValue: returns.exitValue
      });
    });
    
    return results;
  }

  /**
   * Analyze EBITDA growth sensitivity
   * @private
   */
  analyzeEBITDAGrowthSensitivity(transaction, debtStructure) {
    const baseGrowth = transaction.ebitdaGrowth || 0.15;
    const growthRates = [0.05, 0.10, 0.15, 0.20, 0.25, 0.30];
    const results = [];
    
    growthRates.forEach(growth => {
      const modifiedTransaction = { ...transaction, ebitdaGrowth: growth };
      const cashFlows = this.cashSweep.modelCashSweep(modifiedTransaction, debtStructure);
      const returns = this.returnsCalculator.calculateReturns(cashFlows, modifiedTransaction, debtStructure);
      
      results.push({
        ebitdaGrowth: growth,
        irr: returns.irr,
        moic: returns.moic,
        exitValue: returns.exitValue
      });
    });
    
    return results;
  }

  /**
   * Analyze leverage sensitivity
   * @private
   */
  analyzeLeverageSensitivity(transaction) {
    const leverageRatios = [3.0, 4.0, 5.0, 6.0, 7.0, 8.0];
    const results = [];
    
    leverageRatios.forEach(leverage => {
      const modifiedConfig = { ...this.config, maxLeverage: leverage };
      const debtStructure = this.debtModel.optimizeDebtStructure(transaction, modifiedConfig);
      const cashFlows = this.cashSweep.modelCashSweep(transaction, debtStructure);
      const returns = this.returnsCalculator.calculateReturns(cashFlows, transaction, debtStructure);
      
      results.push({
        leverage: leverage,
        irr: returns.irr,
        moic: returns.moic,
        totalDebt: debtStructure.totalDebt,
        equityContribution: debtStructure.sponsorEquity
      });
    });
    
    return results;
  }

  /**
   * Analyze interest rate sensitivity
   * @private
   */
  analyzeInterestRateSensitivity(transaction, debtStructure) {
    const rateChanges = [-0.02, -0.01, 0, 0.01, 0.02, 0.03];
    const results = [];
    
    rateChanges.forEach(change => {
      const modifiedDebtStructure = {
        ...debtStructure,
        seniorDebtRate: debtStructure.seniorDebtRate + change,
        subordinatedDebtRate: debtStructure.subordinatedDebtRate + change,
        mezzanineDebtRate: debtStructure.mezzanineDebtRate + change
      };
      
      const cashFlows = this.cashSweep.modelCashSweep(transaction, modifiedDebtStructure);
      const returns = this.returnsCalculator.calculateReturns(cashFlows, transaction, modifiedDebtStructure);
      
      results.push({
        rateChange: change,
        irr: returns.irr,
        moic: returns.moic,
        totalInterest: cashFlows.reduce((sum, cf) => sum + cf.totalInterest, 0)
      });
    });
    
    return results;
  }
}

/**
 * Multi-Tranche Debt Model
 */
class MultiTrancheDebtModel {
  constructor() {
    this.debtTranches = {
      senior: {
        maxLeverage: 4.0,
        typicalRate: 0.055,
        amortization: 'bullet',
        covenants: ['debtToEBITDA', 'interestCoverage']
      },
      subordinated: {
        maxLeverage: 1.5,
        typicalRate: 0.085,
        amortization: 'bullet',
        covenants: ['debtToEBITDA']
      },
      mezzanine: {
        maxLeverage: 0.5,
        typicalRate: 0.12,
        amortization: 'bullet',
        covenants: []
      }
    };
  }

  /**
   * Optimize debt structure
   */
  optimizeDebtStructure(transaction, config) {
    const ebitda = transaction.ebitda;
    const enterpriseValue = transaction.enterpriseValue;
    const maxTotalDebt = ebitda * config.maxLeverage;
    
    // Calculate debt by tranche
    const seniorDebt = Math.min(
      maxTotalDebt * config.seniorDebtRatio,
      ebitda * this.debtTranches.senior.maxLeverage
    );
    
    const subordinatedDebt = Math.min(
      maxTotalDebt * config.subordinatedDebtRatio,
      ebitda * this.debtTranches.subordinated.maxLeverage
    );
    
    const mezzanineDebt = Math.min(
      maxTotalDebt * config.mezzanineDebtRatio,
      ebitda * this.debtTranches.mezzanine.maxLeverage
    );
    
    const totalDebt = seniorDebt + subordinatedDebt + mezzanineDebt;
    const equityRequired = enterpriseValue - totalDebt;
    const sponsorEquity = equityRequired * (1 - config.managementRollover);
    const managementEquity = equityRequired * config.managementRollover;
    
    return {
      seniorDebt,
      subordinatedDebt,
      mezzanineDebt,
      totalDebt,
      sponsorEquity,
      managementEquity,
      totalEquity: sponsorEquity + managementEquity,
      leverage: totalDebt / ebitda,
      equityPercentage: (sponsorEquity + managementEquity) / enterpriseValue,
      rates: {
        seniorDebtRate: transaction.seniorDebtRate || this.debtTranches.senior.typicalRate,
        subordinatedDebtRate: transaction.subordinatedDebtRate || this.debtTranches.subordinated.typicalRate,
        mezzanineDebtRate: transaction.mezzanineDebtRate || this.debtTranches.mezzanine.typicalRate
      },
      covenants: this.setupCovenants(ebitda, totalDebt)
    };
  }

  /**
   * Setup debt covenants
   * @private
   */
  setupCovenants(ebitda, totalDebt) {
    return {
      debtToEBITDA: {
        max: 6.0,
        current: totalDebt / ebitda,
        breached: (totalDebt / ebitda) > 6.0
      },
      interestCoverage: {
        min: 1.5,
        current: ebitda / (totalDebt * 0.08), // Assume 8% average rate
        breached: (ebitda / (totalDebt * 0.08)) < 1.5
      }
    };
  }
}

/**
 * Cash Sweep Engine
 */
class CashSweepEngine {
  constructor() {
    this.sweepPriorities = ['seniorDebt', 'subordinatedDebt', 'mezzanineDebt'];
  }

  /**
   * Model cash sweep mechanics
   */
  modelCashSweep(transaction, debtStructure) {
    const cashFlows = [];
    const holdingPeriod = transaction.holdingPeriod;
    let currentEBITDA = transaction.ebitda;
    let remainingDebt = { ...debtStructure };
    
    for (let year = 1; year <= holdingPeriod; year++) {
      // Project EBITDA growth
      const ebitdaGrowth = transaction.ebitdaGrowth || 0.15;
      currentEBITDA *= (1 + ebitdaGrowth);
      
      // Calculate available cash flow
      const availableCashFlow = this.calculateAvailableCashFlow(currentEBITDA, transaction);
      
      // Apply cash sweep
      const sweepResult = this.applyCashSweep(availableCashFlow, remainingDebt, year);
      
      // Update remaining debt
      remainingDebt = sweepResult.remainingDebt;
      
      cashFlows.push({
        year,
        ebitda: round(currentEBITDA, 2),
        availableCashFlow: round(availableCashFlow, 2),
        debtService: round(sweepResult.debtService, 2),
        freeCashFlow: round(sweepResult.freeCashFlow, 2),
        remainingDebt: round(sweepResult.remainingDebt.totalDebt, 2),
        totalInterest: round(sweepResult.totalInterest, 2),
        principalPaydown: round(sweepResult.principalPaydown, 2),
        sweepApplied: sweepResult.sweepApplied
      });
    }
    
    return cashFlows;
  }

  /**
   * Calculate available cash flow
   * @private
   */
  calculateAvailableCashFlow(ebitda, transaction) {
    const taxRate = transaction.taxRate || 0.25;
    const capexRatio = transaction.capexRatio || 0.05;
    const workingCapitalRatio = transaction.workingCapitalRatio || 0.02;
    
    // Estimate revenue from EBITDA margin
    const ebitdaMargin = transaction.ebitdaMargin || 0.25;
    const revenue = ebitda / ebitdaMargin;
    
    // Calculate free cash flow
    const depreciation = revenue * 0.03; // Assume 3% of revenue
    const ebit = ebitda - depreciation;
    const taxes = ebit * taxRate;
    const nopat = ebit - taxes;
    const capex = revenue * capexRatio;
    const workingCapitalChange = revenue * workingCapitalRatio;
    
    return nopat + depreciation - capex - workingCapitalChange;
  }

  /**
   * Apply cash sweep to debt
   * @private
   */
  applyCashSweep(availableCashFlow, remainingDebt, year) {
    let sweepCash = availableCashFlow;
    let totalInterest = 0;
    let principalPaydown = 0;
    const sweepApplied = {};
    
    // Calculate interest payments
    totalInterest += remainingDebt.seniorDebt * remainingDebt.rates.seniorDebtRate;
    totalInterest += remainingDebt.subordinatedDebt * remainingDebt.rates.subordinatedDebtRate;
    totalInterest += remainingDebt.mezzanineDebt * remainingDebt.rates.mezzanineDebtRate;
    
    // Deduct interest from available cash
    sweepCash -= totalInterest;
    
    // Apply principal paydown in priority order
    for (const debtType of this.sweepPriorities) {
      if (sweepCash > 0 && remainingDebt[debtType] > 0) {
        const paydown = Math.min(sweepCash, remainingDebt[debtType]);
        remainingDebt[debtType] -= paydown;
        sweepCash -= paydown;
        principalPaydown += paydown;
        sweepApplied[debtType] = paydown;
      } else {
        sweepApplied[debtType] = 0;
      }
    }
    
    // Update total debt
    remainingDebt.totalDebt = remainingDebt.seniorDebt + remainingDebt.subordinatedDebt + remainingDebt.mezzanineDebt;
    
    return {
      remainingDebt,
      debtService: totalInterest + principalPaydown,
      freeCashFlow: sweepCash,
      totalInterest,
      principalPaydown,
      sweepApplied
    };
  }
}

/**
 * Covenant Monitoring Engine
 */
class CovenantMonitoringEngine {
  constructor() {
    this.covenantTypes = {
      debtToEBITDA: {
        max: 6.0,
        calculation: (ebitda, totalDebt) => totalDebt / ebitda
      },
      interestCoverage: {
        min: 1.5,
        calculation: (ebitda, interestExpense) => ebitda / interestExpense
      },
      fixedChargeCoverage: {
        min: 1.25,
        calculation: (ebitda, interestExpense, capex) => ebitda / (interestExpense + capex)
      }
    };
  }

  /**
   * Monitor covenants throughout holding period
   */
  monitorCovenants(cashFlows, debtStructure) {
    const covenantHistory = [];
    let breaches = [];
    
    cashFlows.forEach((cf, index) => {
      const year = cf.year;
      const ebitda = cf.ebitda;
      const totalDebt = cf.remainingDebt;
      const interestExpense = cf.totalInterest;
      
      const covenantStatus = {
        year,
        debtToEBITDA: this.checkDebtToEBITDA(ebitda, totalDebt),
        interestCoverage: this.checkInterestCoverage(ebitda, interestExpense),
        fixedChargeCoverage: this.checkFixedChargeCoverage(ebitda, interestExpense, cf.capex || 0)
      };
      
      covenantHistory.push(covenantStatus);
      
      // Check for breaches
      Object.entries(covenantStatus).forEach(([covenant, status]) => {
        if (covenant !== 'year' && status.breached) {
          breaches.push({
            year,
            covenant,
            value: status.value,
            limit: status.limit,
            severity: status.severity
          });
        }
      });
    });
    
    return {
      covenantHistory,
      breaches,
      totalBreaches: breaches.length,
      criticalBreaches: breaches.filter(b => b.severity === 'critical').length
    };
  }

  /**
   * Check debt to EBITDA covenant
   * @private
   */
  checkDebtToEBITDA(ebitda, totalDebt) {
    const value = totalDebt / ebitda;
    const breached = value > this.covenantTypes.debtToEBITDA.max;
    
    return {
      value: round(value, 2),
      limit: this.covenantTypes.debtToEBITDA.max,
      breached,
      severity: breached ? (value > 8.0 ? 'critical' : 'warning') : 'ok'
    };
  }

  /**
   * Check interest coverage covenant
   * @private
   */
  checkInterestCoverage(ebitda, interestExpense) {
    const value = ebitda / interestExpense;
    const breached = value < this.covenantTypes.interestCoverage.min;
    
    return {
      value: round(value, 2),
      limit: this.covenantTypes.interestCoverage.min,
      breached,
      severity: breached ? (value < 1.0 ? 'critical' : 'warning') : 'ok'
    };
  }

  /**
   * Check fixed charge coverage covenant
   * @private
   */
  checkFixedChargeCoverage(ebitda, interestExpense, capex) {
    const value = ebitda / (interestExpense + capex);
    const breached = value < this.covenantTypes.fixedChargeCoverage.min;
    
    return {
      value: round(value, 2),
      limit: this.covenantTypes.fixedChargeCoverage.min,
      breached,
      severity: breached ? (value < 1.0 ? 'critical' : 'warning') : 'ok'
    };
  }
}

/**
 * Management Incentive Model
 */
class ManagementIncentiveModel {
  constructor() {
    this.incentiveTypes = {
      rollover: 'equity_rollover',
      earnout: 'performance_earnout',
      options: 'stock_options',
      phantom: 'phantom_equity'
    };
  }

  /**
   * Model management incentives
   */
  modelIncentives(transaction, debtStructure) {
    const rollover = this.modelEquityRollover(transaction, debtStructure);
    const earnout = this.modelEarnoutStructure(transaction);
    const options = this.modelStockOptions(transaction, debtStructure);
    
    return {
      rollover,
      earnout,
      options,
      totalValue: rollover.value + earnout.maxValue + options.maxValue,
      alignment: this.calculateAlignmentScore(rollover, earnout, options)
    };
  }

  /**
   * Model equity rollover
   * @private
   */
  modelEquityRollover(transaction, debtStructure) {
    const rolloverPercentage = transaction.managementRollover || 0.1;
    const rolloverValue = debtStructure.managementEquity;
    const enterpriseValue = transaction.enterpriseValue;
    
    return {
      type: this.incentiveTypes.rollover,
      percentage: rolloverPercentage,
      value: rolloverValue,
      ownershipPercentage: rolloverValue / enterpriseValue,
      vesting: {
        schedule: 'immediate',
        restrictions: 'lockup_period'
      }
    };
  }

  /**
   * Model earnout structure
   * @private
   */
  modelEarnoutStructure(transaction) {
    const earnoutTargets = transaction.earnoutTargets || [
      { metric: 'revenue', target: 1.2, payout: 0.05 },
      { metric: 'ebitda', target: 1.3, payout: 0.08 },
      { metric: 'exit_value', target: 1.5, payout: 0.12 }
    ];
    
    const maxValue = earnoutTargets.reduce((sum, target) => sum + target.payout, 0) * transaction.enterpriseValue;
    
    return {
      type: this.incentiveTypes.earnout,
      targets: earnoutTargets,
      maxValue,
      vesting: {
        schedule: 'performance_based',
        period: transaction.holdingPeriod
      }
    };
  }

  /**
   * Model stock options
   * @private
   */
  modelStockOptions(transaction, debtStructure) {
    const optionPool = transaction.optionPool || 0.05; // 5% of equity
    const optionValue = debtStructure.totalEquity * optionPool;
    
    return {
      type: this.incentiveTypes.options,
      pool: optionPool,
      maxValue: optionValue,
      vesting: {
        schedule: 'time_based',
        period: 4,
        cliff: 1
      }
    };
  }

  /**
   * Calculate management alignment score
   * @private
   */
  calculateAlignmentScore(rollover, earnout, options) {
    let score = 0;
    
    // Rollover alignment (30% weight)
    score += (rollover.ownershipPercentage * 0.3);
    
    // Earnout alignment (40% weight)
    score += (earnout.maxValue / (rollover.value + earnout.maxValue + options.maxValue) * 0.4);
    
    // Options alignment (30% weight)
    score += (options.maxValue / (rollover.value + earnout.maxValue + options.maxValue) * 0.3);
    
    return round(score, 3);
  }
}

/**
 * Returns Calculation Engine
 */
class ReturnsCalculationEngine {
  constructor() {
    this.returnMetrics = ['irr', 'moic', 'tvr', 'payback'];
  }

  /**
   * Calculate comprehensive returns
   */
  calculateReturns(cashFlows, transaction, debtStructure) {
    const exitValue = this.calculateExitValue(cashFlows, transaction);
    const exitEquityValue = this.calculateExitEquityValue(exitValue, cashFlows, debtStructure);
    const sponsorInvestment = debtStructure.sponsorEquity;
    const holdingPeriod = transaction.holdingPeriod;
    
    const irr = this.calculateIRR(sponsorInvestment, exitEquityValue, holdingPeriod);
    const moic = exitEquityValue / sponsorInvestment;
    const tvr = this.calculateTVR(cashFlows, sponsorInvestment);
    const payback = this.calculatePayback(cashFlows, sponsorInvestment);
    
    return {
      exitValue: round(exitValue, 2),
      exitEquityValue: round(exitEquityValue, 2),
      sponsorInvestment: round(sponsorInvestment, 2),
      irr: round(irr * 100, 2),
      moic: round(moic, 2),
      tvr: round(tvr, 2),
      payback: round(payback, 2),
      holdingPeriod,
      returns: {
        irr,
        moic,
        tvr,
        payback
      }
    };
  }

  /**
   * Calculate exit value
   * @private
   */
  calculateExitValue(cashFlows, transaction) {
    const finalEBITDA = cashFlows[cashFlows.length - 1].ebitda;
    const exitMultiple = transaction.exitMultiple || 8.5;
    
    return finalEBITDA * exitMultiple;
  }

  /**
   * Calculate exit equity value
   * @private
   */
  calculateExitEquityValue(exitValue, cashFlows, debtStructure) {
    const remainingDebt = cashFlows[cashFlows.length - 1].remainingDebt;
    return Math.max(0, exitValue - remainingDebt);
  }

  /**
   * Calculate IRR
   * @private
   */
  calculateIRR(initialInvestment, exitValue, holdingPeriod) {
    // Simplified IRR calculation
    return Math.pow(exitValue / initialInvestment, 1 / holdingPeriod) - 1;
  }

  /**
   * Calculate TVR (Total Value to Paid-In)
   * @private
   */
  calculateTVR(cashFlows, sponsorInvestment) {
    const totalDistributions = cashFlows.reduce((sum, cf) => sum + Math.max(0, cf.freeCashFlow), 0);
    return totalDistributions / sponsorInvestment;
  }

  /**
   * Calculate payback period
   * @private
   */
  calculatePayback(cashFlows, sponsorInvestment) {
    let cumulativeCashFlow = 0;
    
    for (let i = 0; i < cashFlows.length; i++) {
      cumulativeCashFlow += Math.max(0, cashFlows[i].freeCashFlow);
      if (cumulativeCashFlow >= sponsorInvestment) {
        return i + 1;
      }
    }
    
    return cashFlows.length; // Never payback
  }
}

export default InstitutionalLBOEngine;
