import React, { useState, useMemo } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { enhancedFormulaEvaluator } from '../../../utils/enhancedFormulaEvaluator';

const FunctionBrowser = ({ isOpen, onClose, onInsertFunction }) => {
  const [activeCategory, setActiveCategory] = useState('Financial');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFunction, setSelectedFunction] = useState(null);

  const availableFunctions = useMemo(() => {
    return enhancedFormulaEvaluator.getAvailableFunctions();
  }, []);

  const categories = Object.keys(availableFunctions);

  const filteredFunctions = useMemo(() => {
    const functions = availableFunctions[activeCategory] || [];
    if (!searchTerm) return functions;
    
    return functions.filter(func => 
      func.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      func.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [availableFunctions, activeCategory, searchTerm]);

  const handleFunctionSelect = (func) => {
    setSelectedFunction(func);
  };

  const handleInsertFunction = () => {
    if (selectedFunction) {
      onInsertFunction(selectedFunction);
      onClose();
    }
  };

  const getExampleUsage = (func) => {
    const examples = {
      'NPV': 'NPV(0.10, B2:B6)',
      'IRR': 'IRR(A1:A5)',
      'PV': 'PV(0.08, 30, 1000, 0, 1)',
      'FV': 'FV(0.06, 20, 500, 10000)',
      'PMT': 'PMT(0.05/12, 360, 200000)',
      'WACC': 'WACC(500, 200, 0.12, 0.06, 0.25)',
      'SUM': 'SUM(A1:A10)',
      'AVERAGE': 'AVERAGE(B1:B20)',
      'PE': 'PE(C5, D5)',
      'ROE': 'ROE(E10, F10)'
    };
    
    return examples[func.name] || func.syntax;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-lg shadow-elevated max-w-4xl w-full max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Function Library</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Comprehensive financial and statistical functions for your models
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            iconName="X"
            iconSize={16}
            className="text-muted-foreground hover:text-foreground"
          />
        </div>

        <div className="flex h-[60vh]">
          {/* Category Sidebar */}
          <div className="w-48 border-r border-border p-4">
            {/* Search */}
            <div className="mb-4">
              <div className="relative">
                <Icon name="Search" size={14} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search functions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 border border-border rounded-lg text-sm bg-background"
                />
              </div>
            </div>

            {/* Categories */}
            <div className="space-y-1">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`w-full text-left p-2 rounded-lg text-sm transition-smooth ${
                    activeCategory === category
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Functions List */}
          <div className="flex-1 flex">
            <div className="w-1/2 p-4 overflow-y-auto border-r border-border">
              <h3 className="text-lg font-semibold mb-4">{activeCategory} Functions</h3>
              <div className="space-y-2">
                {filteredFunctions.map((func, index) => (
                  <div
                    key={index}
                    onClick={() => handleFunctionSelect(func)}
                    className={`p-3 rounded-lg border cursor-pointer transition-smooth ${
                      selectedFunction?.name === func.name
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-muted-foreground hover:bg-muted/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono font-semibold text-primary">{func.name}</span>
                      <Icon name="Info" size={14} className="text-muted-foreground" />
                    </div>
                    <p className="text-sm text-muted-foreground">{func.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Function Details */}
            <div className="w-1/2 p-4">
              {selectedFunction ? (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">{selectedFunction.name}</h3>
                    <p className="text-muted-foreground">{selectedFunction.description}</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-2">Syntax</h4>
                    <div className="bg-muted p-3 rounded-lg font-mono text-sm">
                      {selectedFunction.syntax}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-2">Example</h4>
                    <div className="bg-muted p-3 rounded-lg">
                      <code className="text-sm text-primary">
                        ={getExampleUsage(selectedFunction)}
                      </code>
                    </div>
                  </div>

                  {/* Function-specific help */}
                  {selectedFunction.name === 'NPV' && (
                    <div>
                      <h4 className="text-sm font-semibold text-foreground mb-2">Parameters</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li><strong>rate:</strong> Discount rate (e.g., 0.10 for 10%)</li>
                        <li><strong>cashflows:</strong> Range of cash flow values</li>
                      </ul>
                    </div>
                  )}

                  {selectedFunction.name === 'IRR' && (
                    <div>
                      <h4 className="text-sm font-semibold text-foreground mb-2">Parameters</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li><strong>cashflows:</strong> Range including initial investment (negative) and returns</li>
                      </ul>
                    </div>
                  )}

                  {selectedFunction.name === 'WACC' && (
                    <div>
                      <h4 className="text-sm font-semibold text-foreground mb-2">Parameters</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li><strong>equityValue:</strong> Market value of equity</li>
                        <li><strong>debtValue:</strong> Market value of debt</li>
                        <li><strong>costOfEquity:</strong> Required return on equity</li>
                        <li><strong>costOfDebt:</strong> Interest rate on debt</li>
                        <li><strong>taxRate:</strong> Corporate tax rate</li>
                      </ul>
                    </div>
                  )}

                  <div className="pt-4">
                    <Button
                      onClick={handleInsertFunction}
                      className="w-full"
                      iconName="Plus"
                      iconPosition="left"
                    >
                      Insert Function
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  <div className="text-center">
                    <Icon name="Calculator" size={48} className="mx-auto mb-4 opacity-50" />
                    <p>Select a function to see details and examples</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-border">
          <div className="text-sm text-muted-foreground">
            {filteredFunctions.length} function{filteredFunctions.length !== 1 ? 's' : ''} available
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={handleInsertFunction}
              disabled={!selectedFunction}
              iconName="ArrowRight"
              iconPosition="right"
            >
              Insert
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FunctionBrowser;