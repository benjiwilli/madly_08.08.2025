import { create, all } from 'mathjs';

/**
 * Enhanced Formula Evaluator with comprehensive financial functions
 * Extends the basic evaluator with M&A and investment analysis capabilities
 */
export class EnhancedFormulaEvaluator {
  constructor() {
    this.cellData = {};
    
    // Initialize mathjs with predictable behavior
    this.math = create(all, {
      matrix: 'Array',
      number: 'number',
      predictable: true
    });

    // Base mathematical scope
    this.allowedScopeBase = {
      pi: Math.PI,
      e: Math.E,
      min: Math.min,
      max: Math.max,
      round: Math.round,
      floor: Math.floor,
      ceil: Math.ceil,
      sqrt: Math.sqrt,
      pow: Math.pow,
      abs: Math.abs,
      exp: Math.exp,
      log: Math.log,
      log10: Math.log10 ? Math.log10 : (x) => Math.log(x) / Math.log(10),
      sin: Math.sin,
      cos: Math.cos,
      tan: Math.tan,
      // Add financial functions to scope
      ...this.getFinancialFunctions()
    };

    this.cellRefRegex = /[A-Z]+[0-9]+/g;
    this.safeTokenRegex = /^[0-9+\-*/()., \t\r\nA-Z_]+$/;
  }

