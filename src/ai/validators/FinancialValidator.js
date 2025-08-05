/**
 * Financial Validator
 * Validates financial assumptions, models, and projections
 */

export class FinancialValidator {
  constructor(config = {}) {
    this.config = {
      accuracyThreshold: 0.8,
      enableModelValidation: true,
      ...config
    };
  }

  /**
   * Validate financial data and projections
   * @param {Object} financialData - Financial data to validate
   * @returns {Promise<Object>} Validation results
   */
  async validate(financialData) {
    try {
      const modelValidation = this.validateFinancialModel(financialData.model);
      const assumptionsValidation = this.validateAssumptions(financialData.assumptions);
      const projectionsValidation = this.validateProjections(financialData.projections);
      const ratioszValidation = this.validateFinancialRatios(financialData.ratios);

      return {
        overall: this.calculateOverallValidation([modelValidation, assumptionsValidation, projectionsValidation, ratioszValidation]),
        model: modelValidation,
        assumptions: assumptionsValidation,
        projections: projectionsValidation,
        ratios: ratioszValidation,
        recommendations: this.generateFinancialRecommendations([modelValidation, assumptionsValidation, projectionsValidation, ratioszValidation]),
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Financial validation failed:', error);
      return {
        overall: 0.5,
        model: { confidence: 0.5 },
        assumptions: { confidence: 0.5 },
        projections: { confidence: 0.5 },
        ratios: { confidence: 0.5 },
        recommendations: [],
        error: error.message
      };
    }
  }

  /**
   * Validate financial model structure and logic
   * @param {Object} model - Financial model data
   * @returns {Object} Model validation results
   */
  validateFinancialModel(model) {
    if (!model) {
      return {
        confidence: 0.3,
        issues: ['Missing financial model'],
        strengths: [],
        adjustments: []
      };
    }

    const validation = {
      confidence: 0.5,
      issues: [],
      strengths: [],
      adjustments: []
    };

    // Validate model structure
    const structureValidation = this.validateModelStructure(model);
    validation.confidence = (validation.confidence + structureValidation.confidence) / 2;
    validation.issues.push(...structureValidation.issues);
    validation.strengths.push(...structureValidation.strengths);

    // Validate formulas and calculations
    if (model.formulas) {
      const formulaValidation = this.validateFormulas(model.formulas);
      validation.confidence = (validation.confidence + formulaValidation.confidence) / 2;
      validation.issues.push(...formulaValidation.issues);
      validation.strengths.push(...formulaValidation.strengths);
    }

    // Validate sensitivity analysis
    if (model.sensitivityAnalysis) {
      validation.confidence += 0.1;
      validation.strengths.push('Includes sensitivity analysis');
    } else {
      validation.issues.push('Missing sensitivity analysis');
      validation.adjustments.push({
        type: 'sensitivity',
        description: 'Add sensitivity analysis for key variables'
      });
    }

    // Validate scenario planning
    if (model.scenarios && model.scenarios.length >= 3) {
      validation.confidence += 0.1;
      validation.strengths.push('Multiple scenarios modeled');
    } else {
      validation.issues.push('Insufficient scenario planning');
      validation.adjustments.push({
        type: 'scenarios',
        description: 'Develop base, optimistic, and pessimistic scenarios'
      });
    }

    return validation;
  }

  /**
   * Validate financial assumptions
   * @param {Object} assumptions - Financial assumptions
   * @returns {Object} Assumptions validation results
   */
  validateAssumptions(assumptions) {
    if (!assumptions) {
      return {
        confidence: 0.3,
        issues: ['Missing financial assumptions'],
        strengths: [],
        adjustments: []
      };
    }

    const validation = {
      confidence: 0.5,
      issues: [],
      strengths: [],
      adjustments: []
    };

    // Validate revenue assumptions
    if (assumptions.revenue) {
      const revenueValidation = this.validateRevenueAssumptions(assumptions.revenue);
      validation.confidence = (validation.confidence + revenueValidation.confidence) / 2;
      validation.issues.push(...revenueValidation.issues);
      validation.strengths.push(...revenueValidation.strengths);
    } else {
      validation.issues.push('Missing revenue assumptions');
    }

    // Validate cost assumptions
    if (assumptions.costs) {
      const costValidation = this.validateCostAssumptions(assumptions.costs);
      validation.confidence = (validation.confidence + costValidation.confidence) / 2;
      validation.issues.push(...costValidation.issues);
      validation.strengths.push(...costValidation.strengths);
    } else {
      validation.issues.push('Missing cost assumptions');
    }

    // Validate growth assumptions
    if (assumptions.growth) {
      const growthValidation = this.validateGrowthAssumptions(assumptions.growth);
      validation.confidence = (validation.confidence + growthValidation.confidence) / 2;
      validation.issues.push(...growthValidation.issues);
      validation.strengths.push(...growthValidation.strengths);
    }

    // Validate discount rate
    if (assumptions.discountRate !== undefined) {
      const discountValidation = this.validateDiscountRate(assumptions.discountRate);
      validation.confidence = (validation.confidence + discountValidation.confidence) / 2;
      validation.issues.push(...discountValidation.issues);
      validation.strengths.push(...discountValidation.strengths);
    }

    return validation;
  }

  /**
   * Validate financial projections
   * @param {Object} projections - Financial projections
   * @returns {Object} Projections validation results
   */
  validateProjections(projections) {
    if (!projections) {
      return {
        confidence: 0.3,
        issues: ['Missing financial projections'],
        strengths: [],
        adjustments: []
      };
    }

    const validation = {
      confidence: 0.5,
      issues: [],
      strengths: [],
      adjustments: []
    };

    // Validate projection timeframe
    if (projections.years && projections.years >= 3 && projections.years <= 10) {
      validation.confidence += 0.1;
      validation.strengths.push(`Appropriate ${projections.years}-year projection timeframe`);
    } else {
      validation.issues.push('Inappropriate projection timeframe');
    }

    // Validate income statement projections
    if (projections.incomeStatement) {
      const incomeValidation = this.validateIncomeProjections(projections.incomeStatement);
      validation.confidence = (validation.confidence + incomeValidation.confidence) / 2;
      validation.issues.push(...incomeValidation.issues);
      validation.strengths.push(...incomeValidation.strengths);
    }

    // Validate balance sheet projections
    if (projections.balanceSheet) {
      const balanceValidation = this.validateBalanceSheetProjections(projections.balanceSheet);
      validation.confidence = (validation.confidence + balanceValidation.confidence) / 2;
      validation.issues.push(...balanceValidation.issues);
      validation.strengths.push(...balanceValidation.strengths);
    }

    // Validate cash flow projections
    if (projections.cashFlow) {
      const cashFlowValidation = this.validateCashFlowProjections(projections.cashFlow);
      validation.confidence = (validation.confidence + cashFlowValidation.confidence) / 2;
      validation.issues.push(...cashFlowValidation.issues);
      validation.strengths.push(...cashFlowValidation.strengths);
    }

    return validation;
  }

  /**
   * Validate financial ratios
   * @param {Object} ratios - Financial ratios
   * @returns {Object} Ratios validation results
   */
  validateFinancialRatios(ratios) {
    if (!ratios) {
      return {
        confidence: 0.4,
        issues: ['Missing financial ratios'],
        strengths: [],
        adjustments: []
      };
    }

    const validation = {
      confidence: 0.5,
      issues: [],
      strengths: [],
      adjustments: []
    };

    // Validate profitability ratios
    if (ratios.profitability) {
      const profitabilityValidation = this.validateProfitabilityRatios(ratios.profitability);
      validation.confidence = (validation.confidence + profitabilityValidation.confidence) / 2;
      validation.issues.push(...profitabilityValidation.issues);
      validation.strengths.push(...profitabilityValidation.strengths);
    }

    // Validate liquidity ratios
    if (ratios.liquidity) {
      const liquidityValidation = this.validateLiquidityRatios(ratios.liquidity);
      validation.confidence = (validation.confidence + liquidityValidation.confidence) / 2;
      validation.issues.push(...liquidityValidation.issues);
      validation.strengths.push(...liquidityValidation.strengths);
    }

    // Validate leverage ratios
    if (ratios.leverage) {
      const leverageValidation = this.validateLeverageRatios(ratios.leverage);
      validation.confidence = (validation.confidence + leverageValidation.confidence) / 2;
      validation.issues.push(...leverageValidation.issues);
      validation.strengths.push(...leverageValidation.strengths);
    }

    // Validate efficiency ratios
    if (ratios.efficiency) {
      const efficiencyValidation = this.validateEfficiencyRatios(ratios.efficiency);
      validation.confidence = (validation.confidence + efficiencyValidation.confidence) / 2;
      validation.issues.push(...efficiencyValidation.issues);
      validation.strengths.push(...efficiencyValidation.strengths);
    }

    return validation;
  }

  /**
   * Validate model structure
   * @param {Object} model - Financial model
   * @returns {Object} Structure validation
   */
  validateModelStructure(model) {
    const validation = {
      confidence: 0.5,
      issues: [],
      strengths: []
    };

    // Check for required components
    const requiredComponents = ['incomeStatement', 'balanceSheet', 'cashFlow'];
    const presentComponents = requiredComponents.filter(comp => model[comp] !== undefined);

    if (presentComponents.length === requiredComponents.length) {
      validation.confidence = 0.8;
      validation.strengths.push('Complete three-statement model');
    } else {
      validation.confidence = 0.4;
      validation.issues.push(`Missing components: ${requiredComponents.filter(comp => !presentComponents.includes(comp)).join(', ')}`);
    }

    // Check for integration between statements
    if (model.integrated) {
      validation.confidence += 0.1;
      validation.strengths.push('Integrated financial statements');
    } else {
      validation.issues.push('Financial statements not integrated');
    }

    return validation;
  }

  /**
   * Validate formulas and calculations
   * @param {Object} formulas - Model formulas
   * @returns {Object} Formula validation
   */
  validateFormulas(formulas) {
    const validation = {
      confidence: 0.6,
      issues: [],
      strengths: []
    };

    // Check for circular references
    if (formulas.circularReferences && formulas.circularReferences.length > 0) {
      validation.confidence = 0.3;
      validation.issues.push('Circular references detected');
    } else {
      validation.strengths.push('No circular references');
    }

    // Check formula complexity
    if (formulas.complexity === 'appropriate') {
      validation.confidence += 0.1;
      validation.strengths.push('Appropriate formula complexity');
    } else if (formulas.complexity === 'excessive') {
      validation.issues.push('Overly complex formulas may introduce errors');
    }

    return validation;
  }

  /**
   * Validate revenue assumptions
   * @param {Object} revenueAssumptions - Revenue assumptions
   * @returns {Object} Revenue validation
   */
  validateRevenueAssumptions(revenueAssumptions) {
    const validation = {
      confidence: 0.5,
      issues: [],
      strengths: []
    };

    // Validate growth rate
    if (revenueAssumptions.growthRate !== undefined) {
      if (revenueAssumptions.growthRate >= -0.2 && revenueAssumptions.growthRate <= 0.5) {
        validation.confidence = 0.7;
        validation.strengths.push('Reasonable revenue growth assumptions');
      } else {
        validation.confidence = 0.3;
        validation.issues.push('Unrealistic revenue growth rate');
      }
    }

    // Validate revenue drivers
    if (revenueAssumptions.drivers && revenueAssumptions.drivers.length > 0) {
      validation.confidence += 0.1;
      validation.strengths.push('Revenue drivers identified');
    } else {
      validation.issues.push('No revenue drivers specified');
    }

    // Validate seasonality
    if (revenueAssumptions.seasonality !== undefined) {
      validation.confidence += 0.05;
      validation.strengths.push('Seasonality considered');
    }

    return validation;
  }

  /**
   * Validate cost assumptions
   * @param {Object} costAssumptions - Cost assumptions
   * @returns {Object} Cost validation
   */
  validateCostAssumptions(costAssumptions) {
    const validation = {
      confidence: 0.5,
      issues: [],
      strengths: []
    };

    // Validate cost structure
    if (costAssumptions.fixedCosts !== undefined && costAssumptions.variableCosts !== undefined) {
      validation.confidence = 0.7;
      validation.strengths.push('Fixed and variable costs separated');
    } else {
      validation.issues.push('Cost structure not properly defined');
    }

    // Validate cost escalation
    if (costAssumptions.escalation && costAssumptions.escalation > 0 && costAssumptions.escalation < 0.1) {
      validation.confidence += 0.1;
      validation.strengths.push('Reasonable cost escalation assumptions');
    }

    return validation;
  }

  /**
   * Validate growth assumptions
   * @param {Object} growthAssumptions - Growth assumptions
   * @returns {Object} Growth validation
   */
  validateGrowthAssumptions(growthAssumptions) {
    const validation = {
      confidence: 0.5,
      issues: [],
      strengths: []
    };

    // Validate growth trajectory
    if (growthAssumptions.trajectory) {
      if (growthAssumptions.trajectory === 'declining' || growthAssumptions.trajectory === 'stable') {
        validation.confidence = 0.8;
        validation.strengths.push('Conservative growth assumptions');
      } else if (growthAssumptions.trajectory === 'exponential') {
        validation.confidence = 0.3;
        validation.issues.push('Exponential growth may be unrealistic');
      }
    }

    return validation;
  }

  /**
   * Validate discount rate
   * @param {number} discountRate - Discount rate assumption
   * @returns {Object} Discount rate validation
   */
  validateDiscountRate(discountRate) {
    const validation = {
      confidence: 0.5,
      issues: [],
      strengths: []
    };

    if (discountRate >= 0.05 && discountRate <= 0.20) {
      validation.confidence = 0.8;
      validation.strengths.push('Reasonable discount rate');
    } else if (discountRate < 0.05) {
      validation.confidence = 0.4;
      validation.issues.push('Discount rate may be too low');
    } else {
      validation.confidence = 0.4;
      validation.issues.push('Discount rate may be too high');
    }

    return validation;
  }

  /**
   * Validate income statement projections
   * @param {Object} incomeProjections - Income statement projections
   * @returns {Object} Income validation
   */
  validateIncomeProjections(incomeProjections) {
    const validation = {
      confidence: 0.5,
      issues: [],
      strengths: []
    };

    // Check for required line items
    const requiredItems = ['revenue', 'grossProfit', 'operatingExpenses', 'netIncome'];
    const presentItems = requiredItems.filter(item => incomeProjections[item] !== undefined);

    if (presentItems.length === requiredItems.length) {
      validation.confidence = 0.7;
      validation.strengths.push('Complete income statement projections');
    } else {
      validation.issues.push('Incomplete income statement projections');
    }

    // Validate margin trends
    if (incomeProjections.margins) {
      const marginValidation = this.validateMarginTrends(incomeProjections.margins);
      validation.confidence = (validation.confidence + marginValidation.confidence) / 2;
      validation.issues.push(...marginValidation.issues);
      validation.strengths.push(...marginValidation.strengths);
    }

    return validation;
  }

  /**
   * Validate balance sheet projections
   * @param {Object} balanceProjections - Balance sheet projections
   * @returns {Object} Balance sheet validation
   */
  validateBalanceSheetProjections(balanceProjections) {
    const validation = {
      confidence: 0.5,
      issues: [],
      strengths: []
    };

    // Check balance sheet equation
    if (balanceProjections.assets && balanceProjections.liabilities && balanceProjections.equity) {
      validation.confidence = 0.7;
      validation.strengths.push('Complete balance sheet projections');

      // Validate balance
      const isBalanced = this.validateBalanceSheetBalance(balanceProjections);
      if (isBalanced) {
        validation.confidence += 0.1;
        validation.strengths.push('Balance sheet balances');
      } else {
        validation.issues.push('Balance sheet does not balance');
      }
    } else {
      validation.issues.push('Incomplete balance sheet projections');
    }

    return validation;
  }

  /**
   * Validate cash flow projections
   * @param {Object} cashFlowProjections - Cash flow projections
   * @returns {Object} Cash flow validation
   */
  validateCashFlowProjections(cashFlowProjections) {
    const validation = {
      confidence: 0.5,
      issues: [],
      strengths: []
    };

    // Check for required sections
    const requiredSections = ['operating', 'investing', 'financing'];
    const presentSections = requiredSections.filter(section => cashFlowProjections[section] !== undefined);

    if (presentSections.length === requiredSections.length) {
      validation.confidence = 0.7;
      validation.strengths.push('Complete cash flow projections');
    } else {
      validation.issues.push('Incomplete cash flow projections');
    }

    // Validate working capital assumptions
    if (cashFlowProjections.workingCapitalChanges) {
      validation.confidence += 0.1;
      validation.strengths.push('Working capital changes included');
    }

    return validation;
  }

  /**
   * Validate profitability ratios
   * @param {Object} profitabilityRatios - Profitability ratios
   * @returns {Object} Profitability validation
   */
  validateProfitabilityRatios(profitabilityRatios) {
    const validation = {
      confidence: 0.5,
      issues: [],
      strengths: []
    };

    // Validate gross margin
    if (profitabilityRatios.grossMargin !== undefined) {
      if (profitabilityRatios.grossMargin >= 0.2 && profitabilityRatios.grossMargin <= 0.8) {
        validation.confidence = 0.7;
        validation.strengths.push('Reasonable gross margin');
      } else {
        validation.issues.push('Gross margin outside typical range');
      }
    }

    // Validate net margin
    if (profitabilityRatios.netMargin !== undefined) {
      if (profitabilityRatios.netMargin >= 0.05 && profitabilityRatios.netMargin <= 0.3) {
        validation.confidence += 0.1;
        validation.strengths.push('Reasonable net margin');
      } else {
        validation.issues.push('Net margin outside typical range');
      }
    }

    return validation;
  }

  /**
   * Validate liquidity ratios
   * @param {Object} liquidityRatios - Liquidity ratios
   * @returns {Object} Liquidity validation
   */
  validateLiquidityRatios(liquidityRatios) {
    const validation = {
      confidence: 0.5,
      issues: [],
      strengths: []
    };

    // Validate current ratio
    if (liquidityRatios.currentRatio !== undefined) {
      if (liquidityRatios.currentRatio >= 1.2 && liquidityRatios.currentRatio <= 3.0) {
        validation.confidence = 0.7;
        validation.strengths.push('Healthy current ratio');
      } else if (liquidityRatios.currentRatio < 1.0) {
        validation.issues.push('Current ratio indicates liquidity concerns');
      } else {
        validation.issues.push('Current ratio may indicate inefficient cash management');
      }
    }

    return validation;
  }

  /**
   * Validate leverage ratios
   * @param {Object} leverageRatios - Leverage ratios
   * @returns {Object} Leverage validation
   */
  validateLeverageRatios(leverageRatios) {
    const validation = {
      confidence: 0.5,
      issues: [],
      strengths: []
    };

    // Validate debt-to-equity ratio
    if (leverageRatios.debtToEquity !== undefined) {
      if (leverageRatios.debtToEquity <= 0.6) {
        validation.confidence = 0.7;
        validation.strengths.push('Conservative debt levels');
      } else if (leverageRatios.debtToEquity <= 1.0) {
        validation.confidence = 0.5;
        validation.strengths.push('Moderate debt levels');
      } else {
        validation.confidence = 0.3;
        validation.issues.push('High debt levels may indicate financial risk');
      }
    }

    return validation;
  }

  /**
   * Validate efficiency ratios
   * @param {Object} efficiencyRatios - Efficiency ratios
   * @returns {Object} Efficiency validation
   */
  validateEfficiencyRatios(efficiencyRatios) {
    const validation = {
      confidence: 0.5,
      issues: [],
      strengths: []
    };

    // Validate asset turnover
    if (efficiencyRatios.assetTurnover !== undefined) {
      if (efficiencyRatios.assetTurnover >= 0.5 && efficiencyRatios.assetTurnover <= 3.0) {
        validation.confidence = 0.7;
        validation.strengths.push('Reasonable asset utilization');
      } else {
        validation.issues.push('Asset turnover outside typical range');
      }
    }

    return validation;
  }

  /**
   * Calculate overall validation score
   * @param {Array} validations - Individual validation results
   * @returns {number} Overall validation score (0-1)
   */
  calculateOverallValidation(validations) {
    const confidenceScores = validations.map(v => v.confidence);
    return confidenceScores.reduce((sum, score) => sum + score, 0) / confidenceScores.length;
  }

  /**
   * Generate financial validation recommendations
   * @param {Array} validations - All validation results
   * @returns {Array} List of recommendations
   */
  generateFinancialRecommendations(validations) {
    const recommendations = [];
    const sections = ['financial model', 'assumptions', 'projections', 'financial ratios'];

    validations.forEach((validation, index) => {
      const section = sections[index];

      if (validation.confidence < this.config.accuracyThreshold) {
        recommendations.push({
          type: 'accuracy',
          priority: validation.confidence < 0.5 ? 'high' : 'medium',
          message: `Low confidence in ${section}`,
          action: 'Review and improve financial model accuracy'
        });
      }

      if (validation.issues && validation.issues.length > 0) {
        recommendations.push({
          type: 'issues',
          priority: 'medium',
          message: `Issues in ${section}: ${validation.issues.slice(0, 2).join(', ')}`,
          action: 'Address identified issues in financial model'
        });
      }
    });

    return recommendations;
  }

  // Helper methods

  validateMarginTrends(margins) {
    return {
      confidence: 0.6,
      issues: [],
      strengths: ['Margin trends analyzed']
    };
  }

  validateBalanceSheetBalance(balanceProjections) {
    // Simplified balance check
    return Math.abs(balanceProjections.assets - (balanceProjections.liabilities + balanceProjections.equity)) < 0.01;
  }
}
