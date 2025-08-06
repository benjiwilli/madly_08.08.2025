import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';
import { WaterfallChart, TornadoChart, DistributionHistogram, RiskReturnScatter } from '../../../components/charts/AdvancedCharts';
import { reportGenerator } from '../../../services/reportGenerator';

const VisualizationDashboard = ({ modelData, dcfResults, riskAssessment, monteCarloResults, comparableData }) => {
  const [activeChart, setActiveChart] = useState('waterfall');
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  // Prepare waterfall chart data
  const waterfallData = useMemo(() => {
    if (!modelData) return null;

    const baseEV = (modelData.adjustedEBITDA || 687.626) * (modelData.ebitdaMultiple || 7.0);
    const dcfValue = dcfResults?.enterpriseValue || baseEV * 1.1;
    const marketPremium = (comparableData?.median || baseEV) - baseEV;
    const riskDiscount = -baseEV * 0.05; // 5% risk discount
    const finalValue = baseEV + (dcfValue - baseEV) + marketPremium + riskDiscount;

    return [
      { label: 'Base EV/EBITDA', value: baseEV },
      { label: 'DCF Premium', value: dcfValue - baseEV },
      { label: 'Market Premium', value: marketPremium },
      { label: 'Risk Discount', value: riskDiscount },
      { label: 'Final Valuation', value: finalValue - (baseEV + (dcfValue - baseEV) + marketPremium + riskDiscount) }
    ];
  }, [modelData, dcfResults, comparableData]);

  // Prepare tornado chart data
  const tornadoData = useMemo(() => {
    if (!modelData) return null;

    return [
      { variable: 'revenueGrowth', lowImpact: -15.2, highImpact: 18.7, totalRange: 33.9 },
      { variable: 'ebitdaMargin', lowImpact: -12.8, highImpact: 14.3, totalRange: 27.1 },
      { variable: 'wacc', lowImpact: -8.9, highImpact: 10.2, totalRange: 19.1 },
      { variable: 'terminalGrowth', lowImpact: -6.5, highImpact: 7.8, totalRange: 14.3 },
      { variable: 'exitMultiple', lowImpact: -5.2, highImpact: 6.1, totalRange: 11.3 }
    ];
  }, [modelData]);

  // Prepare risk-return scatter data
  const riskReturnData = useMemo(() => {
    if (!modelData || !riskAssessment) return null;

    return [
      { 
        risk: riskAssessment.compositeScore * 100, 
        return: (modelData.projectedIRR || 0.25) * 100,
        label: 'Target Company',
        color: 'blue'
      },
      { risk: 15, return: 12, label: 'Industry Avg', color: 'gray' },
      { risk: 25, return: 18, label: 'High Growth', color: 'green' },
      { risk: 35, return: 8, label: 'Distressed', color: 'red' }
    ];
  }, [modelData, riskAssessment]);

  // Chart configurations
  const chartConfigs = [
    { 
      id: 'waterfall', 
      label: 'Valuation Bridge', 
      icon: 'BarChart3',
      description: 'Shows the components building up to final valuation'
    },
    { 
      id: 'tornado', 
      label: 'Sensitivity Analysis', 
      icon: 'TrendingUp',
      description: 'Variable impact on enterprise value'
    },
    { 
      id: 'distribution', 
      label: 'Monte Carlo Distribution', 
      icon: 'Activity',
      description: 'Probability distribution of valuations'
    },
    { 
      id: 'risk_return', 
      label: 'Risk-Return Plot', 
      icon: 'Target',
      description: 'Risk versus return analysis'
    }
  ];

  // Export functionality
  const handleExport = async (format) => {
    setIsExporting(true);
    setExportProgress(0);

    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setExportProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      const exportData = {
        targetCompany: modelData?.targetCompany || 'Target Company',
        enterpriseValue: (modelData?.adjustedEBITDA || 687.626) * (modelData?.ebitdaMultiple || 7.0),
        revenue: modelData?.revenue || 3726.101,
        adjustedEBITDA: modelData?.adjustedEBITDA || 687.626,
        dcfValuation: dcfResults?.enterpriseValue,
        riskRating: riskAssessment?.riskRating?.rating,
        projectedIRR: modelData?.projectedIRR || 0.25,
        industry: 'Healthcare Services',
        dealType: 'Acquisition'
      };

      let result;
      switch (format) {
        case 'pdf':
          result = await reportGenerator.generateDetailedReport(exportData);
          break;
        case 'excel':
          result = await reportGenerator.generateExcelModel(exportData);
          break;
        case 'powerpoint':
          result = await reportGenerator.generatePitchbook(exportData);
          break;
        case 'package':
          result = await reportGenerator.generateReportPackage(exportData);
          break;
        default:
          throw new Error('Unsupported export format');
      }

      clearInterval(progressInterval);
      setExportProgress(100);

      // Show success message
      console.log('Export completed:', result);
      
      // Reset after delay
      setTimeout(() => {
        setIsExporting(false);
        setExportProgress(0);
      }, 2000);

    } catch (error) {
      console.error('Export failed:', error);
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  const renderChart = () => {
    const commonProps = { width: 800, height: 500 };

    switch (activeChart) {
      case 'waterfall':
        return waterfallData ? (
          <WaterfallChart 
            data={waterfallData} 
            title="Valuation Bridge Analysis"
            {...commonProps}
          />
        ) : (
          <div className="flex items-center justify-center h-96 text-muted-foreground">
            <div className="text-center">
              <Icon name="BarChart3" size={48} className="mx-auto mb-4" />
              <p>Preparing valuation bridge data...</p>
            </div>
          </div>
        );

      case 'tornado':
        return tornadoData ? (
          <TornadoChart 
            data={tornadoData} 
            title="Sensitivity Analysis - Variable Impact on EV"
            {...commonProps}
          />
        ) : (
          <div className="flex items-center justify-center h-96 text-muted-foreground">
            <div className="text-center">
              <Icon name="TrendingUp" size={48} className="mx-auto mb-4" />
              <p>Preparing sensitivity analysis...</p>
            </div>
          </div>
        );

      case 'distribution':
        return monteCarloResults?.histogram ? (
          <DistributionHistogram 
            data={monteCarloResults.histogram} 
            title="Monte Carlo Valuation Distribution"
            {...commonProps}
          />
        ) : (
          <div className="flex items-center justify-center h-96 text-muted-foreground">
            <div className="text-center">
              <Icon name="Activity" size={48} className="mx-auto mb-4" />
              <p>Run Monte Carlo simulation to view distribution...</p>
            </div>
          </div>
        );

      case 'risk_return':
        return riskReturnData ? (
          <RiskReturnScatter 
            data={riskReturnData} 
            title="Risk-Return Analysis"
            {...commonProps}
          />
        ) : (
          <div className="flex items-center justify-center h-96 text-muted-foreground">
            <div className="text-center">
              <Icon name="Target" size={48} className="mx-auto mb-4" />
              <p>Complete risk assessment to view analysis...</p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="h-full bg-background flex flex-col">
      {/* Header */}
      <div className="bg-card border-b border-border p-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Advanced Visualization Suite</h2>
            <p className="text-sm text-muted-foreground">
              Interactive charts and professional reporting
            </p>
          </div>
          <div className="flex items-center space-x-2">
            {/* Export Dropdown */}
            <div className="relative group">
              <Button 
                variant="outline" 
                size="sm" 
                disabled={isExporting}
                className="flex items-center space-x-2"
              >
                {isExporting ? (
                  <>
                    <Icon name="Loader2" size={14} className="animate-spin" />
                    <span>{exportProgress}%</span>
                  </>
                ) : (
                  <>
                    <Icon name="Download" size={14} />
                    <span>Export</span>
                  </>
                )}
              </Button>
              
              {!isExporting && (
                <div className="absolute right-0 top-full mt-1 w-48 bg-card border border-border rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                  <div className="py-1">
                    <button
                      onClick={() => handleExport('pdf')}
                      className="w-full px-4 py-2 text-left text-sm hover:bg-muted flex items-center space-x-2"
                    >
                      <Icon name="FileText" size={14} />
                      <span>PDF Report</span>
                    </button>
                    <button
                      onClick={() => handleExport('excel')}
                      className="w-full px-4 py-2 text-left text-sm hover:bg-muted flex items-center space-x-2"
                    >
                      <Icon name="Sheet" size={14} />
                      <span>Excel Model</span>
                    </button>
                    <button
                      onClick={() => handleExport('powerpoint')}
                      className="w-full px-4 py-2 text-left text-sm hover:bg-muted flex items-center space-x-2"
                    >
                      <Icon name="Presentation" size={14} />
                      <span>PowerPoint Deck</span>
                    </button>
                    <hr className="my-1" />
                    <button
                      onClick={() => handleExport('package')}
                      className="w-full px-4 py-2 text-left text-sm hover:bg-muted flex items-center space-x-2"
                    >
                      <Icon name="Package" size={14} />
                      <span>Complete Package</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Chart Selection */}
        <div className="flex space-x-1">
          {chartConfigs.map((chart) => (
            <button
              key={chart.id}
              onClick={() => setActiveChart(chart.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-smooth ${
                activeChart === chart.id
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
              title={chart.description}
            >
              <Icon name={chart.icon} size={16} />
              <span>{chart.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Chart Display Area */}
      <div className="flex-1 overflow-y-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>
                {chartConfigs.find(c => c.id === activeChart)?.label || 'Chart'}
              </span>
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm">
                  <Icon name="Maximize2" size={14} />
                </Button>
                <Button variant="ghost" size="sm">
                  <Icon name="Download" size={14} />
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center">
              {renderChart()}
            </div>
          </CardContent>
        </Card>

        {/* Chart Insights */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Icon name="Lightbulb" size={20} />
              <span>Key Insights</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeChart === 'waterfall' && (
                <>
                  <div className="p-4 bg-primary/5 rounded-lg">
                    <h4 className="font-semibold text-blue-800 mb-2">Valuation Components</h4>
                    <p className="text-sm text-primary">
                      The DCF premium contributes the largest positive adjustment to the base multiple valuation,
                      indicating strong cash flow generation prospects.
                    </p>
                  </div>
                  <div className="p-4 bg-success/5 rounded-lg">
                    <h4 className="font-semibold text-green-800 mb-2">Market Position</h4>
                    <p className="text-sm text-success">
                      Comparable analysis suggests the target trades at a discount to market multiples,
                      presenting potential upside opportunity.
                    </p>
                  </div>
                </>
              )}
              
              {activeChart === 'tornado' && (
                <>
                  <div className="p-4 bg-orange-50 rounded-lg">
                    <h4 className="font-semibold text-orange-800 mb-2">Revenue Growth Sensitivity</h4>
                    <p className="text-sm text-orange-700">
                      Revenue growth assumptions have the highest impact on valuation, emphasizing the importance
                      of validating growth projections through market analysis.
                    </p>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <h4 className="font-semibold text-purple-800 mb-2">Margin Sensitivity</h4>
                    <p className="text-sm text-purple-700">
                      EBITDA margin changes significantly impact value, highlighting operational leverage
                      and the importance of cost management initiatives.
                    </p>
                  </div>
                </>
              )}

              {activeChart === 'distribution' && monteCarloResults && (
                <>
                  <div className="p-4 bg-indigo-50 rounded-lg">
                    <h4 className="font-semibold text-indigo-800 mb-2">Probability Analysis</h4>
                    <p className="text-sm text-indigo-700">
                      {(1 - monteCarloResults.riskMetrics.probabilityOfLoss) * 100}% probability of positive returns
                      with median valuation of ${(monteCarloResults.percentiles.p50 / 1000).toFixed(1)}M.
                    </p>
                  </div>
                  <div className="p-4 bg-destructive/5 rounded-lg">
                    <h4 className="font-semibold text-red-800 mb-2">Value at Risk</h4>
                    <p className="text-sm text-destructive">
                      5% probability of valuation below ${(monteCarloResults.riskMetrics.valueAtRisk / 1000).toFixed(1)}M,
                      indicating downside protection at current pricing levels.
                    </p>
                  </div>
                </>
              )}

              {activeChart === 'risk_return' && (
                <>
                  <div className="p-4 bg-teal-50 rounded-lg">
                    <h4 className="font-semibold text-teal-800 mb-2">Risk-Adjusted Returns</h4>
                    <p className="text-sm text-teal-700">
                      Target company offers attractive risk-adjusted returns compared to industry benchmarks,
                      with moderate risk profile and above-average return potential.
                    </p>
                  </div>
                  <div className="p-4 bg-amber-50 rounded-lg">
                    <h4 className="font-semibold text-amber-800 mb-2">Peer Comparison</h4>
                    <p className="text-sm text-amber-700">
                      Positioned favorably relative to peers with similar risk profiles,
                      suggesting potential for multiple expansion upon execution of value creation plan.
                    </p>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default VisualizationDashboard;