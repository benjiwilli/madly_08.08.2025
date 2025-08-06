import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';

const ESGModelingIntegrator = ({ isOpen, onClose, companyData, onESGUpdate }) => {
  const [activeCategory, setActiveCategory] = useState('environmental');
  const [esgScores, setESGScores] = useState({});
  const [impactAnalysis, setImpactAnalysis] = useState({});
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scenarioType, setScenarioType] = useState('base-case');

  const esgCategories = {
    environmental: {
      name: 'Environmental',
      icon: 'globe',
      color: 'green',
      metrics: [
        { key: 'carbon_intensity', name: 'Carbon Intensity', current: 0.45, target: 0.25 },
        { key: 'renewable_energy', name: 'Renewable Energy %', current: 35, target: 85 }
      ]
    },
    social: {
      name: 'Social',
      icon: 'users',
      color: 'blue',
      metrics: [
        { key: 'employee_satisfaction', name: 'Employee Satisfaction', current: 7.2, target: 8.5 },
        { key: 'diversity_ratio', name: 'Leadership Diversity', current: 32, target: 50 }
      ]
    },
    governance: {
      name: 'Governance',
      icon: 'shield',
      color: 'purple',
      metrics: [
        { key: 'board_independence', name: 'Board Independence', current: 75, target: 90 },
        { key: 'data_privacy_score', name: 'Data Privacy Score', current: 8.1, target: 9.2 }
      ]
    }
  };

  const esgScenarios = {
    'base-case': { name: 'Current ESG Performance', regulatory_premium: 0, wacc_discount: 0 },
    'improved-esg': { name: 'Improved ESG Performance', regulatory_premium: 0.02, wacc_discount: -0.005 },
    'esg-leader': { name: 'ESG Industry Leader', regulatory_premium: 0.04, wacc_discount: -0.01 }
  };

  const calculateESGImpact = async () => {
    setIsAnalyzing(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2500));

      const scenario = esgScenarios[scenarioType];
      const baseRevenue = 1000;
      const baseWACC = 0.08;

      // Calculate scores
      const categoryScores = {};
      Object.entries(esgCategories).forEach(([category, data]) => {
        const progress = scenario.name === 'Current ESG Performance' ? 0.7 : 
                        scenario.name === 'ESG Industry Leader' ? 0.95 : 0.85;
        categoryScores[category] = progress * 100;
      });

      const overallESGScore = Object.values(categoryScores).reduce((sum, score) => sum + score, 0) / 3;

      // Calculate financial impact
      const revenueImpact = baseRevenue * scenario.regulatory_premium;
      const waccImpact = scenario.wacc_discount;
      const valuationImpact = (revenueImpact / baseRevenue + Math.abs(waccImpact) * 10) * 100;

      setESGScores({
        overall: overallESGScore,
        environmental: categoryScores.environmental,
        social: categoryScores.social,
        governance: categoryScores.governance,
        msci_rating: overallESGScore >= 85 ? 'AAA' : overallESGScore >= 75 ? 'AA' : 'A'
      });

      setImpactAnalysis({
        scenario_name: scenario.name,
        financial_impact: {
          revenue_impact: revenueImpact,
          wacc_impact: waccImpact * 100,
          valuation_impact: valuationImpact
        },
        regulatory_compliance: {
          eu_taxonomy_alignment: overallESGScore > 70 ? 'Compliant' : 'Partial',
          overall_status: overallESGScore > 70 ? 'Strong' : 'Adequate'
        }
      });

    } catch (error) {
      console.error('ESG analysis error:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-success bg-success/10';
    if (score >= 60) return 'text-primary bg-primary/10';
    return 'text-warning bg-warning/10';
  };

  useEffect(() => {
    if (isOpen) {
      calculateESGImpact();
    }
  }, [isOpen, scenarioType]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-[95%] max-w-6xl h-[90%] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <Icon name="globe" className="w-6 h-6 text-success" />
            <h2 className="text-xl font-semibold">ESG Modeling Integrator</h2>
            <div className="px-2 py-1 bg-success/10 text-success text-xs rounded font-medium">
              SUSTAINABILITY IMPACT
            </div>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={scenarioType}
              onChange={(e) => setScenarioType(e.target.value)}
              className="px-2 py-1 border rounded text-sm"
            >
              {Object.entries(esgScenarios).map(([key, scenario]) => (
                <option key={key} value={key}>{scenario.name}</option>
              ))}
            </select>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
            >
              <Icon name="x" className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Categories Sidebar */}
          <div className="w-80 border-r bg-muted/50 p-4 overflow-auto">
            <h3 className="font-medium mb-4">ESG Categories</h3>
            <div className="space-y-2">
              {Object.entries(esgCategories).map(([key, category]) => (
                <button
                  key={key}
                  onClick={() => setActiveCategory(key)}
                  className={`w-full p-3 rounded-lg text-left transition-colors ${
                    activeCategory === key
                      ? `bg-${category.color}-600 text-white`
                      : 'bg-white hover:bg-muted border'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <Icon name={category.icon} className="w-5 h-5" />
                    <span className="font-medium">{category.name}</span>
                  </div>
                  {esgScores[key] && (
                    <div className="text-sm opacity-75">
                      Score: {esgScores[key].toFixed(0)}/100
                    </div>
                  )}
                </button>
              ))}
            </div>

            {/* Overall ESG Score */}
            {esgScores.overall && (
              <div className="mt-6 p-4 bg-white rounded-lg border">
                <h4 className="font-medium mb-3">Overall ESG Score</h4>
                <div className="text-center">
                  <div className="text-3xl font-bold text-success mb-1">
                    {esgScores.overall.toFixed(0)}
                  </div>
                  <div className="text-sm text-muted-foreground mb-2">out of 100</div>
                  <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getScoreColor(esgScores.overall)}`}>
                    {esgScores.msci_rating} Rating
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="flex-1 p-6 overflow-auto">
            {isAnalyzing ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="animate-spin w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Analyzing ESG impact on financial performance...</p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Financial Impact Summary */}
                {impactAnalysis.financial_impact && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Financial Impact Analysis</h3>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
                      <div className="bg-primary/5 p-4 rounded-lg">
                        <h4 className="font-medium text-blue-900 mb-1">Revenue Impact</h4>
                        <p className="text-2xl font-bold text-primary">
                          +${impactAnalysis.financial_impact.revenue_impact.toFixed(1)}M
                        </p>
                        <p className="text-sm text-primary">ESG premium</p>
                      </div>
                      <div className="bg-purple-50 p-4 rounded-lg">
                        <h4 className="font-medium text-purple-900 mb-1">WACC Impact</h4>
                        <p className="text-2xl font-bold text-purple-700">
                          {impactAnalysis.financial_impact.wacc_impact.toFixed(0)}bps
                        </p>
                        <p className="text-sm text-primary">Cost of capital</p>
                      </div>
                      <div className="bg-orange-50 p-4 rounded-lg">
                        <h4 className="font-medium text-orange-900 mb-1">Valuation Impact</h4>
                        <p className="text-2xl font-bold text-orange-700">
                          +{impactAnalysis.financial_impact.valuation_impact.toFixed(1)}%
                        </p>
                        <p className="text-sm text-warning">Enterprise value</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Category Metrics */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">
                    {esgCategories[activeCategory]?.name} Metrics
                  </h3>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {esgCategories[activeCategory]?.metrics.map((metric, index) => (
                      <div key={index} className="bg-white border rounded-lg p-4">
                        <h4 className="font-medium mb-3">{metric.name}</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Current:</span>
                            <span className="font-medium">{metric.current}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Target:</span>
                            <span className="font-medium text-success">{metric.target}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-green-600 h-2 rounded-full"
                              style={{ width: `${Math.min(100, (metric.current / metric.target) * 100)}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Regulatory Compliance */}
                {impactAnalysis.regulatory_compliance && (
                  <div className="bg-white border rounded-lg p-6">
                    <h3 className="text-lg font-semibold mb-4">Regulatory Compliance</h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div className="text-center">
                        <div className="text-sm text-muted-foreground mb-1">EU Taxonomy</div>
                        <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                          impactAnalysis.regulatory_compliance.eu_taxonomy_alignment === 'Compliant' ? 
                          'bg-success/10 text-success' : 'bg-warning/10 text-warning'
                        }`}>
                          {impactAnalysis.regulatory_compliance.eu_taxonomy_alignment}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-muted-foreground mb-1">Overall Status</div>
                        <div className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-success/10 text-success">
                          {impactAnalysis.regulatory_compliance.overall_status}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ESGModelingIntegrator;
