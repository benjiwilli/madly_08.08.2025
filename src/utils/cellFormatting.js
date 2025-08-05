/**
 * Advanced cell formatting utilities for financial modeling
 * Provides comprehensive formatting options for numbers, currencies, dates, and custom styles
 */

export const CellFormats = {
  // Number formats
  GENERAL: 'general',
  NUMBER: 'number',
  CURRENCY: 'currency',
  PERCENTAGE: 'percentage',
  ACCOUNTING: 'accounting',
  DATE: 'date',
  TIME: 'time',
  FRACTION: 'fraction',
  SCIENTIFIC: 'scientific',
  TEXT: 'text',
  
  // Financial-specific formats
  BASIS_POINTS: 'basis_points',
  THOUSANDS: 'thousands',
  MILLIONS: 'millions',
  BILLIONS: 'billions'
};

export const CurrencySymbols = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  JPY: '¥',
  CNY: '¥',
  CAD: 'C$',
  AUD: 'A$',
  CHF: 'CHF',
  SEK: 'kr',
  NOK: 'kr'
};

export class CellFormatter {
  constructor() {
    this.defaultLocale = 'en-US';
  }

  /**
   * Format a value based on the specified format type and options
   */
  formatValue(value, formatType, options = {}) {
    if (value === null || value === undefined || value === '') {
      return '';
    }

    // Handle error values
    if (typeof value === 'string' && value.startsWith('#')) {
      return value;
    }

    const numericValue = this.parseNumericValue(value);
    
    switch (formatType) {
      case CellFormats.GENERAL:
        return this.formatGeneral(value, options);
      case CellFormats.NUMBER:
        return this.formatNumber(numericValue, options);
      case CellFormats.CURRENCY:
        return this.formatCurrency(numericValue, options);
      case CellFormats.PERCENTAGE:
        return this.formatPercentage(numericValue, options);
      case CellFormats.ACCOUNTING:
        return this.formatAccounting(numericValue, options);
      case CellFormats.DATE:
        return this.formatDate(value, options);
      case CellFormats.TIME:
        return this.formatTime(value, options);
      case CellFormats.FRACTION:
        return this.formatFraction(numericValue, options);
      case CellFormats.SCIENTIFIC:
        return this.formatScientific(numericValue, options);
      case CellFormats.TEXT:
        return this.formatText(value, options);
      case CellFormats.BASIS_POINTS:
        return this.formatBasisPoints(numericValue, options);
      case CellFormats.THOUSANDS:
        return this.formatThousands(numericValue, options);
      case CellFormats.MILLIONS:
        return this.formatMillions(numericValue, options);
      case CellFormats.BILLIONS:
        return this.formatBillions(numericValue, options);
      default:
        return String(value);
    }
  }

  parseNumericValue(value) {
    if (typeof value === 'number') {
      return value;
    }
    
    if (typeof value === 'string') {
      // Remove formatting characters
      const cleaned = value.replace(/[$,€£¥%\s]/g, '');
      const parsed = parseFloat(cleaned);
      return isNaN(parsed) ? 0 : parsed;
    }
    
    return 0;
  }

  formatGeneral(value, options) {
    const numericValue = this.parseNumericValue(value);
    
    if (isNaN(numericValue)) {
      return String(value);
    }
    
    // Auto-detect best format
    if (Math.abs(numericValue) >= 1000000000) {
      return this.formatBillions(numericValue, options);
    } else if (Math.abs(numericValue) >= 1000000) {
      return this.formatMillions(numericValue, options);
    } else if (Math.abs(numericValue) >= 1000) {
      return this.formatThousands(numericValue, options);
    } else {
      return this.formatNumber(numericValue, { decimals: 2, ...options });
    }
  }