  /**
   * Comprehensive financial functions library
   */
  getFinancialFunctions() {
    return {
      // Net Present Value
      NPV: (rate, ...cashFlows) => {
        if (Array.isArray(cashFlows[0])) cashFlows = cashFlows[0];
        return cashFlows.reduce((npv, cf, period) => {
          return npv + (cf / Math.pow(1 + rate, period + 1));
        }, 0);
      },

      // Internal Rate of Return (simplified Newton-Raphson method)
      IRR: (...cashFlows) => {
        if (Array.isArray(cashFlows[0])) cashFlows = cashFlows[0];
        
        // Initial guess
        let rate = 0.1;
        const tolerance = 0.0001;
        const maxIterations = 100;
        
        for (let i = 0; i < maxIterations; i++) {
          let npv = 0;
          let dnpv = 0;
          
          for (let j = 0; j < cashFlows.length; j++) {
            const power = Math.pow(1 + rate, j);
            npv += cashFlows[j] / power;
            dnpv -= (j * cashFlows[j]) / (power * (1 + rate));
          }
          
          const newRate = rate - npv / dnpv;
          
          if (Math.abs(newRate - rate) < tolerance) {
            return newRate;
          }
          
          rate = newRate;
        }
        
        return rate; // Return best estimate if not converged
      },

      // Present Value
      PV: (rate, nper, pmt, fv = 0, type = 0) => {
        if (rate === 0) {
          return -(pmt * nper + fv);
        }
        
        const pvifa = (1 - Math.pow(1 + rate, -nper)) / rate;
        const pv = -(pmt * pvifa * (1 + rate * type) + fv / Math.pow(1 + rate, nper));
        
        return pv;
      },

      // Future Value
      FV: (rate, nper, pmt, pv = 0, type = 0) => {
        if (rate === 0) {
          return -(pv + pmt * nper);
        }
        
        const fvifa = (Math.pow(1 + rate, nper) - 1) / rate;
        const fv = -(pv * Math.pow(1 + rate, nper) + pmt * fvifa * (1 + rate * type));
        
        return fv;
      },

      // Payment calculation
      PMT: (rate, nper, pv, fv = 0, type = 0) => {
        if (rate === 0) {
          return -(pv + fv) / nper;
        }
        
        const pvifa = (1 - Math.pow(1 + rate, -nper)) / rate;
        const pmt = -(pv + fv / Math.pow(1 + rate, nper)) / (pvifa * (1 + rate * type));
        
        return pmt;
      },

      // XNPV for irregular cash flows
      XNPV: (rate, values, dates) => {
        if (!Array.isArray(values) || !Array.isArray(dates) || values.length !== dates.length) {
          return '#ERROR!';
        }
        
        const baseDate = new Date(dates[0]);
        let xnpv = 0;
        
        for (let i = 0; i < values.length; i++) {
          const date = new Date(dates[i]);
          const daysDiff = (date - baseDate) / (1000 * 60 * 60 * 24);
          const yearsDiff = daysDiff / 365.25;
          
          xnpv += values[i] / Math.pow(1 + rate, yearsDiff);
        }
        
        return xnpv;
      },

      // XIRR for irregular cash flows (simplified)
      XIRR: (values, dates) => {
        if (!Array.isArray(values) || !Array.isArray(dates) || values.length !== dates.length) {
          return '#ERROR!';
        }
        
        // Use NPV-based approximation
        let rate = 0.1;
        const tolerance = 0.0001;
        const maxIterations = 100;
        
        for (let i = 0; i < maxIterations; i++) {
          const npv = this.getFinancialFunctions().XNPV(rate, values, dates);
          const npvUp = this.getFinancialFunctions().XNPV(rate + 0.001, values, dates);
          const derivative = (npvUp - npv) / 0.001;
          
          const newRate = rate - npv / derivative;
          
          if (Math.abs(newRate - rate) < tolerance) {
            return newRate;
          }
          
          rate = newRate;
          
          // Prevent runaway iterations
          if (rate < -0.99 || rate > 10) {
            return '#ERROR!';
          }
        }
        
        return rate;
      },

      // Straight Line Depreciation
      SLN: (cost, salvage, life) => {
        return (cost - salvage) / life;
      },

      // Double Declining Balance Depreciation
      DDB: (cost, salvage, life, period, factor = 2) => {
        const rate = factor / life;
        let depreciation = 0;
        let bookValue = cost;
        
        for (let i = 1; i <= period; i++) {
          const yearlyDep = Math.min(bookValue * rate, bookValue - salvage);
          if (i === period) {
            depreciation = yearlyDep;
          }
          bookValue -= yearlyDep;
        }
        
        return depreciation;
      },

      // Declining Balance Depreciation
      DB: (cost, salvage, life, period, month = 12) => {
        const rate = 1 - Math.pow(salvage / cost, 1 / life);
        const firstYearRate = rate * month / 12;
        
        if (period === 1) {
          return cost * firstYearRate;
        }
        
        let bookValue = cost * (1 - firstYearRate);
        for (let i = 2; i < period; i++) {
          bookValue *= (1 - rate);
        }
        
        if (period === life + 1) {
          return bookValue * rate * (12 - month) / 12;
        }
        
        return bookValue * rate;
      },

      // Rate calculation
      RATE: (nper, pmt, pv, fv = 0, type = 0, guess = 0.1) => {
        let rate = guess;
        const tolerance = 0.0001;
        const maxIterations = 100;
        
        for (let i = 0; i < maxIterations; i++) {
          const f = this.getFinancialFunctions().PV(rate, nper, pmt, fv, type) + pv;
          
          if (Math.abs(f) < tolerance) {
            return rate;
          }
          
          // Numerical derivative
          const delta = 0.0001;
          const fPrime = (this.getFinancialFunctions().PV(rate + delta, nper, pmt, fv, type) + pv - f) / delta;
          
          rate = rate - f / fPrime;
          
          if (rate < -1 || rate > 10) {
            return '#ERROR!';
          }
        }
        
        return rate;
      },

      // Number of periods
      NPER: (rate, pmt, pv, fv = 0, type = 0) => {
        if (rate === 0) {
          return -(pv + fv) / pmt;
        }
        
        const num = Math.log((pmt * (1 + rate * type) - fv * rate) / (pv * rate + pmt * (1 + rate * type)));
        const den = Math.log(1 + rate);
        
        return num / den;
      },

      // Weighted Average Cost of Capital
      WACC: (equityValue, debtValue, costOfEquity, costOfDebt, taxRate) => {
        const totalValue = equityValue + debtValue;
        const equityWeight = equityValue / totalValue;
        const debtWeight = debtValue / totalValue;
        
        return equityWeight * costOfEquity + debtWeight * costOfDebt * (1 - taxRate);
      },

      // Beta calculation (simplified using correlation and volatility)
      BETA: (stockReturns, marketReturns) => {
        if (!Array.isArray(stockReturns) || !Array.isArray(marketReturns) || 
            stockReturns.length !== marketReturns.length) {
          return '#ERROR!';
        }
        
        const n = stockReturns.length;
        const stockMean = stockReturns.reduce((a, b) => a + b, 0) / n;
        const marketMean = marketReturns.reduce((a, b) => a + b, 0) / n;
        
        let covariance = 0;
        let marketVariance = 0;
        
        for (let i = 0; i < n; i++) {
          const stockDiff = stockReturns[i] - stockMean;
          const marketDiff = marketReturns[i] - marketMean;
          
          covariance += stockDiff * marketDiff;
          marketVariance += marketDiff * marketDiff;
        }
        
        covariance /= (n - 1);
        marketVariance /= (n - 1);
        
        return covariance / marketVariance;
      },

      // Price/Earnings ratio
      PE: (price, earnings) => {
        return earnings !== 0 ? price / earnings : '#DIV/0!';
      },

      // Enterprise Value
      EV: (marketCap, totalDebt, cash) => {
        return marketCap + totalDebt - cash;
      },

      // EBITDA Multiple
      EV_EBITDA: (enterpriseValue, ebitda) => {
        return ebitda !== 0 ? enterpriseValue / ebitda : '#DIV/0!';
      },

      // Revenue Multiple
      EV_REVENUE: (enterpriseValue, revenue) => {
        return revenue !== 0 ? enterpriseValue / revenue : '#DIV/0!';
      },

      // Return on Equity
      ROE: (netIncome, shareholderEquity) => {
        return shareholderEquity !== 0 ? netIncome / shareholderEquity : '#DIV/0!';
      },

      // Return on Assets
      ROA: (netIncome, totalAssets) => {
        return totalAssets !== 0 ? netIncome / totalAssets : '#DIV/0!';
      },

      // Debt to Equity ratio
      DEBT_TO_EQUITY: (totalDebt, shareholderEquity) => {
        return shareholderEquity !== 0 ? totalDebt / shareholderEquity : '#DIV/0!';
      },

      // Current Ratio
      CURRENT_RATIO: (currentAssets, currentLiabilities) => {
        return currentLiabilities !== 0 ? currentAssets / currentLiabilities : '#DIV/0!';
      },

      // Working Capital
      WORKING_CAPITAL: (currentAssets, currentLiabilities) => {
        return currentAssets - currentLiabilities;
      }
    };
  }

