import { create, all } from 'mathjs';

// Basic formula evaluator for spreadsheet calculations
export class FormulaEvaluator {
  constructor() {
    this.cellData = {};
    // Initialize mathjs with predictable, number-only behavior
    this.math = create(all, {
      matrix: 'Array',
      number: 'number',
      predictable: true
    });

    // Whitelisted functions/constants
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
      tan: Math.tan
    };

    this.cellRefRegex = /[A-Z]+[0-9]+/g;
    this.safeTokenRegex = /^[0-9+\-*/()., \t\r\nA-Z]+$/;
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

    // Expand supported spreadsheet functions over ranges to numeric values
    let expanded = this.handleFunctions(cleanExpression);

    // Replace cell references with numeric values
    expanded = this.replaceCellReferences(expanded);

    // Guard against unexpected tokens post-expansion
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

  replaceCellReferences(expr) {
    return expr.replace(this.cellRefRegex, (cellRef) => {
      const cellValue = this.getCellValue(cellRef);
      const n = Number(cellValue);
      return Number.isFinite(n) ? String(n) : '0';
    });
  }

  handleFunctions(expression) {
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

    // Handle MEDIAN function (simplified)
    expression = expression.replace(/MEDIAN\(([^)]+)\)/g, (match, range) => {
      const cells = this.parseRange(range);
      const values = cells.map(cell => this.getCellValue(cell)).filter(val => !isNaN(val)).sort((a, b) => a - b);
      if (values.length === 0) return 0;
      const mid = Math.floor(values.length / 2);
      return values.length % 2 === 0 ? (values[mid - 1] + values[mid]) / 2 : values[mid];
    });

    return expression;
  }

  parseRange(range) {
    // Normalize and handle simple ranges like A1:B5
    if (!range) return [];
    const trimmed = String(range).trim();
    const match = trimmed.match(/([A-Z]+)(\d+):([A-Z]+)(\d+)/i);
    if (match) {
      const [, startCol, startRow, endCol, endRow] = match;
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

    // Handle single cell reference or comma-separated list like A1,B2,C3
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

    // If it's a formula, avoid recursion by short-circuiting to 0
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
}

// Create a singleton instance
export const formulaEvaluator = new FormulaEvaluator();