  formatNumber(value, options = {}) {
    const {
      decimals = 2,
      thousandsSeparator = true,
      negativeStyle = 'minus', // 'minus', 'parentheses', 'red'
      locale = this.defaultLocale
    } = options;

    if (isNaN(value)) return '';

    const formatter = new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: thousandsSeparator
    });

    let formatted = formatter.format(Math.abs(value));

    if (value < 0) {
      switch (negativeStyle) {
        case 'parentheses':
          formatted = `(${formatted})`;
          break;
        case 'red':
          formatted = `-${formatted}`;
          break;
        default:
          formatted = `-${formatted}`;
      }
    }

    return formatted;
  }

  formatCurrency(value, options = {}) {
    const {
      currency = 'USD',
      symbol = CurrencySymbols[currency] || '$',
      decimals = 2,
      thousandsSeparator = true,
      negativeStyle = 'minus',
      locale = this.defaultLocale
    } = options;

    if (isNaN(value)) return '';

    const formatter = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: thousandsSeparator
    });

    let formatted = formatter.format(Math.abs(value));

    if (value < 0) {
      switch (negativeStyle) {
        case 'parentheses':
          formatted = `(${formatted})`;
          break;
        default:
          formatted = `-${formatted}`;
      }
    }

    return formatted;
  }

  formatPercentage(value, options = {}) {
    const {
      decimals = 2,
      multiply = true, // If true, multiply by 100 (0.15 -> 15%)
      locale = this.defaultLocale
    } = options;

    if (isNaN(value)) return '';

    const displayValue = multiply ? value * 100 : value;

    const formatter = new Intl.NumberFormat(locale, {
      style: 'percent',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });

    return formatter.format(multiply ? value : value / 100);
  }

  formatAccounting(value, options = {}) {
    const {
      currency = 'USD',
      decimals = 2,
      locale = this.defaultLocale
    } = options;

    if (isNaN(value)) return '';

    const formatter = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: true
    });

    if (value < 0) {
      return `(${formatter.format(Math.abs(value))})`;
    } else if (value === 0) {
      return '-';
    } else {
      return formatter.format(value);
    }
  }

  formatDate(value, options = {}) {
    const {
      format = 'short', // 'short', 'medium', 'long', 'full', 'custom'
      customFormat = null,
      locale = this.defaultLocale
    } = options;

    let date;
    if (value instanceof Date) {
      date = value;
    } else if (typeof value === 'string' || typeof value === 'number') {
      date = new Date(value);
    } else {
      return String(value);
    }

    if (isNaN(date.getTime())) {
      return String(value);
    }

    if (customFormat) {
      return this.formatCustomDate(date, customFormat);
    }

    const formatter = new Intl.DateTimeFormat(locale, {
      dateStyle: format
    });

    return formatter.format(date);
  }

  formatCustomDate(date, format) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();

    return format
      .replace('YYYY', year.toString())
      .replace('YY', year.toString().slice(-2))
      .replace('MM', month.toString().padStart(2, '0'))
      .replace('M', month.toString())
      .replace('DD', day.toString().padStart(2, '0'))
      .replace('D', day.toString());
  }

  formatTime(value, options = {}) {
    const {
      format = 'short',
      locale = this.defaultLocale
    } = options;

    let date;
    if (value instanceof Date) {
      date = value;
    } else if (typeof value === 'string' || typeof value === 'number') {
      date = new Date(value);
    } else {
      return String(value);
    }

    if (isNaN(date.getTime())) {
      return String(value);
    }

    const formatter = new Intl.DateTimeFormat(locale, {
      timeStyle: format
    });

    return formatter.format(date);
  }

  formatFraction(value, options = {}) {
    const { denominator = 16 } = options;

    if (isNaN(value)) return '';

    const wholePart = Math.floor(Math.abs(value));
    const fractionalPart = Math.abs(value) - wholePart;
    
    if (fractionalPart === 0) {
      return value < 0 ? `-${wholePart}` : `${wholePart}`;
    }

    const numerator = Math.round(fractionalPart * denominator);
    
    if (numerator === 0) {
      return value < 0 ? `-${wholePart}` : `${wholePart}`;
    }

    if (numerator === denominator) {
      return value < 0 ? `-${wholePart + 1}` : `${wholePart + 1}`;
    }

    // Simplify fraction
    const gcd = this.greatestCommonDivisor(numerator, denominator);
    const simplifiedNum = numerator / gcd;
    const simplifiedDen = denominator / gcd;

    const sign = value < 0 ? '-' : '';
    
    if (wholePart === 0) {
      return `${sign}${simplifiedNum}/${simplifiedDen}`;
    } else {
      return `${sign}${wholePart} ${simplifiedNum}/${simplifiedDen}`;
    }
  }

  greatestCommonDivisor(a, b) {
    return b === 0 ? a : this.greatestCommonDivisor(b, a % b);
  }

  formatScientific(value, options = {}) {
    const { decimals = 2 } = options;

    if (isNaN(value)) return '';

    return value.toExponential(decimals);
  }

  formatText(value, options = {}) {
    const {
      case: textCase = 'none', // 'upper', 'lower', 'title', 'none'
      prefix = '',
      suffix = ''
    } = options;

    let text = String(value);

    switch (textCase) {
      case 'upper':
        text = text.toUpperCase();
        break;
      case 'lower':
        text = text.toLowerCase();
        break;
      case 'title':
        text = text.replace(/\w\S*/g, (txt) => 
          txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
        );
        break;
    }

    return `${prefix}${text}${suffix}`;
  }

  formatBasisPoints(value, options = {}) {
    const { decimals = 0 } = options;

    if (isNaN(value)) return '';

    const bpsValue = value * 10000;
    
    return `${this.formatNumber(bpsValue, { decimals, ...options })} bps`;
  }

  formatThousands(value, options = {}) {
    const { decimals = 1, suffix = 'K' } = options;

    if (isNaN(value)) return '';

    const thousands = value / 1000;
    
    return `${this.formatNumber(thousands, { decimals, ...options })}${suffix}`;
  }

  formatMillions(value, options = {}) {
    const { decimals = 1, suffix = 'M' } = options;

    if (isNaN(value)) return '';

    const millions = value / 1000000;
    
    return `${this.formatNumber(millions, { decimals, ...options })}${suffix}`;
  }

  formatBillions(value, options = {}) {
    const { decimals = 1, suffix = 'B' } = options;

    if (isNaN(value)) return '';

    const billions = value / 1000000000;
    
    return `${this.formatNumber(billions, { decimals, ...options })}${suffix}`;
  }

  /**
   * Get predefined format options for common financial formats
   */
  getPresetFormats() {
    return {
      'General': {
        type: CellFormats.GENERAL,
        name: 'General',
        example: '1234.56'
      },
      'Number': {
        type: CellFormats.NUMBER,
        name: 'Number',
        example: '1,234.56',
        options: { decimals: 2, thousandsSeparator: true }
      },
      'Currency': {
        type: CellFormats.CURRENCY,
        name: 'Currency',
        example: '$1,234.56',
        options: { currency: 'USD', decimals: 2 }
      },
      'Accounting': {
        type: CellFormats.ACCOUNTING,
        name: 'Accounting',
        example: '$ 1,234.56',
        options: { currency: 'USD', decimals: 2 }
      },
      'Percentage': {
        type: CellFormats.PERCENTAGE,
        name: 'Percentage',
        example: '12.35%',
        options: { decimals: 2, multiply: true }
      },
      'Thousands': {
        type: CellFormats.THOUSANDS,
        name: 'Thousands',
        example: '1.2K',
        options: { decimals: 1 }
      },
      'Millions': {
        type: CellFormats.MILLIONS,
        name: 'Millions',
        example: '1.2M',
        options: { decimals: 1 }
      },
      'Billions': {
        type: CellFormats.BILLIONS,
        name: 'Billions',
        example: '1.2B',
        options: { decimals: 1 }
      },
      'Basis Points': {
        type: CellFormats.BASIS_POINTS,
        name: 'Basis Points',
        example: '123 bps',
        options: { decimals: 0 }
      },
      'Date Short': {
        type: CellFormats.DATE,
        name: 'Date (Short)',
        example: '12/31/2024',
        options: { format: 'short' }
      },
      'Date Long': {
        type: CellFormats.DATE,
        name: 'Date (Long)',
        example: 'December 31, 2024',
        options: { format: 'long' }
      }
    };
  }

  /**
   * Parse format string and apply to value
   */
  parseAndApplyFormat(value, formatString) {
    // Simple format string parser for Excel-like format codes
    if (!formatString) {
      return this.formatValue(value, CellFormats.GENERAL);
    }

    // Handle common Excel format patterns
    if (formatString.includes('$')) {
      return this.formatValue(value, CellFormats.CURRENCY);
    } else if (formatString.includes('%')) {
      return this.formatValue(value, CellFormats.PERCENTAGE);
    } else if (formatString.includes('M/D/YYYY')) {
      return this.formatValue(value, CellFormats.DATE);
    } else if (formatString.includes('#,##0')) {
      return this.formatValue(value, CellFormats.NUMBER, { thousandsSeparator: true });
    }

    return this.formatValue(value, CellFormats.GENERAL);
  }
}

