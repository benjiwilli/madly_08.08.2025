/**
 * Scenario Planning Tools
 * Advanced Monte Carlo simulations, stress testing, and financial modeling
 */

import React, { useState, useEffect, useCallback } from 'react';
import { 
  TrendingUp, 
  BarChart3, 
  Target, 
  Zap,
  Plus,
  Search,
  Settings,
  Play,
  AlertTriangle,
  CheckCircle,
  Clock,
  Activity,
  PieChart,
  LineChart,
  FileText
} from 'lucide-react';

// Layout Components
// Replace named Breadcrumb exports with the app's default Breadcrumb component (items-prop API)
import Breadcrumb from '../components/ui/Breadcrumb';
import QuickActionToolbar from '../components/ui/QuickActionToolbar';
import PageToolbar from '../components/layout/PageToolbar';

import { scenarioService } from '../services/scenarioService';
import { SCENARIO_TYPE_CONFIG } from '../models/ScenarioModels';

const ScenarioPlanning = () => {
  console.log('🚀 ScenarioPlanning component initializing...');
  
  const [activeTab, setActiveTab] = useState('overview');
  const [scenarios, setScenarios] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [activeSimulations, setActiveSimulations] = useState(new Map());
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState({
    type: '',
    status: '',
    company: ''
  });

  const updateSimulationStatuses = useCallback(async () => {
    const runningScenarios = scenarios.filter(s => s.status === 'running');
    if (runningScenarios.length === 0) return;

    const statusUpdates = new Map();
    for (const scenario of runningScenarios) {
      try {
        const status = await scenarioService.getSimulationStatus(scenario.id);
        if (status) {
          statusUpdates.set(scenario.id, status);
        }
      } catch (error) {
        console.error('Error checking simulation status:', error);
      }
    }
    setActiveSimulations(statusUpdates);
  }, [scenarios]);

  useEffect(() => {
    loadScenarioData();
  }, []);

  useEffect(() => {
    // Set up polling for active simulations only when there are running scenarios
    const runningScenarios = scenarios.filter(s => s.status === 'running');
    if (runningScenarios.length === 0) return;

    const interval = setInterval(() => {
      updateSimulationStatuses();
    }, 2000);

    return () => clearInterval(interval);
  }, [scenarios, updateSimulationStatuses]);

  const loadScenarioData = async () => {
    try {
      setLoading(true);
      
      console.log('Loading scenario data...');
      
      // Add fallback data in case service fails
      const fallbackScenarios = [];
      const fallbackTemplates = [];
      const fallbackAnalytics = {
        total_scenarios: 0,
        by_type: {},
        by_status: {},
        execution_stats: {
          total_runtime: 0,
          average_runtime: 0,
          completed_simulations: 0
        },
        recent_activity: []
      };
      
      try {
        const [scenariosData, templatesData, analyticsData] = await Promise.all([
          scenarioService.getAllScenarios(),
          scenarioService.getAllTemplates(),
          scenarioService.getScenarioAnalytics()
        ]);

        console.log('Scenario data loaded:', { 
          scenarios: scenariosData?.length, 
          templates: templatesData?.length, 
          analytics: analyticsData 
        });

        setScenarios(scenariosData || fallbackScenarios);
        setTemplates(templatesData || fallbackTemplates);
        setAnalytics(analyticsData || fallbackAnalytics);
      } catch (serviceError) {
        console.warn('Scenario service failed, using fallback data:', serviceError);
        setScenarios(fallbackScenarios);
        setTemplates(fallbackTemplates);
        setAnalytics(fallbackAnalytics);
      }
    } catch (error) {
      console.error('Error loading scenario data:', error);
      // Set default empty values on error
      setScenarios([]);
      setTemplates([]);
      setAnalytics({
        total_scenarios: 0,
        by_type: {},
        by_status: {},
        execution_stats: {
          total_runtime: 0,
          average_runtime: 0,
          completed_simulations: 0
        },
        recent_activity: []
      });
    } finally {
      setLoading(false);
    }
  };

  const runScenario = async (scenarioId) => {
    try {
      // Update UI to show running status
      setScenarios(prev => prev.map(s => 
        s.id === scenarioId ? { ...s, status: 'running' } : s
      ));

      console.log('Running scenario:', scenarioId);
      const result = await scenarioService.runScenario(scenarioId);
      
      // Update with completed results
      setScenarios(prev => prev.map(s => 
        s.id === scenarioId ? result.scenario : s
      ));

      // Refresh analytics
      try {
        const updatedAnalytics = await scenarioService.getScenarioAnalytics();
        setAnalytics(updatedAnalytics);
      } catch (analyticsError) {
        console.warn('Failed to refresh analytics:', analyticsError);
      }
    } catch (error) {
      console.error('Error running scenario:', error);
      // Revert status on error
      setScenarios(prev => prev.map(s => 
        s.id === scenarioId ? { ...s, status: 'failed' } : s
      ));
      
      // Show user-friendly error
      alert(`Failed to run scenario: ${error.message || 'Unknown error'}`);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'text-success bg-success/10';
      case 'running': return 'text-primary bg-primary/10';
      case 'failed': return 'text-destructive bg-destructive/10';
      case 'draft': return 'text-warning bg-warning/10';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return CheckCircle;
      case 'running': return Activity;
      case 'failed': return AlertTriangle;
      case 'draft': return Clock;
      default: return Clock;
    }
  };

  const formatExecutionTime = (ms) => {
    if (!ms) return 'N/A';
    if (ms < 1000) return `${ms}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
    return `${(ms / 60000).toFixed(1)}m`;
  };

  const filteredScenarios = scenarios.filter(scenario => {
    const matchesSearch = !searchQuery || 
      scenario.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      scenario.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = !selectedFilters.type || scenario.type === selectedFilters.type;
    const matchesStatus = !selectedFilters.status || scenario.status === selectedFilters.status;
    const matchesCompany = !selectedFilters.company || scenario.portfolio_company_id === selectedFilters.company;

    return matchesSearch && matchesType && matchesStatus && matchesCompany;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-muted/50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading Scenario Planning Tools...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Page Header */}
      <PageToolbar
        title="Scenario Planning Tools"
        subtitle="Advanced Monte Carlo simulations and financial modeling"
        primaryActions={[
          { key: 'new-scenario', label: 'New Scenario', icon: 'Plus', onClick: () => console.log('New Scenario') },
          { key: 'templates', label: 'Templates', icon: 'FileText', onClick: () => console.log('Templates') },
        ]}
        secondaryActions={[]}
      />
      {/* Breadcrumb in padded container under toolbar */}
      <div className="px-4 md:px-6 pt-4">
        <Breadcrumb
          items={[
            { label: 'Dashboard', path: '/dashboard', icon: 'Home' },
            { label: 'Scenario Planning Tools', path: '/scenario-planning', active: true }
          ]}
          className="mt-1"
        />
      </div>

      {/* Quiet summary band (if KPIs exist) */}
      <div className="px-4 md:px-6 mt-4">
        <div className="surface">
          <div className="rhythm-card">
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-12 md:col-span-3">
                <div className="text-sm text-muted-foreground">Total Scenarios</div>
                <div className="text-2xl font-semibold">{analytics?.total_scenarios || 0}</div>
              </div>
              <div className="col-span-12 md:col-span-3">
                <div className="text-sm text-muted-foreground">Avg Runtime</div>
                <div className="text-2xl font-semibold">
                  {analytics?.execution_stats?.average_runtime
                    ? `${(analytics.execution_stats.average_runtime / 1000).toFixed(1)}s`
                    : 'N/A'}
                </div>
              </div>
              <div className="col-span-12 md:col-span-3">
                <div className="text-sm text-muted-foreground">Completed Runs</div>
                <div className="text-2xl font-semibold">{analytics?.execution_stats?.completed_simulations || 0}</div>
              </div>
              <div className="col-span-12 md:col-span-3">
                <div className="text-sm text-muted-foreground">Active Runs</div>
                <div className="text-2xl font-semibold">{analytics?.by_status?.running || 0}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="px-4 md:px-6 mt-4">
        <div className="surface">
          <div className="rhythm-card">
            <div className="flex space-x-8 border-b border-border -mx-2">
              {[
                { id: 'overview', label: 'Portfolio Overview', icon: BarChart3 },
                { id: 'scenarios', label: 'Scenarios', icon: TrendingUp },
                { id: 'templates', label: 'Templates', icon: FileText },
                { id: 'simulations', label: 'Active Simulations', icon: Activity },
                { id: 'analytics', label: 'Analytics', icon: PieChart }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-2 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                  }`}
                >
                  <tab.icon className="h-5 w-5" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Content area */}
      <div className="px-4 md:px-6 mt-6">
        <div className="surface">
          <div className="rhythm-card">
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-12">
                {activeTab === 'overview' && (
                  <ScenarioOverview 
                    analytics={analytics}
                    scenarios={scenarios}
                    templates={templates}
                    runScenario={runScenario}
                  />
                )}

                {activeTab === 'scenarios' && (
                  <ScenariosView
                    scenarios={filteredScenarios}
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    selectedFilters={selectedFilters}
                    setSelectedFilters={setSelectedFilters}
                    getStatusColor={getStatusColor}
                    getStatusIcon={getStatusIcon}
                    formatExecutionTime={formatExecutionTime}
                    runScenario={runScenario}
                    activeSimulations={activeSimulations}
                  />
                )}

                {activeTab === 'templates' && (
                  <TemplatesView
                    templates={templates}
                  />
                )}

                {activeTab === 'simulations' && (
                  <SimulationsView
                    scenarios={scenarios.filter(s => s.status === 'running')}
                    activeSimulations={activeSimulations}
                    formatExecutionTime={formatExecutionTime}
                  />
                )}

                {activeTab === 'analytics' && (
                  <AnalyticsView
                    analytics={analytics}
                    scenarios={scenarios}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Action Toolbar */}
      <QuickActionToolbar
        actions={[
          { key: 'new-scenario', label: 'New Scenario', icon: 'Plus', onClick: () => console.log('New Scenario') },
          { key: 'monte-carlo', label: 'Monte Carlo', icon: 'TrendingUp', onClick: () => console.log('Monte Carlo') },
          { key: 'stress-test', label: 'Stress Test', icon: 'AlertTriangle', onClick: () => console.log('Stress Test') },
          { key: 'templates', label: 'Browse Templates', icon: 'FileText', onClick: () => console.log('Templates') }
        ]}
      />
    </div>
  );
};