  setCellData(cellData) {
    this.cellData = cellData;
  }

  evaluateFormula(formula, cellKey) {
    if (!formula || !formula.startsWith('=')) {
      return formula;
    }

    try {
      const expression = formula.substring(1);
      return this.evaluateExpression(expression, cellKey);
    } catch (error) {
      console.error('Formula evaluation error:', error);
      return '#ERROR!';
    }
  }

  evaluateExpression(expression, cellKey) {
    const cleanExpression = String(expression).trim();

    // Handle spreadsheet functions
    let expanded = this.handleSpreadsheetFunctions(cleanExpression);
    
    // Handle financial functions
    expanded = this.handleFinancialFunctions(expanded);

    // Replace cell references with numeric values
    expanded = this.replaceCellReferences(expanded);

    // Guard against unexpected tokens
    if (!this.safeTokenRegex.test(expanded)) {
      return '#ERROR!';
    }

    try {
      const scope = { ...this.allowedScopeBase };
      const result = this.math.evaluate(expanded, scope);
      return Number.isFinite(result) ? result : '#ERROR!';
    } catch (error) {
      return '#ERROR!';
    }
  }

  handleSpreadsheetFunctions(expression) {
    // Handle SUM function
    expression = expression.replace(/SUM\(([^)]+)\)/g, (match, range) => {
      const cells = this.parseRange(range);
      const sum = cells.reduce((acc, cell) => {
        const value = this.getCellValue(cell);
        return acc + (isNaN(value) ? 0 : parseFloat(value));
      }, 0);
      return sum;
    });

