import React, { useState, useRef, useEffect } from 'react';

import Button from '../../../components/ui/Button';
import FunctionBrowser from './FunctionBrowser';
import { enhancedFormulaEvaluator } from '../../../utils/enhancedFormulaEvaluator';

const FormulaBar = ({ activeCell, formula, onFormulaChange, onFormulaSubmit, onFormulaCancel }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [localFormula, setLocalFormula] = useState(formula || '');
  const [isFunctionBrowserOpen, setIsFunctionBrowserOpen] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    setLocalFormula(formula || '');
  }, [formula]);

  const handleStartEdit = () => {
    setIsEditing(true);
    setTimeout(() => {
      if (inputRef?.current) {
        inputRef?.current?.focus();
        inputRef?.current?.setSelectionRange(localFormula?.length, localFormula?.length);
      }
    }, 0);
  };

  const handleSubmit = () => {
    setIsEditing(false);
    onFormulaSubmit(localFormula);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setLocalFormula(formula || '');
    onFormulaCancel();
  };

  const handleKeyDown = (e) => {
    if (e?.key === 'Enter') {
      e?.preventDefault();
      handleSubmit();
    } else if (e?.key === 'Escape') {
      e?.preventDefault();
      handleCancel();
    }
  };

  const handleInputChange = (e) => {
    const value = e?.target?.value;
    setLocalFormula(value);
    onFormulaChange(value);
  };

  const formatCellReference = (cell) => {
    if (!cell) return 'A1';
    return `${cell?.column}${cell?.row}`;
  };

  const handleInsertFunction = (selectedFunction) => {
    const cursorPos = inputRef.current?.selectionStart || localFormula.length;
    const beforeCursor = localFormula.substring(0, cursorPos);
    const afterCursor = localFormula.substring(cursorPos);
    
    // Insert function with basic syntax
    let functionText = selectedFunction.name + '(';
    
    // Add placeholder parameters for common functions
    const parameterPlaceholders = {
      'NPV': 'rate, cashflows',
      'IRR': 'cashflows',
      'PV': 'rate, nper, pmt',
      'FV': 'rate, nper, pmt',
      'PMT': 'rate, nper, pv',
      'SUM': 'range',
      'AVERAGE': 'range',
      'WACC': 'eqValue, debtValue, costEq, costDebt, taxRate'
    };
    
    if (parameterPlaceholders[selectedFunction.name]) {
      functionText += parameterPlaceholders[selectedFunction.name];
    }
    
    functionText += ')';
    
    const newFormula = beforeCursor + functionText + afterCursor;
    setLocalFormula(newFormula);
    onFormulaChange(newFormula);
    
    // Focus input and position cursor
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
        const newCursorPos = cursorPos + selectedFunction.name.length + 1;
        inputRef.current.setSelectionRange(newCursorPos, newCursorPos + (parameterPlaceholders[selectedFunction.name]?.length || 0));
      }
    }, 0);
  };

  const validateFormula = (formula) => {
    if (!formula) return { isValid: true, error: null };
    
    // Basic formula validation
    if (formula?.startsWith('=')) {
      // Check for balanced parentheses
      const openParens = (formula?.match(/\(/g) || [])?.length;
      const closeParens = (formula?.match(/\)/g) || [])?.length;
      
      if (openParens !== closeParens) {
        return { isValid: false, error: 'Unbalanced parentheses' };
      }
      
      // Check for common formula errors
      if (formula?.includes('//') || formula?.includes('**')) {
        return { isValid: false, error: 'Invalid operator' };
      }

      // Enhanced validation using the formula evaluator
      try {
        const result = enhancedFormulaEvaluator.evaluateFormula(formula, 'TEMP');
        if (result === '#ERROR!') {
          return { isValid: false, error: 'Invalid formula syntax' };
        }
      } catch (error) {
        return { isValid: false, error: 'Formula evaluation error' };
      }
    }
    
    return { isValid: true, error: null };
  };

  const getSuggestions = (formula) => {
    if (!formula || !formula.startsWith('=')) return [];
    
    const lastWord = formula.split(/[^A-Z_]/).pop();
    if (!lastWord || lastWord.length < 2) return [];
    
    const allFunctions = enhancedFormulaEvaluator.getAvailableFunctions();
    const suggestions = [];
    
    Object.values(allFunctions).forEach(category => {
      category.forEach(func => {
        if (func.name.toLowerCase().startsWith(lastWord.toLowerCase())) {
          suggestions.push(func);
        }
      });
    });
    
    return suggestions.slice(0, 5); // Limit to 5 suggestions
  };

  const validation = validateFormula(localFormula);

  return (
    <div className="bg-card border-b border-border px-4 py-2">
      <div className="flex items-center space-x-4">
        {/* Cell Reference */}
        <div className="flex items-center space-x-2">
          <div className="w-20 px-3 py-1.5 bg-muted rounded border text-sm font-mono text-center">
            {formatCellReference(activeCell)}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleStartEdit}
            iconName="Edit3"
            iconSize={14}
            className="text-muted-foreground hover:text-foreground"
          />
        </div>

        {/* Formula Input */}
        <div className="flex-1 flex items-center space-x-2">
          <div className="flex-1 relative">
            {isEditing ? (
              <input
                ref={inputRef}
                type="text"
                value={localFormula}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                onBlur={handleSubmit}
                className={`w-full px-3 py-1.5 border rounded font-mono text-sm transition-smooth ${
                  validation?.isValid
                    ? 'border-border focus:border-primary focus:ring-1 focus:ring-primary' :'border-destructive focus:border-destructive focus:ring-1 focus:ring-destructive'
                } bg-background text-foreground`}
                placeholder="Enter formula or value..."
              />
            ) : (
              <div
                onClick={handleStartEdit}
                className="w-full px-3 py-1.5 border border-border rounded font-mono text-sm bg-background text-foreground cursor-text hover:border-muted-foreground transition-smooth min-h-[34px] flex items-center"
              >
                {localFormula || (
                  <span className="text-muted-foreground">Click to enter formula...</span>
                )}
              </div>
            )}
            
            {/* Error Message */}
            {!validation?.isValid && (
              <div className="absolute top-full left-0 mt-1 px-2 py-1 bg-destructive text-destructive-foreground text-xs rounded shadow-lg z-10">
                {validation?.error}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          {isEditing && (
            <div className="flex items-center space-x-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleSubmit}
                disabled={!validation?.isValid}
                iconName="Check"
                iconSize={14}
                className="text-success hover:text-success"
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={handleCancel}
                iconName="X"
                iconSize={14}
                className="text-muted-foreground hover:text-destructive"
              />
            </div>
          )}
        </div>

        {/* Function Helper */}
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            iconName="Calculator"
            iconPosition="left"
            iconSize={14}
            className="text-xs"
            onClick={() => setIsFunctionBrowserOpen(true)}
          >
            fx
          </Button>
          <Button
            variant="ghost"
            size="icon"
            iconName="HelpCircle"
            iconSize={14}
            className="text-muted-foreground hover:text-foreground"
            title="Formula Help"
          />
        </div>
      </div>

      {/* Function Browser */}
      <FunctionBrowser
        isOpen={isFunctionBrowserOpen}
        onClose={() => setIsFunctionBrowserOpen(false)}
        onInsertFunction={handleInsertFunction}
      />
    </div>
  );
};

export default FormulaBar;