// Scenario Overview Component
const ScenarioOverview = ({ analytics, scenarios, templates, runScenario }) => {
  if (!analytics) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading analytics...</p>
        </div>
      </div>
    );
  }

  const recentScenarios = (scenarios || [])
    .sort((a, b) => new Date(b.updated_at || 0) - new Date(a.updated_at || 0))
    .slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Scenarios</p>
              <p className="text-2xl font-bold text-foreground">{analytics.total_scenarios || 0}</p>
            </div>
            <div className="bg-primary/10 p-3 rounded-lg">
              <TrendingUp className="h-6 w-6 text-primary" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-success">{(analytics.by_status && analytics.by_status.completed) || 0} completed</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Avg Runtime</p>
              <p className="text-2xl font-bold text-foreground">
                {(analytics.execution_stats && analytics.execution_stats.average_runtime) ? 
                  `${(analytics.execution_stats.average_runtime / 1000).toFixed(1)}s` : 
                  'N/A'
                }
              </p>
            </div>
            <div className="bg-success/10 p-3 rounded-lg">
              <Clock className="h-6 w-6 text-success" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <Activity className="h-4 w-4 text-blue-500 mr-1" />
            <span className="text-muted-foreground">{(analytics.execution_stats && analytics.execution_stats.completed_simulations) || 0} runs</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Templates</p>
              <p className="text-2xl font-bold text-foreground">{(templates && templates.length) || 0}</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-lg">
              <FileText className="h-6 w-6 text-primary" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <Target className="h-4 w-4 text-purple-500 mr-1" />
            <span className="text-muted-foreground">Ready to use</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Active Runs</p>
              <p className="text-2xl font-bold text-foreground">{(analytics.by_status && analytics.by_status.running) || 0}</p>
            </div>
            <div className="bg-warning/10 p-3 rounded-lg">
              <Zap className="h-6 w-6 text-warning" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <Activity className="h-4 w-4 text-yellow-500 mr-1" />
            <span className="text-muted-foreground">Currently processing</span>
          </div>
        </div>
      </div>

      {/* Scenario Types Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">Scenario Types</h3>
          <div className="space-y-3">
            {analytics.by_type && Object.entries(analytics.by_type).map(([type, count]) => {
              const typeConfig = SCENARIO_TYPE_CONFIG[type];
              return (
                <div key={type} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      type === 'monte_carlo' ? 'bg-primary/50' :
                      type === 'stress_test' ? 'bg-destructive/50' :
                      type === 'sensitivity' ? 'bg-success/50' :
                      type === 'optimization' ? 'bg-purple-500' : 'bg-muted/500'
                    }`}></div>
                    <span className="text-sm font-medium text-foreground">
                      {typeConfig?.name || type}
                    </span>
                  </div>
                  <span className="text-sm text-foreground font-semibold">{count}</span>
                </div>
              );
            })}
            {(!analytics.by_type || Object.keys(analytics.by_type).length === 0) && (
              <div className="text-sm text-muted-foreground text-center py-4">
                No scenarios created yet
              </div>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {analytics.recent_activity && analytics.recent_activity.length > 0 ? 
              analytics.recent_activity.slice(0, 5).map((activity, index) => (
                <div key={activity.id || index} className="flex items-start space-x-3">
                  <div className={`w-2 h-2 rounded-full mt-2 ${
                    activity.status === 'completed' ? 'bg-success/50' :
                    activity.status === 'running' ? 'bg-primary/50' :
                    activity.status === 'failed' ? 'bg-destructive/50' : 'bg-muted/500'
                  }`}></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground">
                      {activity.name}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {SCENARIO_TYPE_CONFIG[activity.type]?.name || activity.type} • 
                      {activity.created_by} • 
                      {activity.updated_at ? new Date(activity.updated_at).toLocaleDateString() : 'Unknown date'}
                    </p>
                  </div>
                </div>
              )) : (
                <div className="text-sm text-muted-foreground text-center py-4">
                  No recent activity
                </div>
              )
            }
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <h3 className="text-lg font-semibold text-foreground mb-4">Recent Scenarios</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recentScenarios.map(scenario => (
            <div key={scenario.id} className="border border-border rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-medium text-foreground text-sm">{scenario.name}</h4>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  scenario.status === 'completed' ? 'bg-success/10 text-green-800' :
                  scenario.status === 'running' ? 'bg-primary/10 text-blue-800' :
                  scenario.status === 'failed' ? 'bg-destructive/10 text-red-800' :
                  'bg-muted text-foreground'
                }`}>
                  {scenario.status}
                </span>
              </div>
              
              <p className="text-xs text-muted-foreground mb-3">{scenario.description}</p>
              
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  {SCENARIO_TYPE_CONFIG[scenario.type]?.name || scenario.type}
                </span>
                <div className="flex items-center space-x-2">
                  <button 
                    onClick={() => runScenario(scenario.id)}
                    disabled={scenario.status === 'running'}
                    className="text-primary hover:text-primary text-xs font-medium disabled:opacity-50"
                  >
                    {scenario.status === 'running' ? 'Running...' : 'Run'}
                  </button>
                  <button className="text-muted-foreground hover:text-foreground text-xs font-medium">
                    View
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Scenarios View Component
const ScenariosView = ({ 
  scenarios, 
  searchQuery, 
  setSearchQuery, 
  selectedFilters, 
  setSelectedFilters,
  getStatusColor,
  getStatusIcon,
  formatExecutionTime,
  runScenario,
  activeSimulations
}) => {
  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search scenarios..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <select
              value={selectedFilters.type}
              onChange={(e) => setSelectedFilters(prev => ({ ...prev, type: e.target.value }))}
              className="border border-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Types</option>
              {Object.entries(SCENARIO_TYPE_CONFIG).map(([key, config]) => (
                <option key={key} value={key}>{config.name}</option>
              ))}
            </select>
            
            <select
              value={selectedFilters.status}
              onChange={(e) => setSelectedFilters(prev => ({ ...prev, status: e.target.value }))}
              className="border border-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Status</option>
              <option value="draft">Draft</option>
              <option value="running">Running</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Scenarios Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {scenarios.map(scenario => {
          const StatusIcon = getStatusIcon(scenario.status);
          const simulationStatus = activeSimulations.get(scenario.id);
          
          return (
            <div key={scenario.id} className="bg-white rounded-lg shadow-sm border border-border hover:shadow-md transition-shadow">
              <div className="p-6">
                {/* Scenario Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-foreground mb-1">{scenario.name}</h3>
                    <p className="text-sm text-muted-foreground mb-2">{scenario.description}</p>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getStatusColor(scenario.status)}`}>
                        <StatusIcon className="h-3 w-3" />
                        <span>{scenario.status}</span>
                      </span>
                      <span className="px-2 py-1 bg-muted text-foreground rounded-full text-xs font-medium">
                        {SCENARIO_TYPE_CONFIG[scenario.type]?.name || scenario.type}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Progress Bar for Running Simulations */}
                {scenario.status === 'running' && simulationStatus && (
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-foreground">Simulation Progress</span>
                      <span className="text-sm text-muted-foreground">
                        {Math.round((simulationStatus.progress || 0) * 100)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(simulationStatus.progress || 0) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                )}

                {/* Scenario Metrics */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Variables</p>
                    <p className="text-sm font-semibold text-foreground">{scenario.variables?.length || 0}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Outputs</p>
                    <p className="text-sm font-semibold text-foreground">{scenario.output_metrics?.length || 0}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Iterations</p>
                    <p className="text-sm font-semibold text-foreground">
                      {scenario.iterations?.toLocaleString() || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Runtime</p>
                    <p className="text-sm font-semibold text-foreground">
                      {formatExecutionTime(scenario.execution_time)}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="text-xs text-muted-foreground">
                    {scenario.last_run ? 
                      `Last run: ${new Date(scenario.last_run).toLocaleDateString()}` :
                      `Created: ${new Date(scenario.created_at).toLocaleDateString()}`
                    }
                  </div>
                  <div className="flex items-center space-x-2">
                    <button 
                      onClick={() => runScenario(scenario.id)}
                      disabled={scenario.status === 'running'}
                      className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-1"
                    >
                      <Play className="h-3 w-3" />
                      <span>{scenario.status === 'running' ? 'Running...' : 'Run'}</span>
                    </button>
                    <button className="text-primary hover:text-primary text-sm font-medium">
                      View Results
                    </button>
                    <button className="p-1 text-gray-400 hover:text-muted-foreground">
                      <Settings className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {scenarios.length === 0 && (
        <div className="text-center py-12">
          <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No scenarios found</h3>
          <p className="text-muted-foreground">Create your first scenario or adjust your search criteria.</p>
        </div>
      )}
    </div>
  );
};

// Templates View Component
const TemplatesView = ({ templates }) => {
  return (
    <div className="space-y-6">
      {/* Templates Header */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Scenario Templates</h2>
            <p className="text-muted-foreground">Pre-configured templates for common scenario types</p>
          </div>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2">
            <Plus className="h-4 w-4" />
            <span>New Template</span>
          </button>
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {templates.map(template => (
          <div key={template.id} className="bg-white rounded-lg shadow-sm border border-border hover:shadow-md transition-shadow">
            <div className="p-6">
              {/* Template Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground mb-1">{template.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{template.description}</p>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-1 bg-primary/10 text-blue-800 rounded-full text-xs font-medium">
                      {SCENARIO_TYPE_CONFIG[template.type]?.name || template.type}
                    </span>
                    <span className="px-2 py-1 bg-muted text-foreground rounded-full text-xs font-medium capitalize">
                      {template.category}
                    </span>
                  </div>
                </div>
              </div>

              {/* Template Stats */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-xs text-muted-foreground">Usage Count</p>
                  <p className="text-sm font-semibold text-foreground">{template.usage_count}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Rating</p>
                  <p className="text-sm font-semibold text-foreground">{template.rating}/5.0</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Variables</p>
                  <p className="text-sm font-semibold text-foreground">{template.variable_templates?.length || 0}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Metrics</p>
                  <p className="text-sm font-semibold text-foreground">{template.metric_templates?.length || 0}</p>
                </div>
              </div>

              {/* Template Tags */}
              {template.tags && template.tags.length > 0 && (
                <div className="mb-4">
                  <div className="flex flex-wrap gap-1">
                    {template.tags.slice(0, 3).map(tag => (
                      <span key={tag} className="px-2 py-1 bg-muted text-foreground rounded text-xs">
                        {tag}
                      </span>
                    ))}
                    {template.tags.length > 3 && (
                      <span className="px-2 py-1 bg-muted text-foreground rounded text-xs">
                        +{template.tags.length - 3}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div className="text-xs text-muted-foreground">
                  {template.default_iterations?.toLocaleString()} iterations
                </div>
                <div className="flex items-center space-x-2">
                  <button className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">
                    Use Template
                  </button>
                  <button className="text-primary hover:text-primary text-sm font-medium">
                    Preview
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Simulations View Component
const SimulationsView = ({ scenarios, activeSimulations, formatExecutionTime }) => {
  return (
    <div className="space-y-6">
      {/* Simulations Header */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Activity className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Active Simulations</h2>
            <p className="text-muted-foreground">Monitor real-time scenario execution</p>
          </div>
        </div>
      </div>

      {scenarios.length > 0 ? (
        <div className="space-y-4">
          {scenarios.map(scenario => {
            const simulationStatus = activeSimulations.get(scenario.id);
            
            return (
              <div key={scenario.id} className="bg-white rounded-lg shadow-sm border border-border p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">{scenario.name}</h3>
                    <p className="text-sm text-muted-foreground">{scenario.description}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                    <span className="text-sm text-primary font-medium">Running</span>
                  </div>
                </div>

                {simulationStatus && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-foreground">Progress</span>
                      <span className="text-sm text-muted-foreground">
                        {Math.round((simulationStatus.progress || 0) * 100)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(simulationStatus.progress || 0) * 100}%` }}
                      ></div>
                    </div>
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>
                        Started: {new Date(simulationStatus.startTime).toLocaleTimeString()}
                      </span>
                      <span>
                        Runtime: {formatExecutionTime(Date.now() - simulationStatus.startTime)}
                      </span>
                    </div>
                  </div>
                )}

                <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Type:</span>
                    <span className="ml-1 font-medium">
                      {SCENARIO_TYPE_CONFIG[scenario.type]?.name || scenario.type}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Iterations:</span>
                    <span className="ml-1 font-medium">{scenario.iterations?.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Variables:</span>
                    <span className="ml-1 font-medium">{scenario.variables?.length || 0}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-border p-12 text-center">
          <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No Active Simulations</h3>
          <p className="text-muted-foreground">All scenarios are currently idle. Start a simulation to see real-time progress.</p>
        </div>
      )}
    </div>
  );
};

// Analytics View Component  
const AnalyticsView = ({ analytics, scenarios }) => {
  if (!analytics) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Analytics Header */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <BarChart3 className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Scenario Analytics</h2>
            <p className="text-muted-foreground">Performance insights and execution statistics</p>
          </div>
        </div>
      </div>

      {/* Execution Statistics */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <h3 className="text-lg font-semibold text-foreground mb-4">Execution Performance</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary mb-1">
              {(analytics.execution_stats && analytics.execution_stats.completed_simulations) || 0}
            </div>
            <div className="text-sm text-muted-foreground">Completed Simulations</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-success mb-1">
              {(analytics.execution_stats && analytics.execution_stats.average_runtime) ? 
                `${(analytics.execution_stats.average_runtime / 1000).toFixed(1)}s` : 
                'N/A'
              }
            </div>
            <div className="text-sm text-muted-foreground">Average Runtime</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary mb-1">
              {(analytics.execution_stats && analytics.execution_stats.total_runtime) ? 
                `${(analytics.execution_stats.total_runtime / 60000).toFixed(1)}m` : 
                '0m'
              }
            </div>
            <div className="text-sm text-muted-foreground">Total Compute Time</div>
          </div>
        </div>
      </div>

      {/* Charts Placeholder */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <h3 className="text-lg font-semibold text-foreground mb-4">Usage Trends</h3>
        <div className="h-64 flex items-center justify-center border-2 border-dashed border-border rounded-lg">
          <div className="text-center">
            <LineChart className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-muted-foreground">Time series charts would be displayed here</p>
            <p className="text-sm text-gray-400">Integration with charting library required</p>
          </div>
        </div>
      </div>

      {/* Type Distribution */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <h3 className="text-lg font-semibold text-foreground mb-4">Scenario Type Distribution</h3>
        <div className="space-y-4">
          {analytics.by_type && Object.entries(analytics.by_type).map(([type, count]) => {
            const percentage = (count / (analytics.total_scenarios || 1)) * 100;
            const typeConfig = SCENARIO_TYPE_CONFIG[type];
            
            return (
              <div key={type} className="flex items-center space-x-4">
                <div className="w-32 text-sm font-medium text-foreground">
                  {typeConfig?.name || type}
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          type === 'monte_carlo' ? 'bg-primary/50' :
                          type === 'stress_test' ? 'bg-destructive/50' :
                          type === 'sensitivity' ? 'bg-success/50' :
                          type === 'optimization' ? 'bg-purple-500' : 'bg-muted/500'
                        }`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <div className="w-12 text-sm text-muted-foreground text-right">
                      {count}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {(!analytics.by_type || Object.keys(analytics.by_type).length === 0) && (
            <div className="text-sm text-muted-foreground text-center py-4">
              No scenarios to analyze
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ScenarioPlanning;
