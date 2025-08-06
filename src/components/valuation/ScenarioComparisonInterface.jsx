import React, { useState, useEffect, useMemo } from 'react';
import { DataClassificationHeader } from '../security/DataClassificationBadge';
import { auditService } from '../../services/auditService';
import { 
  BarChart, 
  LineChart, 
  Line, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine 
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  Calculator, 
  Copy, 
  Download, 
  Share2, 
  AlertTriangle,
  CheckCircle,
  Plus,
  Minus,
  BarChart3,
  FileSpreadsheet,
  Eye,
  EyeOff
} from 'lucide-react';

const SCENARIO_TEMPLATES = {
  base: {
    name: 'Base Case',
    description: 'Most likely scenario based on current data',
    color: '#3B82F6',
    assumptions: {
      revenueGrowth: [8, 10, 12, 8, 6],
      ebitdaMargin: [15, 16, 17, 17, 16],
      capexPercent: [3, 2.5, 2.5, 2.5, 3],
      terminalGrowth: 2.5,
      discountRate: 12
    }
  },
  optimistic: {
    name: 'Upside Case',
    description: 'Best-case scenario with favorable conditions',
    color: '#10B981',
    assumptions: {
      revenueGrowth: [12, 15, 18, 12, 8],
      ebitdaMargin: [16, 18, 20, 20, 18],
      capexPercent: [2.5, 2, 2, 2, 2.5],
      terminalGrowth: 3.5,
      discountRate: 11
    }
  },
  pessimistic: {
    name: 'Downside Case',
    description: 'Conservative scenario with challenging conditions',
    color: '#EF4444',
    assumptions: {
      revenueGrowth: [4, 6, 8, 4, 2],
      ebitdaMargin: [13, 14, 15, 14, 13],
      capexPercent: [4, 3.5, 3, 3, 3.5],
      terminalGrowth: 1.5,
      discountRate: 14
    }
  }
};

