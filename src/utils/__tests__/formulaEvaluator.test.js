import { FormulaEvaluator } from '../formulaEvaluator';

describe('FormulaEvaluator (safe mathjs)', () => {
  let evaluator;

  beforeEach(() => {
    evaluator = new FormulaEvaluator();
  });

  test('returns literal when not a formula', () => {
    expect(evaluator.evaluateFormula('123', 'A1')).toBe('123');
  });

  test('basic arithmetic', () => {
    expect(evaluator.evaluateFormula('=1+2*3', 'A1')).toBe(7);
    expect(evaluator.evaluateFormula('=(10-4)/3', 'A1')).toBeCloseTo(2, 5);
  });

  test('cell references', () => {
    evaluator.setCellData({
      A1: { value: '2' },
      B2: { value: '3' }
    });
    expect(evaluator.evaluateFormula('=A1+B2*2', 'C3')).toBe(8);
  });

  test('SUM over range', () => {
    evaluator.setCellData({
      A1: { value: '1' },
      A2: { value: '2' },
      A3: { value: '3' }
    });
    expect(evaluator.evaluateFormula('=SUM(A1:A3)', 'B1')).toBe(6);
  });

  test('AVERAGE over range', () => {
    evaluator.setCellData({
      A1: { value: '1' },
      A2: { value: '2' },
      A3: { value: '3' }
    });
    expect(evaluator.evaluateFormula('=AVERAGE(A1:A3)', 'B1')).toBe(2);
  });

  test('MEDIAN over range (odd)', () => {
    evaluator.setCellData({
      A1: { value: '1' },
      A2: { value: '5' },
      A3: { value: '3' }
    });
    expect(evaluator.evaluateFormula('=MEDIAN(A1:A3)', 'B1')).toBe(3);
  });

  test('MEDIAN over range (even)', () => {
    evaluator.setCellData({
      A1: { value: '1' },
      A2: { value: '5' },
      A3: { value: '3' },
      A4: { value: '9' }
    });
    expect(evaluator.evaluateFormula('=MEDIAN(A1:A4)', 'B1')).toBe(4);
  });

  test('comma-separated references in SUM', () => {
    evaluator.setCellData({
      A1: { value: '2' },
      B2: { value: '3' },
      C3: { value: '4' }
    });
    expect(evaluator.evaluateFormula('=SUM(A1,B2,C3)', 'D4')).toBe(9);
  });

  test('malicious payload should be blocked', () => {
    // Should not allow identifiers outside whitelist; returns #ERROR!
    expect(evaluator.evaluateFormula(`=constructor.constructor("return process")()`, 'A1')).toBe('#ERROR!');
  });
});