// Conditional formatting rules
export class ConditionalFormatter {
  constructor() {
    this.rules = [];
  }

  addRule(condition, style) {
    this.rules.push({ condition, style });
  }

  removeRule(index) {
    this.rules.splice(index, 1);
  }

  evaluateCell(value, cellRef) {
    for (const rule of this.rules) {
      if (this.evaluateCondition(rule.condition, value, cellRef)) {
        return rule.style;
      }
    }
    return null;
  }

  evaluateCondition(condition, value, cellRef) {
    const { type, operator, value1, value2 } = condition;

    switch (type) {
      case 'cellValue':
        return this.evaluateValueCondition(operator, value, value1, value2);
      case 'formula':
        // Would need formula evaluator integration
        return false;
      case 'colorScale':
      case 'dataBar':
      case 'iconSet':
        // These would need range-based evaluation
        return false;
      default:
        return false;
    }
  }

  evaluateValueCondition(operator, cellValue, value1, value2) {
    const numCellValue = parseFloat(cellValue);
    const numValue1 = parseFloat(value1);
    const numValue2 = parseFloat(value2);

    switch (operator) {
      case 'greaterThan':
        return numCellValue > numValue1;
      case 'lessThan':
        return numCellValue < numValue1;
      case 'between':
        return numCellValue >= numValue1 && numCellValue <= numValue2;
      case 'equal':
        return cellValue === value1;
      case 'notEqual':
        return cellValue !== value1;
      case 'greaterThanOrEqual':
        return numCellValue >= numValue1;
      case 'lessThanOrEqual':
        return numCellValue <= numValue1;
      case 'top10':
        // Would need range-based evaluation
        return false;
      case 'bottom10':
        // Would need range-based evaluation
        return false;
      default:
        return false;
    }
  }

  getDefaultStyles() {
    return {
      positive: { backgroundColor: '#d4edda', color: '#155724' },
      negative: { backgroundColor: '#f8d7da', color: '#721c24' },
      warning: { backgroundColor: '#fff3cd', color: '#856404' },
      highlight: { backgroundColor: '#d1ecf1', color: '#0c5460' }
    };
  }
}

// Create singleton instances
export const cellFormatter = new CellFormatter();
export const conditionalFormatter = new ConditionalFormatter();