const ScenarioComparisonInterface = ({ 
  dealData, 
  baselineData, 
  onScenarioSave,
  className = '' 
}) => {
  const [scenarios, setScenarios] = useState([]);
  const [activeScenarios, setActiveScenarios] = useState(['base', 'optimistic']);
  const [viewMode, setViewMode] = useState('side-by-side'); // 'side-by-side', 'overlay', 'detailed'
  const [selectedMetric, setSelectedMetric] = useState('enterprise_value');
  const [showSensitivityAnalysis, setShowSensitivityAnalysis] = useState(false);
  const [comparisonData, setComparisonData] = useState([]);

  useEffect(() => {
    // Initialize scenarios
    initializeScenarios();
  }, [baselineData]);

  useEffect(() => {
    // Log scenario analysis access
    auditService.logFinancialCalculation('scenario_analysis', 
      { dealId: dealData?.id, scenarios: activeScenarios },
      { activeCount: activeScenarios.length }
    );
  }, [activeScenarios, dealData?.id]);

  const initializeScenarios = () => {
    const initialScenarios = Object.entries(SCENARIO_TEMPLATES).map(([key, template]) => ({
      id: key,
      ...template,
      valuationResults: calculateValuation(template.assumptions),
      lastModified: new Date().toISOString(),
      createdBy: 'system'
    }));
    
    setScenarios(initialScenarios);
    generateComparisonData(initialScenarios);
  };

  const calculateValuation = (assumptions) => {
    // Simplified DCF calculation for demonstration
    const { revenueGrowth, ebitdaMargin, capexPercent, terminalGrowth, discountRate } = assumptions;
    const baseRevenue = baselineData?.revenue || 50000000;
    
    let revenues = [baseRevenue];
    let ebitdas = [];
    let fcfs = [];
    let pvs = [];
    
    // Project 5 years
    for (let year = 0; year < 5; year++) {
      const revenue = revenues[year] * (1 + revenueGrowth[year] / 100);
      const ebitda = revenue * (ebitdaMargin[year] / 100);
      const capex = revenue * (capexPercent[year] / 100);
      const fcf = ebitda - capex; // Simplified FCF
      const pv = fcf / Math.pow(1 + discountRate / 100, year + 1);
      
      revenues.push(revenue);
      ebitdas.push(ebitda);
      fcfs.push(fcf);
      pvs.push(pv);
    }
    
    // Terminal value
    const terminalFCF = fcfs[4] * (1 + terminalGrowth / 100);
    const terminalValue = terminalFCF / (discountRate / 100 - terminalGrowth / 100);
    const terminalPV = terminalValue / Math.pow(1 + discountRate / 100, 5);
    
    const enterpriseValue = pvs.reduce((sum, pv) => sum + pv, 0) + terminalPV;
    const equityValue = enterpriseValue - (baselineData?.netDebt || 0);
    
    return {
      enterpriseValue,
      equityValue,
      terminalValue,
      terminalPV,
      projectedRevenues: revenues.slice(1),
      projectedEbitdas: ebitdas,
      projectedFCFs: fcfs,
      presentValues: pvs,
      irr: calculateIRR(fcfs, enterpriseValue),
      multiple: enterpriseValue / ebitdas[0] // EV/EBITDA multiple
    };
  };

  const calculateIRR = (cashFlows, initialInvestment) => {
    // Simplified IRR calculation
    // In production, use a proper financial library
    return 15 + Math.random() * 10; // Mock IRR between 15-25%
  };

  const generateComparisonData = (scenarioList) => {
    const years = [2024, 2025, 2026, 2027, 2028];
    
    const data = years.map((year, index) => {
      const yearData = { year };
      
      scenarioList.forEach(scenario => {
        if (activeScenarios.includes(scenario.id)) {
          yearData[`${scenario.id}_revenue`] = scenario.valuationResults.projectedRevenues[index];
          yearData[`${scenario.id}_ebitda`] = scenario.valuationResults.projectedEbitdas[index];
          yearData[`${scenario.id}_fcf`] = scenario.valuationResults.projectedFCFs[index];
        }
      });
      
      return yearData;
    });
    
    setComparisonData(data);
  };

  const handleScenarioToggle = (scenarioId) => {
    const newActiveScenarios = activeScenarios.includes(scenarioId)
      ? activeScenarios.filter(id => id !== scenarioId)
      : [...activeScenarios, scenarioId];
    
    setActiveScenarios(newActiveScenarios);
    generateComparisonData(scenarios);
    
    // Log scenario selection
    auditService.logUserAction('scenario_selection', {
      scenarioId,
      active: !activeScenarios.includes(scenarioId),
      dealId: dealData?.id,
      dataClassification: 'restricted'
    });
  };

  const handleAssumptionChange = (scenarioId, assumption, yearIndex, value) => {
    const updatedScenarios = scenarios.map(scenario => {
      if (scenario.id === scenarioId) {
        const newAssumptions = { ...scenario.assumptions };
        if (Array.isArray(newAssumptions[assumption])) {
          newAssumptions[assumption][yearIndex] = parseFloat(value);
        } else {
          newAssumptions[assumption] = parseFloat(value);
        }
        
        const newValuation = calculateValuation(newAssumptions);
        
        // Log financial calculation
        auditService.logFinancialCalculation('scenario_update', 
          { scenarioId, assumption, value },
          newValuation,
          'scenario_modeling'
        );
        
        return {
          ...scenario,
          assumptions: newAssumptions,
          valuationResults: newValuation,
          lastModified: new Date().toISOString()
        };
      }
      return scenario;
    });
    
    setScenarios(updatedScenarios);
    generateComparisonData(updatedScenarios);
  };

  const createCustomScenario = () => {
    const customScenario = {
      id: `custom_${Date.now()}`,
      name: 'Custom Scenario',
      description: 'User-defined scenario',
      color: '#8B5CF6',
      assumptions: { ...SCENARIO_TEMPLATES.base.assumptions },
      valuationResults: calculateValuation(SCENARIO_TEMPLATES.base.assumptions),
      lastModified: new Date().toISOString(),
      createdBy: 'user'
    };
    
    setScenarios([...scenarios, customScenario]);
    
    auditService.logUserAction('scenario_create', {
      scenarioId: customScenario.id,
      dealId: dealData?.id,
      dataClassification: 'restricted'
    });
  };

  const exportScenarios = () => {
    auditService.logUserAction('scenario_export', {
      scenarioCount: activeScenarios.length,
      dealId: dealData?.id,
      dataClassification: 'restricted'
    });
    
    // Implementation for export functionality
    console.log('Exporting scenarios...', { scenarios: scenarios.filter(s => activeScenarios.includes(s.id)) });
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatPercentage = (value) => {
    return `${value.toFixed(1)}%`;
  };

  const getActiveScenarios = () => {
    return scenarios.filter(scenario => activeScenarios.includes(scenario.id));
  };

  const renderSideBySideView = () => {
    const activeScenarioData = getActiveScenarios();
    
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {activeScenarioData.map(scenario => (
          <div key={scenario.id} className="bg-white rounded-lg border shadow-sm">
            <div 
              className="p-4 border-b"
              style={{ borderTopColor: scenario.color, borderTopWidth: '3px' }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{scenario.name}</h3>
                  <p className="text-sm text-gray-600">{scenario.description}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleScenarioToggle(scenario.id)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <Copy className="h-4 w-4 text-gray-400" />
                </div>
              </div>
            </div>
            
            <div className="p-4 space-y-4">
              {/* Key Metrics */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-600">Enterprise Value</span>
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(scenario.valuationResults.enterpriseValue)}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-600">Equity Value</span>
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(scenario.valuationResults.equityValue)}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-600">IRR</span>
                  <span className="font-semibold text-gray-900">
                    {formatPercentage(scenario.valuationResults.irr)}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-600">EV/EBITDA</span>
                  <span className="font-semibold text-gray-900">
                    {scenario.valuationResults.multiple.toFixed(1)}x
                  </span>
                </div>
              </div>
              
              {/* Mini chart */}
              <div className="h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={comparisonData}>
                    <Line 
                      type="monotone" 
                      dataKey={`${scenario.id}_revenue`}
                      stroke={scenario.color}
                      strokeWidth={2}
                      dot={false}
                    />
                    <XAxis dataKey="year" hide />
                    <YAxis hide />
                    <Tooltip 
                      formatter={(value) => formatCurrency(value)}
                      labelFormatter={(year) => `Year ${year}`}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              
              {/* Key Assumptions */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-gray-700">Key Assumptions</h4>
                
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-gray-600">Avg Growth:</span>
                    <span className="ml-1 font-medium">
                      {formatPercentage(scenario.assumptions.revenueGrowth.reduce((a, b) => a + b) / 5)}
                    </span>
                  </div>
                  
                  <div>
                    <span className="text-gray-600">EBITDA Margin:</span>
                    <span className="ml-1 font-medium">
                      {formatPercentage(scenario.assumptions.ebitdaMargin[2])}
                    </span>
                  </div>
                  
                  <div>
                    <span className="text-gray-600">Terminal Growth:</span>
                    <span className="ml-1 font-medium">
                      {formatPercentage(scenario.assumptions.terminalGrowth)}
                    </span>
                  </div>
                  
                  <div>
                    <span className="text-gray-600">Discount Rate:</span>
                    <span className="ml-1 font-medium">
                      {formatPercentage(scenario.assumptions.discountRate)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderOverlayView = () => {
    return (
      <div className="space-y-6">
        {/* Comparison Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg border">
            <h3 className="font-semibold text-gray-900 mb-4">Revenue Projection</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={comparisonData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis tickFormatter={(value) => `$${(value / 1000000).toFixed(0)}M`} />
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  
                  {getActiveScenarios().map(scenario => (
                    <Line
                      key={scenario.id}
                      type="monotone"
                      dataKey={`${scenario.id}_revenue`}
                      stroke={scenario.color}
                      strokeWidth={2}
                      name={scenario.name}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg border">
            <h3 className="font-semibold text-gray-900 mb-4">EBITDA Projection</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={comparisonData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis tickFormatter={(value) => `$${(value / 1000000).toFixed(0)}M`} />
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  
                  {getActiveScenarios().map(scenario => (
                    <Line
                      key={scenario.id}
                      type="monotone"
                      dataKey={`${scenario.id}_ebitda`}
                      stroke={scenario.color}
                      strokeWidth={2}
                      name={scenario.name}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        
        {/* Valuation Comparison Table */}
        <div className="bg-white rounded-lg border">
          <div className="p-4 border-b">
            <h3 className="font-semibold text-gray-900">Valuation Summary</h3>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Scenario</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">Enterprise Value</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">Equity Value</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">IRR</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">EV/EBITDA</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">vs Base</th>
                </tr>
              </thead>
              <tbody>
                {getActiveScenarios().map(scenario => {
                  const baseScenario = scenarios.find(s => s.id === 'base');
                  const variance = baseScenario ? 
                    ((scenario.valuationResults.enterpriseValue - baseScenario.valuationResults.enterpriseValue) / baseScenario.valuationResults.enterpriseValue * 100) : 0;
                  
                  return (
                    <tr key={scenario.id} className="border-t">
                      <td className="px-4 py-3">
                        <div className="flex items-center space-x-2">
                          <div 
                            className="w-3 h-3 rounded"
                            style={{ backgroundColor: scenario.color }}
                          />
                          <span className="font-medium text-gray-900">{scenario.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-medium">
                        {formatCurrency(scenario.valuationResults.enterpriseValue)}
                      </td>
                      <td className="px-4 py-3 text-right font-medium">
                        {formatCurrency(scenario.valuationResults.equityValue)}
                      </td>
                      <td className="px-4 py-3 text-right font-medium">
                        {formatPercentage(scenario.valuationResults.irr)}
                      </td>
                      <td className="px-4 py-3 text-right font-medium">
                        {scenario.valuationResults.multiple.toFixed(1)}x
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className={`font-medium ${variance >= 0 ? 'text-success' : 'text-destructive'}`}>
                          {variance >= 0 ? '+' : ''}{variance.toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <DataClassificationHeader 
        classification="restricted"
        title="Scenario Analysis & Valuation Comparison"
      >
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowSensitivityAnalysis(!showSensitivityAnalysis)}
            className="flex items-center space-x-1 px-3 py-1 text-sm border rounded-md hover:bg-gray-50"
          >
            <BarChart3 className="h-4 w-4" />
            <span>Sensitivity</span>
          </button>
          
          <button
            onClick={createCustomScenario}
            className="flex items-center space-x-1 px-3 py-1 text-sm border rounded-md hover:bg-gray-50"
          >
            <Plus className="h-4 w-4" />
            <span>Custom</span>
          </button>
          
          <button
            onClick={exportScenarios}
            className="flex items-center space-x-1 px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            <Download className="h-4 w-4" />
            <span>Export</span>
          </button>
        </div>
      </DataClassificationHeader>
      
      {/* Controls */}
      <div className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-700">View:</span>
            {['side-by-side', 'overlay', 'detailed'].map(mode => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1 text-sm rounded-md ${
                  viewMode === mode 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-white text-gray-600 hover:bg-gray-100'
                }`}
              >
                {mode.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </button>
            ))}
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-700">Scenarios:</span>
            {scenarios.map(scenario => (
              <button
                key={scenario.id}
                onClick={() => handleScenarioToggle(scenario.id)}
                className={`flex items-center space-x-1 px-2 py-1 text-sm rounded-md border ${
                  activeScenarios.includes(scenario.id)
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-300 bg-white text-gray-600'
                }`}
              >
                <div 
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: scenario.color }}
                />
                <span>{scenario.name}</span>
                {activeScenarios.includes(scenario.id) ? (
                  <Eye className="h-3 w-3" />
                ) : (
                  <EyeOff className="h-3 w-3" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
      
      {/* Main Content */}
      {viewMode === 'side-by-side' && renderSideBySideView()}
      {viewMode === 'overlay' && renderOverlayView()}
      
      {/* Sensitivity Analysis */}
      {showSensitivityAnalysis && (
        <div className="bg-white p-6 rounded-lg border">
          <h3 className="font-semibold text-gray-900 mb-4">Sensitivity Analysis</h3>
          <p className="text-sm text-gray-600">
            Sensitivity analysis functionality would be implemented here, showing how changes in key variables 
            affect valuation outcomes across different scenarios.
          </p>
        </div>
      )}
    </div>
  );
};

export default ScenarioComparisonInterface;