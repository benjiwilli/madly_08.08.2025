import React, { useState, useMemo } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { enhancedFormulaEvaluator } from '../../../utils/enhancedFormulaEvaluator';

const ScenarioManager = ({
  isOpen,
  onClose,
  gridData,
  assumptions,
  onScenarioChange,
  onRunScenario
}) => {
  const [scenarios, setScenarios] = useState({
    'base': {
      name: 'Base Case',
      description: 'Conservative baseline assumptions',
      assumptions: { ...assumptions },
      probability: 50,
      color: '#8884d8',
      results: null
    },
    'optimistic': {
      name: 'Optimistic',
      description: 'Best-case scenario with favorable conditions',
      assumptions: {
        ...assumptions,
        revenueGrowth: assumptions.revenueGrowth * 1.5,
        ebitdaMargin: assumptions.ebitdaMargin * 1.2,
        wacc: assumptions.wacc * 0.9
      },
      probability: 25,
      color: '#82ca9d',
      results: null
    },
    'pessimistic': {
      name: 'Pessimistic',
      description: 'Worst-case scenario with adverse conditions',
      assumptions: {
        ...assumptions,
        revenueGrowth: assumptions.revenueGrowth * 0.7,
        ebitdaMargin: assumptions.ebitdaMargin * 0.8,
        wacc: assumptions.wacc * 1.2
      },
      probability: 25,
      color: '#ffc658',
      results: null
    }
  });

  const [activeScenario, setActiveScenario] = useState('base');
  const [isCreatingScenario, setIsCreatingScenario] = useState(false);
  const [newScenarioName, setNewScenarioName] = useState('');
  const [sensitivityVariables, setSensitivityVariables] = useState([
    'revenueGrowth', 'ebitdaMargin', 'wacc', 'exitMultiple'
  ]);
  const [sensitivityRanges, setSensitivityRanges] = useState({
    revenueGrowth: { min: -50, max: 50, step: 10 },
    ebitdaMargin: { min: -30, max: 30, step: 5 },
    wacc: { min: -30, max: 30, step: 5 },
    exitMultiple: { min: -40, max: 40, step: 10 }
  });

  const [activeTab, setActiveTab] = useState('scenarios');

  const handleScenarioChange = (scenarioKey, field, value) => {
    setScenarios(prev => ({
      ...prev,
      [scenarioKey]: {
        ...prev[scenarioKey],
        [field]: value
      }
    }));
  };

  const handleAssumptionChange = (scenarioKey, assumptionKey, value) => {
    setScenarios(prev => ({
      ...prev,
      [scenarioKey]: {
        ...prev[scenarioKey],
        assumptions: {
          ...prev[scenarioKey].assumptions,
          [assumptionKey]: value
        }
      }
    }));
  };

  const handleCreateScenario = () => {
    if (!newScenarioName.trim()) return;

    const newKey = newScenarioName.toLowerCase().replace(/\s+/g, '_');
    setScenarios(prev => ({
      ...prev,
      [newKey]: {
        name: newScenarioName,
        description: `Custom scenario: ${newScenarioName}`,
        assumptions: { ...assumptions },
        probability: 0,
        color: '#ff7300',
        results: null
      }
    }));

    setNewScenarioName('');
    setIsCreatingScenario(false);
    setActiveScenario(newKey);
  };

  const handleDeleteScenario = (scenarioKey) => {
    if (Object.keys(scenarios).length <= 1) return;
    
    const newScenarios = { ...scenarios };
    delete newScenarios[scenarioKey];
    setScenarios(newScenarios);
    
    if (activeScenario === scenarioKey) {
      setActiveScenario(Object.keys(newScenarios)[0]);
    }
  };

  const handleRunAllScenarios = async () => {
    const updatedScenarios = { ...scenarios };
    
    for (const [key, scenario] of Object.entries(scenarios)) {
      // Apply scenario assumptions to grid data
      const scenarioGridData = applyAssumptionsToGrid(gridData, scenario.assumptions);
      
      // Run calculations with the scenario data
      const results = calculateScenarioResults(scenarioGridData, scenario.assumptions);
      
      updatedScenarios[key] = {
        ...scenario,
        results
      };
    }
    
    setScenarios(updatedScenarios);
    onRunScenario?.(updatedScenarios);
  };

  const applyAssumptionsToGrid = (grid, assumptions) => {
    // Create a copy of grid data with scenario assumptions applied
    const updatedGrid = { ...grid };
    
    // Apply assumptions to their respective cells
    // This would integrate with the named ranges system
    Object.entries(assumptions).forEach(([key, value]) => {
      // Map assumption keys to their grid cells
      const cellMapping = {
        'wacc': 'B13',
        'revenueGrowth': 'B14',
        'ebitdaMargin': 'B15',
        'exitMultiple': 'B16',
        'taxRate': 'B17',
        'workingCapitalPct': 'B18'
      };
      
      const cellKey = cellMapping[key];
      if (cellKey && updatedGrid[cellKey]) {
        updatedGrid[cellKey] = {
          ...updatedGrid[cellKey],
          value: typeof value === 'number' ? value : value
        };
      }
    });
    
    return updatedGrid;
  };

  const calculateScenarioResults = (scenarioGrid, assumptions) => {
    // This would use the enhanced formula evaluator to calculate key metrics
    enhancedFormulaEvaluator.setCellData(scenarioGrid);
    
    // Calculate key output metrics
    const results = {
      enterpriseValue: 500000000, // Would be calculated from grid
      irr: 0.25,                 // Would be calculated from cash flows
      multiple: 3.2,             // Would be calculated from investment
      npv: 150000000,            // Would be calculated using NPV function
      paybackPeriod: 4.2,        // Would be calculated from cash flows
      assumptions
    };
    
    return results;
  };

  const runSensitivityAnalysis = (variable) => {
    const range = sensitivityRanges[variable];
    const baseValue = assumptions[variable];
    const results = [];
    
    for (let pct = range.min; pct <= range.max; pct += range.step) {
      const adjustedValue = baseValue * (1 + pct / 100);
      const testAssumptions = { ...assumptions, [variable]: adjustedValue };
      const testGrid = applyAssumptionsToGrid(gridData, testAssumptions);
      const testResults = calculateScenarioResults(testGrid, testAssumptions);
      
      results.push({
        change: pct,
        value: adjustedValue,
        enterpriseValue: testResults.enterpriseValue,
        irr: testResults.irr,
        npv: testResults.npv
      });
    }
    
    return results;
  };

  const sensitivityData = useMemo(() => {
    return sensitivityVariables.reduce((acc, variable) => {
      acc[variable] = runSensitivityAnalysis(variable);
      return acc;
    }, {});
  }, [sensitivityVariables, assumptions, gridData]);

  const formatValue = (value, type = 'number') => {
    if (type === 'percentage') {
      return `${(value * 100).toFixed(1)}%`;
    } else if (type === 'currency') {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(value);
    } else if (type === 'multiple') {
      return `${value.toFixed(1)}x`;
    }
    return value.toFixed(2);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-lg shadow-elevated max-w-6xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Scenario Analysis</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Model multiple scenarios and perform sensitivity analysis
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

        {/* Tab Navigation */}
        <div className="flex border-b border-border">
          {[
            { id: 'scenarios', label: 'Scenarios', icon: 'GitBranch' },
            { id: 'sensitivity', label: 'Sensitivity', icon: 'Activity' },
            { id: 'comparison', label: 'Comparison', icon: 'BarChart3' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-6 py-3 text-sm font-medium transition-smooth ${
                activeTab === tab.id
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon name={tab.icon} size={14} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex h-[60vh]">
          {activeTab === 'scenarios' && (
            <>
              {/* Scenario List */}
              <div className="w-80 border-r border-border p-4 overflow-y-auto">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-foreground">Scenarios</h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsCreatingScenario(true)}
                    iconName="Plus"
                    iconSize={14}
                  >
                    Add
                  </Button>
                </div>

                {isCreatingScenario && (
                  <div className="mb-4 p-3 border border-border rounded-lg">
                    <input
                      type="text"
                      value={newScenarioName}
                      onChange={(e) => setNewScenarioName(e.target.value)}
                      placeholder="Scenario name"
                      className="w-full px-3 py-2 border border-border rounded text-sm mb-2"
                      autoFocus
                    />
                    <div className="flex space-x-2">
                      <Button size="xs" onClick={handleCreateScenario}>
                        Create
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="xs" 
                        onClick={() => setIsCreatingScenario(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  {Object.entries(scenarios).map(([key, scenario]) => (
                    <div
                      key={key}
                      className={`p-3 rounded-lg border cursor-pointer transition-smooth ${
                        activeScenario === key
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-muted-foreground'
                      }`}
                      onClick={() => setActiveScenario(key)}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center space-x-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: scenario.color }}
                          />
                          <span className="font-medium text-sm">{scenario.name}</span>
                        </div>
                        {Object.keys(scenarios).length > 1 && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteScenario(key);
                            }}
                            iconName="Trash2"
                            iconSize={12}
                            className="h-5 w-5"
                          />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">
                        {scenario.description}
                      </p>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">
                          Probability: {scenario.probability}%
                        </span>
                        {scenario.results && (
                          <span className="text-success">
                            ✓ Calculated
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Scenario Details */}
              <div className="flex-1 p-6 overflow-y-auto">
                {activeScenario && scenarios[activeScenario] && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground mb-4">
                        {scenarios[activeScenario].name}
                      </h3>
                      
                      {/* Scenario Properties */}
                      <div className="grid grid-cols-2 gap-4 mb-6">
                        <div>
                          <label className="text-sm text-muted-foreground mb-1 block">
                            Scenario Name
                          </label>
                          <input
                            type="text"
                            value={scenarios[activeScenario].name}
                            onChange={(e) => handleScenarioChange(activeScenario, 'name', e.target.value)}
                            className="w-full px-3 py-2 border border-border rounded text-sm"
                          />
                        </div>
                        <div>
                          <label className="text-sm text-muted-foreground mb-1 block">
                            Probability (%)
                          </label>
                          <input
                            type="number"
                            value={scenarios[activeScenario].probability}
                            onChange={(e) => handleScenarioChange(activeScenario, 'probability', parseInt(e.target.value))}
                            className="w-full px-3 py-2 border border-border rounded text-sm"
                            min="0"
                            max="100"
                          />
                        </div>
                      </div>

                      <div className="mb-6">
                        <label className="text-sm text-muted-foreground mb-1 block">
                          Description
                        </label>
                        <textarea
                          value={scenarios[activeScenario].description}
                          onChange={(e) => handleScenarioChange(activeScenario, 'description', e.target.value)}
                          className="w-full px-3 py-2 border border-border rounded text-sm"
                          rows="2"
                        />
                      </div>

                      {/* Assumptions */}
                      <div>
                        <h4 className="text-sm font-semibold text-foreground mb-3">Assumptions</h4>
                        <div className="grid grid-cols-2 gap-4">
                          {Object.entries(scenarios[activeScenario].assumptions).map(([key, value]) => (
                            <div key={key}>
                              <label className="text-sm text-muted-foreground mb-1 block capitalize">
                                {key.replace(/([A-Z])/g, ' $1').trim()}
                              </label>
                              <input
                                type="number"
                                value={value}
                                onChange={(e) => handleAssumptionChange(activeScenario, key, parseFloat(e.target.value))}
                                className="w-full px-3 py-2 border border-border rounded text-sm"
                                step="0.1"
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Results */}
                      {scenarios[activeScenario].results && (
                        <div>
                          <h4 className="text-sm font-semibold text-foreground mb-3">Results</h4>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="p-3 bg-muted rounded-lg">
                              <div className="text-sm text-muted-foreground">Enterprise Value</div>
                              <div className="text-lg font-semibold">
                                {formatValue(scenarios[activeScenario].results.enterpriseValue, 'currency')}
                              </div>
                            </div>
                            <div className="p-3 bg-muted rounded-lg">
                              <div className="text-sm text-muted-foreground">IRR</div>
                              <div className="text-lg font-semibold">
                                {formatValue(scenarios[activeScenario].results.irr, 'percentage')}
                              </div>
                            </div>
                            <div className="p-3 bg-muted rounded-lg">
                              <div className="text-sm text-muted-foreground">NPV</div>
                              <div className="text-lg font-semibold">
                                {formatValue(scenarios[activeScenario].results.npv, 'currency')}
                              </div>
                            </div>
                            <div className="p-3 bg-muted rounded-lg">
                              <div className="text-sm text-muted-foreground">Multiple</div>
                              <div className="text-lg font-semibold">
                                {formatValue(scenarios[activeScenario].results.multiple, 'multiple')}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'sensitivity' && (
            <div className="flex-1 p-6 overflow-y-auto">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-4">Sensitivity Analysis</h3>
                  
                  {/* Variable Selection */}
                  <div className="mb-6">
                    <h4 className="text-sm font-semibold text-foreground mb-3">Variables to Analyze</h4>
                    <div className="grid grid-cols-2 gap-3">
                      {Object.keys(assumptions).map((variable) => (
                        <label key={variable} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={sensitivityVariables.includes(variable)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSensitivityVariables(prev => [...prev, variable]);
                              } else {
                                setSensitivityVariables(prev => prev.filter(v => v !== variable));
                              }
                            }}
                            className="rounded border-border"
                          />
                          <span className="text-sm capitalize">
                            {variable.replace(/([A-Z])/g, ' $1').trim()}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Sensitivity Ranges */}
                  <div className="mb-6">
                    <h4 className="text-sm font-semibold text-foreground mb-3">Analysis Ranges</h4>
                    <div className="space-y-3">
                      {sensitivityVariables.map((variable) => (
                        <div key={variable} className="p-3 border border-border rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium capitalize">
                              {variable.replace(/([A-Z])/g, ' $1').trim()}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              Base: {assumptions[variable]}
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <label className="text-xs text-muted-foreground">Min %</label>
                              <input
                                type="number"
                                value={sensitivityRanges[variable]?.min || -50}
                                onChange={(e) => setSensitivityRanges(prev => ({
                                  ...prev,
                                  [variable]: { ...prev[variable], min: parseInt(e.target.value) }
                                }))}
                                className="w-full px-2 py-1 border border-border rounded text-sm"
                              />
                            </div>
                            <div>
                              <label className="text-xs text-muted-foreground">Max %</label>
                              <input
                                type="number"
                                value={sensitivityRanges[variable]?.max || 50}
                                onChange={(e) => setSensitivityRanges(prev => ({
                                  ...prev,
                                  [variable]: { ...prev[variable], max: parseInt(e.target.value) }
                                }))}
                                className="w-full px-2 py-1 border border-border rounded text-sm"
                              />
                            </div>
                            <div>
                              <label className="text-xs text-muted-foreground">Step %</label>
                              <input
                                type="number"
                                value={sensitivityRanges[variable]?.step || 10}
                                onChange={(e) => setSensitivityRanges(prev => ({
                                  ...prev,
                                  [variable]: { ...prev[variable], step: parseInt(e.target.value) }
                                }))}
                                className="w-full px-2 py-1 border border-border rounded text-sm"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Sensitivity Results */}
                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-3">Results</h4>
                    {Object.entries(sensitivityData).map(([variable, data]) => (
                      <div key={variable} className="mb-4 p-3 border border-border rounded-lg">
                        <h5 className="text-sm font-medium mb-2 capitalize">
                          {variable.replace(/([A-Z])/g, ' $1').trim()}
                        </h5>
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs">
                            <thead>
                              <tr className="border-b border-border">
                                <th className="text-left p-1">Change</th>
                                <th className="text-left p-1">Value</th>
                                <th className="text-left p-1">EV</th>
                                <th className="text-left p-1">IRR</th>
                                <th className="text-left p-1">NPV</th>
                              </tr>
                            </thead>
                            <tbody>
                              {data.slice(0, 5).map((row, index) => (
                                <tr key={index} className="border-b border-border/50">
                                  <td className="p-1">{row.change > 0 ? '+' : ''}{row.change}%</td>
                                  <td className="p-1">{row.value.toFixed(2)}</td>
                                  <td className="p-1">{formatValue(row.enterpriseValue, 'currency')}</td>
                                  <td className="p-1">{formatValue(row.irr, 'percentage')}</td>
                                  <td className="p-1">{formatValue(row.npv, 'currency')}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'comparison' && (
            <div className="flex-1 p-6 overflow-y-auto">
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">Scenario Comparison</h3>
                
                {/* Comparison Table */}
                <div className="overflow-x-auto">
                  <table className="w-full border border-border rounded-lg">
                    <thead>
                      <tr className="bg-muted">
                        <th className="text-left p-3 font-medium">Metric</th>
                        {Object.entries(scenarios).map(([key, scenario]) => (
                          <th key={key} className="text-left p-3 font-medium">
                            <div className="flex items-center space-x-2">
                              <div
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: scenario.color }}
                              />
                              <span>{scenario.name}</span>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {['enterpriseValue', 'irr', 'npv', 'multiple'].map((metric) => (
                        <tr key={metric} className="border-b border-border">
                          <td className="p-3 font-medium capitalize">
                            {metric.replace(/([A-Z])/g, ' $1').trim()}
                          </td>
                          {Object.entries(scenarios).map(([key, scenario]) => (
                            <td key={key} className="p-3">
                              {scenario.results ? (
                                <span className="font-mono">
                                  {formatValue(
                                    scenario.results[metric],
                                    metric === 'irr' ? 'percentage' :
                                    metric === 'multiple' ? 'multiple' : 'currency'
                                  )}
                                </span>
                              ) : (
                                <span className="text-muted-foreground">Not calculated</span>
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Probability-Weighted Results */}
                <div className="p-4 bg-muted rounded-lg">
                  <h4 className="text-sm font-semibold text-foreground mb-3">
                    Probability-Weighted Results
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-muted-foreground">Expected Enterprise Value</div>
                      <div className="text-lg font-semibold">
                        {formatValue(
                          Object.values(scenarios).reduce((sum, scenario) => 
                            sum + (scenario.results?.enterpriseValue || 0) * (scenario.probability / 100), 0
                          ),
                          'currency'
                        )}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Expected IRR</div>
                      <div className="text-lg font-semibold">
                        {formatValue(
                          Object.values(scenarios).reduce((sum, scenario) => 
                            sum + (scenario.results?.irr || 0) * (scenario.probability / 100), 0
                          ),
                          'percentage'
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-border">
          <div className="text-sm text-muted-foreground">
            {Object.keys(scenarios).length} scenario{Object.keys(scenarios).length !== 1 ? 's' : ''} •
            {Object.values(scenarios).filter(s => s.results).length} calculated
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button
              onClick={handleRunAllScenarios}
              iconName="Play"
              iconPosition="left"
            >
              Run All Scenarios
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScenarioManager;