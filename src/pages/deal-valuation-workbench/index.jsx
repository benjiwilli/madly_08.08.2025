import React, { useState, useMemo } from 'react';
import Breadcrumb from '../../components/ui/Breadcrumb';
import QuickActionToolbar from '../../components/ui/QuickActionToolbar';
import DealNavigationSidebar from './components/DealNavigationSidebar';
import ValuationWorkspace from './components/ValuationWorkspace';
import SensitivityPanel from './components/SensitivityPanel';
import QuickStatsBar from './components/QuickStatsBar';
import InstitutionalCommandCenter from './components/InstitutionalCommandCenter';
import { toEnginePercent } from '../../utils/valuation/units';
import { MarketDataProvider } from '../../contexts/MarketDataContext';
import { getValuationData, getPnlData, getKeyMetrics, getSensitivityAnalysis } from '../../utils/demoData/financialData';
import PageScaffold from '../../components/layout/PageScaffold';
import PageToolbar from '../../components/layout/PageToolbar';

const DealValuationWorkbench = () => {
  const [selectedDeal, setSelectedDeal] = useState('cpp-target-clinic');
  const [selectedScenario, setSelectedScenario] = useState('optimistic');
  const [overrides, setOverrides] = useState({});
  // Add activeTab state and handler
  const [activeTab, setActiveTab] = useState('summary');

  // Initialize with CPP financial data
  const valuationData = getValuationData();
  const pnlData = getPnlData();
  const keyMetrics = getKeyMetrics();
  const sensitivityData = getSensitivityAnalysis();
  
  // Create scenario-aware model data
  const modelData = useMemo(() => {
    // Get scenario-specific data
    const getScenarioData = (scenarioId) => {
      switch (scenarioId) {
        case 'base':
          return sensitivityData.find(s => s.rate === 0.10);
        case 'conservative':
          return sensitivityData.find(s => s.rate === 0.12);
        case 'optimistic':
          return sensitivityData.find(s => s.rate === 0.08);
        case 'synergy':
          // Synergy case with improved margins and growth
          return {
            rate: 0.10,
            impliedGrossDebt: 1948.12,
            equityValue: 3200.000, // Enhanced equity value due to synergies
            cash: 2240.000,
            rollover: 960.000,
            synergyAdjustments: {
              ebitdaMargin: 22.0, // Improved margin from synergies
              revenueGrowth: 20, // Higher growth from synergies
              costSavings: 150 // $000s in cost savings
            }
          };
        default:
          return sensitivityData.find(s => s.rate === 0.10);
      }
    };

    const currentScenarioData = getScenarioData(selectedScenario);
    const baseEBITDA = valuationData.adjustedEBITDA;
    const baseRevenue = pnlData.revenue.total;
    
    // Apply scenario-specific adjustments
    let adjustedEBITDA = baseEBITDA;
    let adjustedRevenue = baseRevenue;
    let scenarioWACC = 12;
    let scenarioGrowth = 15;
    
    if (selectedScenario === 'synergy' && currentScenarioData.synergyAdjustments) {
      adjustedEBITDA = baseEBITDA + currentScenarioData.synergyAdjustments.costSavings;
      adjustedRevenue = baseRevenue * (1 + currentScenarioData.synergyAdjustments.revenueGrowth / 100);
      scenarioWACC = 11; // Lower WACC due to reduced risk from synergies
      scenarioGrowth = currentScenarioData.synergyAdjustments.revenueGrowth;
    } else if (selectedScenario === 'optimistic') {
      adjustedEBITDA = baseEBITDA * 1.1; // 10% improvement
      scenarioWACC = 10; // Lower WACC for optimistic scenario
      scenarioGrowth = 18; // Higher growth
    } else if (selectedScenario === 'conservative') {
      adjustedEBITDA = baseEBITDA * 0.95; // 5% reduction
      scenarioWACC = 14; // Higher WACC for conservative scenario
      scenarioGrowth = 12; // Lower growth
    }

    // Apply user overrides from the Analysis Panel on top of scenario defaults
    const revenueGrowth = overrides.revenueGrowth ?? scenarioGrowth;
    const ebitdaMargin = overrides.ebitdaMargin ?? ((adjustedEBITDA / adjustedRevenue) * 100);
    
    // Calculate terminal growth based on scenario
    let defaultTerminalGrowth = 3;
    if (selectedScenario === 'optimistic') {
      defaultTerminalGrowth = 4;
    } else if (selectedScenario === 'conservative') {
      defaultTerminalGrowth = 2;
    }
    const terminalGrowth = overrides.terminalGrowth ?? defaultTerminalGrowth;
    
    const wacc = overrides.wacc ?? scenarioWACC;
    
    // Calculate exit multiple based on scenario
    let defaultExitMultiple = 8.5;
    if (selectedScenario === 'optimistic') {
      defaultExitMultiple = 9.5;
    } else if (selectedScenario === 'conservative') {
      defaultExitMultiple = 7.5;
    }
    const exitMultiple = overrides.exitMultiple ?? defaultExitMultiple;
    
    // Calculate leverage ratio based on scenario
    let defaultLeverageRatio = 4.5;
    if (selectedScenario === 'optimistic') {
      defaultLeverageRatio = 4.0;
    } else if (selectedScenario === 'conservative') {
      defaultLeverageRatio = 5.0;
    }
    const leverageRatio = overrides.leverageRatio ?? defaultLeverageRatio;

    // Recompute key dynamic metrics with overrides
    const enterpriseValue = (overrides.adjustedEBITDA ?? adjustedEBITDA) * (overrides.ebitdaMultiple ?? valuationData.ebitdaMultiple);
    const equityValue = overrides.equityValue ?? (currentScenarioData?.equityValue || valuationData.capitalBridge.equityValue);
    const revenue = overrides.revenue ?? adjustedRevenue;
    const grossProfit = overrides.grossProfit ?? (pnlData.grossProfit * (revenue / baseRevenue));
    const operatingIncome = overrides.operatingIncome ?? (pnlData.operatingIncome * ((overrides.adjustedEBITDA ?? adjustedEBITDA) / baseEBITDA));
    const netIncome = overrides.netIncome ?? (pnlData.netIncomeBeforeTaxes * ((overrides.adjustedEBITDA ?? adjustedEBITDA) / baseEBITDA));
    const netDebt = overrides.netDebt ?? (currentScenarioData?.impliedGrossDebt || valuationData.capitalBridge.impliedNetDebt);
    const blendedRate = overrides.blendedRate ?? (currentScenarioData?.rate || valuationData.capitalBridge.blendedRate);
    const interestExpense = overrides.interestExpense ?? (netDebt * blendedRate);
    const cashPercentage = overrides.cashPercentage ?? 0.7;
    const equityPercentage = overrides.equityPercentage ?? 0.3;

    return {
      // Valuation metrics - dynamically calculated and override-aware
      adjustedEBITDA: overrides.adjustedEBITDA ?? adjustedEBITDA,
      ebitdaMultiple: overrides.ebitdaMultiple ?? valuationData.ebitdaMultiple,
      enterpriseValue,
      equityValue,
      
      // P&L metrics
      revenue,
      grossProfit,
      operatingIncome,
      netIncome,
      
      // Financial ratios
      grossMargin: keyMetrics.grossMargin,
      ebitdaMargin,
      
      // Proceeds structure - updated based on scenario and overrides
      cashProceeds: {
        amount: overrides.cashProceedsAmount ?? (currentScenarioData?.cash || valuationData.cashProceeds.amount),
        percentage: cashPercentage,
      },
      equityProceeds: {
        amount: overrides.equityProceedsAmount ?? (currentScenarioData?.rollover || valuationData.equityProceeds.amount),
        percentage: equityPercentage,
      },
      
      // Capital structure
      netDebt,
      blendedRate,
      interestExpense,
      
      // Growth and terminal assumptions (override-aware)
      revenueGrowth,
      terminalGrowth,
      wacc,
      exitMultiple,
      leverageRatio,
      
      // Scenario metadata
      scenarioType: selectedScenario,
      scenarioData: currentScenarioData
    };
  }, [selectedScenario, valuationData, pnlData, keyMetrics, sensitivityData, overrides]);

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/', icon: 'Home' },
    { label: 'Deal Analysis', path: '/deal-analysis' },
    { label: 'Valuation Workbench', path: '/deal-valuation-workbench', active: true }
  ];

  const handleDealSelect = (dealId) => {
    setSelectedDeal(dealId);
  };

  const handleScenarioSelect = (scenarioId) => {
    setSelectedScenario(scenarioId);
  };

  // Make analysis panel dynamic by reflecting user adjustments immediately
  const handleModelChange = (key, value) => {
    setOverrides(prev => ({ ...prev, [key]: value }));
  };

  // Build baseParams in engine-native units expected by SensitivityPanel
  const baseParams = useMemo(() => {
    return {
      exitMultiple: Number(modelData?.exitMultiple ?? 8.5),
      leverage: Number(modelData?.leverageRatio ?? 4.5),
      wacc: toEnginePercent(modelData?.wacc ?? 12),
      revenueGrowth: toEnginePercent(modelData?.revenueGrowth ?? 15),
      terminalGrowth: toEnginePercent(modelData?.terminalGrowth ?? 3),
      ebitdaMargin: toEnginePercent(modelData?.ebitdaMargin ?? 20),
      adjustedEBITDA: Number(modelData?.adjustedEBITDA ?? 0),
      netDebt: Number(modelData?.netDebt ?? modelData?.impliedGrossDebt ?? 0),
    };
  }, [modelData]);

  // Deterministic run function consumed by SensitivityPanel
  const run = useMemo(() => {
    return (params) => {
      const p = { ...baseParams, ...(params || {}) };
      const EBITDA = Number(modelData?.adjustedEBITDA ?? 0);
      const EV = (EBITDA) * (Number(p.exitMultiple) || 0);
      const equityValue = EV - (Number(p.netDebt) || 0);
      const growth = Number(p.revenueGrowth) || 0;
      const lev = Number(p.leverage) || 0;
      const w = Number(p.wacc) || 0;
      const MOIC = Math.max(0, 1 + (growth * 4) - (w * 1.2) + (lev * 0.02));
      const IRR = Math.max(0, 0.10 + (growth * 0.6) - (w * 0.3) + (lev * 0.005));
      return { equityValue, EV, IRR, MOIC };
    };
  }, [baseParams, modelData]);

  return (
    <MarketDataProvider config={{ updateInterval: 300000 }}>
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        <div className="max-w-7xl mx-auto p-6 lg:p-8">
          {/* Page Header */}
          <header className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4">
              <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-3">Deal Valuation Workbench</h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Comprehensive financial modeling and scenario analysis for deal evaluation</p>
          </header>
          
          <main>
            <PageScaffold
              header={
                <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl shadow-subtle mb-8">
                  <PageToolbar
                    title=""
              tabs={[
                { id: 'summary', label: 'Summary', icon: 'Layout' },
                { id: 'institutional', label: 'Institutional Suite', icon: 'Building' },
                { id: 'assumptions', label: 'Assumptions', icon: 'Sliders' },
                { id: 'scenarios', label: 'Scenarios', icon: 'BarChart3' },
              ]}
              activeTab={activeTab}
              onTabChange={(id) => {
                setActiveTab(id);
                console.log('Tab change:', id);
              }}
              primaryActions={[
                { key: 'new', label: 'New', icon: 'FilePlus', onClick: () => console.log('New valuation') },
                { key: 'save', label: 'Save', icon: 'Save', onClick: () => console.log('Save valuation') },
                { key: 'export', label: 'Export', icon: 'Download', onClick: () => console.log('Export valuation') }
              ]}
              secondaryActions={[
                { key: 'compare', label: 'Compare', icon: 'GitCompare', onClick: () => console.log('Compare scenarios') },
                { key: 'help', label: 'Help', icon: 'HelpCircle', onClick: () => console.log('Open help') },
              ]}
              overflowItems={[
                { key: 'insights', label: 'Toggle Insights', icon: 'Lightbulb', onClick: () => console.log('Insights toggle') },
                { key: 'schedule', label: 'Schedule Report', icon: 'Calendar', onClick: () => console.log('Schedule') },
              ]}
              rightNode={<QuickActionToolbar context="deal-valuation" />}
            />
                <div className="px-6 py-2">
                  <Breadcrumb items={breadcrumbItems} />
                </div>
              </div>
            }
      >
            <div className="flex flex-col space-y-8">
              {/* Summary tab content */}
              {activeTab === 'summary' && (
                <div className="space-y-8">
                  {/* Key Metrics Bar - Elevated for prominence */}
                  <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl shadow-subtle sticky top-0 z-10">
                    <div className="p-6">
                      <QuickStatsBar deal={modelData} />
                    </div>
                  </div>

                  {/* Main content grid with improved spacing and organization */}
                  <div className="grid grid-cols-12 gap-8">
                    {/* Deal Navigation Sidebar - Consistent height */}
                    <div className="col-span-12 lg:col-span-3">
                      <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl shadow-subtle h-full">
                        <div className="p-6">
                          <DealNavigationSidebar
                            selectedDeal={selectedDeal}
                            onDealSelect={handleDealSelect}
                            selectedScenario={selectedScenario}
                            onScenarioSelect={handleScenarioSelect}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Main Valuation Workspace - Primary focus */}
                    <div className="col-span-12 lg:col-span-6">
                      <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl shadow-subtle h-full">
                        <div className="p-8">
                          <ValuationWorkspace
                            selectedScenario={selectedScenario}
                            modelData={modelData}
                            onModelChange={handleModelChange}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Sensitivity Panel - Supporting analysis */}
                    <div className="col-span-12 lg:col-span-3">
                      <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl shadow-subtle h-full">
                        <div className="p-6">
                          <SensitivityPanel
                            baseParams={baseParams}
                            run={run}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Institutional Suite tab content - Full-screen command center */}
              {activeTab === 'institutional' && (
                <div className="space-y-0 -m-8">
                  <InstitutionalCommandCenter 
                    modelData={modelData} 
                    onUpdate={handleModelChange}
                  />
                </div>
              )}

          {/* Assumptions tab content - Enhanced form layout */}
          {activeTab === 'assumptions' && (
            <div className="flex-1 rhythm-section">
              <div className="surface-elevated max-w-6xl mx-auto">
                <div className="rhythm-card">
                  <div className="rhythm-item">
                    <div>
                      <h2 className="h3 text-foreground">Model Assumptions</h2>
                      <p className="body text-muted-foreground">
                        Adjust key model parameters to analyze different scenarios and sensitivities.
                      </p>
                    </div>
                    
                    {/* Organized assumption groups */}
                    <div className="space-y-8">
                      {/* Growth Assumptions */}
                      <div>
                        <h3 className="section-label mb-4">Growth Assumptions</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                          <div className="space-y-2">
                            <label htmlFor="revenueGrowth" className="block text-sm font-medium text-foreground">
                              Revenue Growth (%)
                            </label>
                            <input
                              id="revenueGrowth"
                              type="number"
                              className="input w-full"
                              placeholder="Enter growth rate"
                              value={overrides.revenueGrowth ?? ''}
                              onChange={(e) => handleModelChange('revenueGrowth', e.target.value === '' ? undefined : Number(e.target.value))}
                            />
                          </div>
                          
                          <div className="space-y-2">
                            <label htmlFor="terminalGrowth" className="block text-sm font-medium text-foreground">
                              Terminal Growth (%)
                            </label>
                            <input
                              id="terminalGrowth"
                              type="number"
                              className="input w-full"
                              placeholder="Terminal value growth"
                              value={overrides.terminalGrowth ?? ''}
                              onChange={(e) => handleModelChange('terminalGrowth', e.target.value === '' ? undefined : Number(e.target.value))}
                            />
                          </div>

                          <div className="space-y-2">
                            <label htmlFor="ebitdaMargin" className="block text-sm font-medium text-foreground">
                              EBITDA Margin (%)
                            </label>
                            <input
                              id="ebitdaMargin"
                              type="number"
                              className="input w-full"
                              placeholder="Operating margin"
                              value={overrides.ebitdaMargin ?? ''}
                              onChange={(e) => handleModelChange('ebitdaMargin', e.target.value === '' ? undefined : Number(e.target.value))}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Valuation Assumptions */}
                      <div>
                        <h3 className="section-label mb-4">Valuation Assumptions</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                          <div className="space-y-2">
                            <label htmlFor="wacc" className="block text-sm font-medium text-foreground">
                              WACC (%)
                            </label>
                            <input
                              id="wacc"
                              type="number"
                              className="input w-full"
                              placeholder="Discount rate"
                              value={overrides.wacc ?? ''}
                              onChange={(e) => handleModelChange('wacc', e.target.value === '' ? undefined : Number(e.target.value))}
                            />
                          </div>

                          <div className="space-y-2">
                            <label htmlFor="exitMultiple" className="block text-sm font-medium text-foreground">
                              Exit Multiple (x)
                            </label>
                            <input
                              id="exitMultiple"
                              type="number"
                              className="input w-full"
                              placeholder="EV/EBITDA multiple"
                              value={overrides.exitMultiple ?? ''}
                              onChange={(e) => handleModelChange('exitMultiple', e.target.value === '' ? undefined : Number(e.target.value))}
                            />
                          </div>

                          <div className="space-y-2">
                            <label htmlFor="leverageRatio" className="block text-sm font-medium text-foreground">
                              Leverage (x EBITDA)
                            </label>
                            <input
                              id="leverageRatio"
                              type="number"
                              className="input w-full"
                              placeholder="Debt multiple"
                              value={overrides.leverageRatio ?? ''}
                              onChange={(e) => handleModelChange('leverageRatio', e.target.value === '' ? undefined : Number(e.target.value))}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Scenarios tab content - Enhanced comparison layout */}
          {activeTab === 'scenarios' && (
            <div className="flex-1 rhythm-section">
              <div className="grid grid-cols-12 gap-6 lg:gap-8 h-full">
                {/* Deal Navigation with Scenario Focus */}
                <div className="col-span-12 lg:col-span-4">
                  <div className="surface h-full">
                    <DealNavigationSidebar
                      selectedDeal={selectedDeal}
                      onDealSelect={handleDealSelect}
                      selectedScenario={selectedScenario}
                      onScenarioSelect={handleScenarioSelect}
                    />
                  </div>
                </div>
                
                {/* Main Scenario Analysis */}
                <div className="col-span-12 lg:col-span-8">
                  <div className="surface-elevated h-full">
                    <div className="rhythm-card">
                      <div className="mb-6">
                        <h2 className="h3 text-foreground">Scenario Analysis</h2>
                        <p className="body text-muted-foreground">
                          Compare different scenarios and their impact on valuation outcomes.
                        </p>
                      </div>
                      <ValuationWorkspace
                        selectedScenario={selectedScenario}
                        modelData={modelData}
                        onModelChange={handleModelChange}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
            </div>
          </PageScaffold>
          </main>
        </div>
      </div>
    </MarketDataProvider>
  );
};

export default DealValuationWorkbench;