    // Handle AVERAGE function
    expression = expression.replace(/AVERAGE\(([^)]+)\)/g, (match, range) => {
      const cells = this.parseRange(range);
      const values = cells.map(cell => this.getCellValue(cell)).filter(val => !isNaN(val));
      const sum = values.reduce((acc, val) => acc + parseFloat(val), 0);
      return values.length > 0 ? sum / values.length : 0;
    });

    // Handle MEDIAN function
    expression = expression.replace(/MEDIAN\(([^)]+)\)/g, (match, range) => {
      const cells = this.parseRange(range);
      const values = cells.map(cell => this.getCellValue(cell))
        .filter(val => !isNaN(val))
        .map(val => parseFloat(val))
        .sort((a, b) => a - b);
      
      if (values.length === 0) return 0;
      const mid = Math.floor(values.length / 2);
      return values.length % 2 === 0 ? (values[mid - 1] + values[mid]) / 2 : values[mid];
    });

    // Handle COUNT function
    expression = expression.replace(/COUNT\(([^)]+)\)/g, (match, range) => {
      const cells = this.parseRange(range);
      return cells.filter(cell => !isNaN(this.getCellValue(cell))).length;
    });

    // Handle MIN function
    expression = expression.replace(/MIN\(([^)]+)\)/g, (match, range) => {
      const cells = this.parseRange(range);
      const values = cells.map(cell => this.getCellValue(cell)).filter(val => !isNaN(val));
      return values.length > 0 ? Math.min(...values) : 0;
    });

    // Handle MAX function
    expression = expression.replace(/MAX\(([^)]+)\)/g, (match, range) => {
      const cells = this.parseRange(range);
      const values = cells.map(cell => this.getCellValue(cell)).filter(val => !isNaN(val));
      return values.length > 0 ? Math.max(...values) : 0;
    });

    return expression;
  }

  handleFinancialFunctions(expression) {
    // NPV function with range support
    expression = expression.replace(/NPV\(([^,]+),([^)]+)\)/g, (match, rate, cashFlowRange) => {
      const rateValue = parseFloat(rate);
      const cells = this.parseRange(cashFlowRange);
      const cashFlows = cells.map(cell => parseFloat(this.getCellValue(cell)) || 0);
      
      return this.getFinancialFunctions().NPV(rateValue, cashFlows);
    });

    // IRR function with range support
    expression = expression.replace(/IRR\(([^)]+)\)/g, (match, cashFlowRange) => {
      const cells = this.parseRange(cashFlowRange);
      const cashFlows = cells.map(cell => parseFloat(this.getCellValue(cell)) || 0);
      
      return this.getFinancialFunctions().IRR(cashFlows);
    });

    return expression;
  }

  replaceCellReferences(expr) {
    return expr.replace(this.cellRefRegex, (cellRef) => {
      const cellValue = this.getCellValue(cellRef);
      const n = Number(cellValue);
      return Number.isFinite(n) ? String(n) : '0';
    });
  }

  parseRange(range) {
    if (!range) return [];
    const trimmed = String(range).trim();
    
    // Handle range like A1:B5
    const rangeMatch = trimmed.match(/([A-Z]+)(\d+):([A-Z]+)(\d+)/i);
    if (rangeMatch) {
      const [, startCol, startRow, endCol, endRow] = rangeMatch;
      const cells = [];
      const startColNum = this.columnToNumber(startCol.toUpperCase());
      const endColNum = this.columnToNumber(endCol.toUpperCase());
      const sRow = parseInt(startRow, 10);
      const eRow = parseInt(endRow, 10);
      
      for (let col = Math.min(startColNum, endColNum); col <= Math.max(startColNum, endColNum); col++) {
        for (let row = Math.min(sRow, eRow); row <= Math.max(sRow, eRow); row++) {
          cells.push(this.numberToColumn(col) + row);
        }
      }
      return cells;
    }

    // Handle comma-separated cells like A1,B2,C3
    const parts = trimmed.split(',').map(s => s.trim()).filter(Boolean);
    return parts.length > 1 ? parts : [trimmed];
  }

  columnToNumber(column) {
    let result = 0;
    for (let i = 0; i < column.length; i++) {
      result = result * 26 + (column.charCodeAt(i) - 64);
    }
    return result - 1;
  }

  numberToColumn(num) {
    let result = '';
    while (num >= 0) {
      result = String.fromCharCode(65 + (num % 26)) + result;
      num = Math.floor(num / 26) - 1;
    }
    return result;
  }

  getCellValue(cellKey) {
    const cellData = this.cellData[cellKey];
    if (!cellData) return 0;

    const raw = cellData.value ?? '';
    const value = String(raw).trim();

    // Avoid recursion for formulas
    if (value.startsWith('=')) {
      return 0;
    }

    const num = parseFloat(value);
    return Number.isFinite(num) ? num : 0;
  }

  // Evaluate all formulas in the grid
  evaluateAllFormulas(cellData) {
    this.setCellData(cellData);
    const evaluatedData = {};
    
    for (const [cellKey, cell] of Object.entries(cellData)) {
      if (cell.value && cell.value.startsWith('=')) {
        evaluatedData[cellKey] = {
          ...cell,
          displayValue: this.evaluateFormula(cell.value, cellKey)
        };
      } else {
        evaluatedData[cellKey] = {
          ...cell,
          displayValue: cell.value
        };
      }
    }
    
    return evaluatedData;
  }

  // Get list of available functions for UI
  getAvailableFunctions() {
    return {
      'Financial': [
        { name: 'NPV', syntax: 'NPV(rate, cashflows)', description: 'Net Present Value' },
        { name: 'IRR', syntax: 'IRR(cashflows)', description: 'Internal Rate of Return' },
        { name: 'PV', syntax: 'PV(rate, nper, pmt, fv, type)', description: 'Present Value' },
        { name: 'FV', syntax: 'FV(rate, nper, pmt, pv, type)', description: 'Future Value' },
        { name: 'PMT', syntax: 'PMT(rate, nper, pv, fv, type)', description: 'Payment' },
        { name: 'XNPV', syntax: 'XNPV(rate, values, dates)', description: 'Net Present Value (irregular periods)' },
        { name: 'XIRR', syntax: 'XIRR(values, dates)', description: 'Internal Rate of Return (irregular periods)' },
        { name: 'WACC', syntax: 'WACC(eqValue, debtValue, costEq, costDebt, taxRate)', description: 'Weighted Average Cost of Capital' },
        { name: 'BETA', syntax: 'BETA(stockReturns, marketReturns)', description: 'Beta coefficient' }
      ],
      'Depreciation': [
        { name: 'SLN', syntax: 'SLN(cost, salvage, life)', description: 'Straight Line Depreciation' },
        { name: 'DDB', syntax: 'DDB(cost, salvage, life, period, factor)', description: 'Double Declining Balance' },
        { name: 'DB', syntax: 'DB(cost, salvage, life, period, month)', description: 'Declining Balance' }
      ],
      'Ratios': [
        { name: 'PE', syntax: 'PE(price, earnings)', description: 'Price/Earnings Ratio' },
        { name: 'EV_EBITDA', syntax: 'EV_EBITDA(ev, ebitda)', description: 'Enterprise Value / EBITDA' },
        { name: 'ROE', syntax: 'ROE(netIncome, equity)', description: 'Return on Equity' },
        { name: 'ROA', syntax: 'ROA(netIncome, assets)', description: 'Return on Assets' },
        { name: 'CURRENT_RATIO', syntax: 'CURRENT_RATIO(currentAssets, currentLiab)', description: 'Current Ratio' }
      ],
      'Statistical': [
        { name: 'SUM', syntax: 'SUM(range)', description: 'Sum of values' },
        { name: 'AVERAGE', syntax: 'AVERAGE(range)', description: 'Average of values' },
        { name: 'MEDIAN', syntax: 'MEDIAN(range)', description: 'Median of values' },
        { name: 'COUNT', syntax: 'COUNT(range)', description: 'Count of numeric values' },
        { name: 'MIN', syntax: 'MIN(range)', description: 'Minimum value' },
        { name: 'MAX', syntax: 'MAX(range)', description: 'Maximum value' }
      ]
    };
  }
}

// Create enhanced singleton instance
export const enhancedFormulaEvaluator = new EnhancedFormulaEvaluator();