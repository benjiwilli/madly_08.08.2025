import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  TrendingUp, 
  Users, 
  Target, 
  ChevronRight,
  BarChart3,
  Database,
  UserCheck,
  Building2,
  DollarSign,
  Clock,
  Star,
  Shield,
  Zap,
  Brain,
  Activity,
  Filter,
  Download,
  Settings,
  AlertTriangle,
  CheckCircle2,
  Workflow,
  FileText,
  Globe,
  Eye,
  RefreshCw
} from 'lucide-react';
import { cn } from "../utils/cn";
import prospectsApi from '../services/prospectsApi';
import { PIPELINE_STAGE_CONFIG } from '../models/PipelineModels';
import pipelineSourcingService from '../services/pipelineSourcingService';
import { workflowEngine } from '../services/workflow/workflowEngine';
import { mlAnalyticsEngine } from '../services/analytics/mlAnalyticsEngine';
import { integrationHub } from '../services/integrations/integrationHub';
import DealSourcingIntegration from './pipeline-sourcing-hub/components/DealSourcingIntegration';
import { DealOriginationEngine, MarketIntelligenceHub } from './pipeline-sourcing-hub/components';

// Lightweight create modal for new prospects
function CreateProspectModal({ isOpen, onClose, onCreated }) {
  const [form, setForm] = useState({
    company_name: '',
    sector: '',
    stage: 'research',
    priority: 'medium',
    estimated_value: 0,
    lead_score: 50,
    hot_lead: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setForm({ company_name: '', sector: '', stage: 'research', priority: 'medium', estimated_value: 0, lead_score: 50, hot_lead: false });
      setError('');
    }
  }, [isOpen]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.company_name.trim()) {
      setError('Company name is required');
      return;
    }
    setSubmitting(true);
    setError('');
    const res = await prospectsApi.create({
      company_name: form.company_name.trim(),
      sector: form.sector.trim(),
      stage: form.stage,
      priority: form.priority,
      estimated_value: Number(form.estimated_value) || 0,
      lead_score: Number(form.lead_score) || 50,
      hot_lead: !!form.hot_lead,
    });
    setSubmitting(false);
    if (!res.success) {
      setError(res.error || 'Failed to create prospect');
      return;
    }
    onCreated?.(res.data);
    onClose?.();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl w-full max-w-lg p-6 shadow-xl">
        <h3 className="text-lg font-semibold text-foreground mb-4">Create Prospect</h3>
        {error && (
          <div className="mb-3 text-sm text-red-600 dark:text-red-400">{error}</div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm mb-1">Company Name</label>
            <input name="company_name" value={form.company_name} onChange={handleChange} className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-700 dark:bg-gray-800" placeholder="Acme Corp" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm mb-1">Sector</label>
              <input name="sector" value={form.sector} onChange={handleChange} className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-700 dark:bg-gray-800" placeholder="Technology / SaaS" />
            </div>
            <div>
              <label className="block text-sm mb-1">Priority</label>
              <select name="priority" value={form.priority} onChange={handleChange} className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-700 dark:bg-gray-800">
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm mb-1">Stage</label>
              <select name="stage" value={form.stage} onChange={handleChange} className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-700 dark:bg-gray-800">
                {Object.keys(PIPELINE_STAGE_CONFIG).map((k) => (
                  <option key={k} value={k}>{PIPELINE_STAGE_CONFIG[k].name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm mb-1">Estimated Value (USD)</label>
              <input type="number" name="estimated_value" value={form.estimated_value} onChange={handleChange} className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-700 dark:bg-gray-800" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm mb-1">Lead Score</label>
              <input type="number" name="lead_score" min={0} max={100} value={form.lead_score} onChange={handleChange} className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-700 dark:bg-gray-800" />
            </div>
            <label className="flex items-center gap-2 mt-6">
              <input type="checkbox" name="hot_lead" checked={form.hot_lead} onChange={handleChange} className="rounded border-gray-300" />
              <span className="text-sm">Hot lead</span>
            </label>
          </div>
          <div className="flex items-center justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-3 py-2 rounded-md border border-gray-300 dark:border-gray-700">Cancel</button>
            <button type="submit" disabled={submitting} className="px-4 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60">
              {submitting ? 'Creating…' : 'Create Prospect'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function PipelineSourcingHub() {
  const [activeTab, setActiveTab] = useState('pipeline');
  const [prospects, setProspects] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    stage: '',
    sector: '',
    priority: '',
    hot_leads_only: false,
    ai_score_min: 0,
    value_min: 0,
    days_in_stage_max: null
  });
  const [showCreate, setShowCreate] = useState(false);
  const [enterpriseFeatures, setEnterpriseFeatures] = useState({
    mlScoring: true,
    workflowAutomation: true,
    integrationHub: true,
    advancedAnalytics: true,
    complianceMode: true
  });
  const [workflowStatus, setWorkflowStatus] = useState([]);
  const [integrationStatus, setIntegrationStatus] = useState([]);
  const [performanceMetrics, setPerformanceMetrics] = useState(null);

  // Load data on mount
  const loadPipelineData = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch prospects from mock REST API
      const listRes = await prospectsApi.list({
        stage: filters.stage || 'all',
        priority: filters.priority || 'all',
        hotOnly: !!filters.hot_leads_only
      });
      const items = listRes?.success ? (listRes.data || []) : [];
      setProspects(items);

      // Derive lightweight analytics client-side for now
      const total_pipeline_value = items.reduce((s, p) => s + (p.estimated_value || 0), 0);
      const total_prospects = items.length;
      const avgLead =
        total_prospects > 0
          ? items.reduce((s, p) => s + (p.lead_score || 0), 0) / total_prospects
          : 0;

      // Build stage distribution from current list
      const stage_distribution = items.reduce((acc, p) => {
        acc[p.stage] = (acc[p.stage] || 0) + 1;
        return acc;
      }, {});

      setAnalytics({
        total_pipeline_value,
        total_prospects,
        quality_metrics: { qualified_leads: Math.round(total_prospects / 3), average_lead_score: avgLead },
        stage_distribution
      });
    } catch (error) {
      console.error('Error loading pipeline data:', error);
      setProspects([]);
      setAnalytics(null);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadPipelineData();
  }, [loadPipelineData]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleCreateProspect = () => {
    setShowCreate(true);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const tabs = [
    { id: 'pipeline', label: 'Pipeline', icon: TrendingUp },
    { id: 'origination', label: 'Origination Engine', icon: Target },
    { id: 'market', label: 'Market Intel', icon: BarChart3 },
    { id: 'sourcing', label: 'AI Sourcing', icon: Brain },
    { id: 'workflow', label: 'Workflows', icon: Workflow },
    { id: 'integrations', label: 'Integrations', icon: Globe },
    { id: 'relationships', label: 'Relationships', icon: Users },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'compliance', label: 'Compliance', icon: Shield }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="flex items-center space-x-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          <span className="text-gray-600 dark:text-gray-400">Loading pipeline data...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Pipeline & Sourcing Hub
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage deal flow, track prospects, and optimize sourcing operations
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={handleCreateProspect}
            className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Prospect
          </button>
        </div>
      </div>

      {/* Create Prospect Modal */}
      {showCreate && (
        <CreateProspectModal
          isOpen={showCreate}
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            // refresh list after creation
            loadPipelineData();
          }}
        />
      )}

      {/* Key Metrics */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p id="metric-total-pipeline" className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Pipeline Value</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  {formatCurrency(analytics.total_pipeline_value)}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p id="metric-active-prospects" className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Prospects</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  {formatNumber(analytics.total_prospects)}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                <Building2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p id="metric-qualified-leads" className="text-sm font-medium text-gray-600 dark:text-gray-400">Qualified Leads</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  {formatNumber(analytics.quality_metrics.qualified_leads)}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                <UserCheck className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p id="metric-avg-lead-score" className="text-sm font-medium text-gray-600 dark:text-gray-400">Avg Lead Score</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  {Math.round(analytics.quality_metrics.average_lead_score)}
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                <Star className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'py-4 px-1 border-b-2 font-medium text-sm transition-colors',
                  activeTab === tab.id
                    ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:border-gray-300'
                )}
              >
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === 'pipeline' && <EnhancedPipelineView prospects={prospects} onFilterChange={handleFilterChange} filters={filters} enterpriseFeatures={enterpriseFeatures} />}
        {activeTab === 'origination' && (
          <DealOriginationEngine
            prospects={prospects}
            marketSignals={[
              { company: 'TechFlow Solutions', title: 'Hiring Surge', sector: 'Technology', time: '2h' },
              { company: 'HealthAnalytics Pro', title: 'Partnership Announced', sector: 'Healthcare', time: '1d' },
            ]}
            relationships={[
              { id: 'r1', company: 'TechFlow Solutions', contact: 'Alex Morgan', role: 'Banker', firm: 'GoldRiver Capital', strength: 82 },
              { id: 'r2', company: 'HealthAnalytics Pro', contact: 'Priya Shah', role: 'Founder', firm: 'TechFlow', strength: 67 },
            ]}
            competitors={[
              { id: 'c1', name: 'PeerSoft', sector: 'Technology', positioning: 'Mid-market leader', score: 65 },
              { id: 'c2', name: 'ScaleTech', sector: 'Technology', positioning: 'High growth niche', score: 72 },
            ]}
            onCreateLead={() => setShowCreate(true)}
            onQualifyLead={(p) => console.info('Qualify lead', p)}
            onRequestIntro={(p) => console.info('Request intro', p)}
            onOpenDiligence={(p) => console.info('Open diligence', p)}
            onRouteToICP={(p) => console.info('Route to IC pack', p)}
            onScoreRecompute={(list) => console.info('Recompute scores for', list.length, 'candidates')}
          />
        )}
        {activeTab === 'market' && (
          <MarketIntelligenceHub
            sector="Technology"
            horizon="12M"
          />
        )}
        {activeTab === 'sourcing' && <AISourcingView />}
        {activeTab === 'workflow' && <WorkflowManagementView />}
        {activeTab === 'integrations' && <IntegrationsView />}
        {activeTab === 'relationships' && <RelationshipsView />}
        {activeTab === 'analytics' && <EnhancedAnalyticsView analytics={analytics} />}
        {activeTab === 'compliance' && <ComplianceView />}
      </div>
    </div>
  );
}
export default PipelineSourcingHub;

// Enhanced Pipeline View Component with ML Scoring and Advanced Features
function EnhancedPipelineView({ prospects, onFilterChange, filters, enterpriseFeatures }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('lead_score');
  const [sortOrder, setSortOrder] = useState('desc');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [bulkSelection, setBulkSelection] = useState([]);
  const [mlInsights, setMlInsights] = useState(new Map());

  // Enhanced filtering with ML insights
  const filteredProspects = useMemo(() => {
    let filtered = prospects.filter(prospect => {
      const matchesSearch = prospect.company_name?.toLowerCase()?.includes(searchTerm.toLowerCase()) ||
        prospect.sector?.toLowerCase()?.includes(searchTerm.toLowerCase());
      
      const matchesAiScore = !filters.ai_score_min || (prospect.lead_score || 0) >= filters.ai_score_min;
      const matchesValue = !filters.value_min || (prospect.estimated_value || 0) >= filters.value_min;
      const matchesDaysInStage = !filters.days_in_stage_max || (prospect.days_in_stage || 0) <= filters.days_in_stage_max;
      
      return matchesSearch && matchesAiScore && matchesValue && matchesDaysInStage;
    });

    // Sort prospects
    filtered.sort((a, b) => {
      let valueA = a[sortBy] || 0;
      let valueB = b[sortBy] || 0;
      
      if (sortBy === 'company_name') {
        valueA = valueA.toLowerCase();
        valueB = valueB.toLowerCase();
      }
      
      if (sortOrder === 'asc') {
        return valueA < valueB ? -1 : valueA > valueB ? 1 : 0;
      } else {
        return valueA > valueB ? -1 : valueA < valueB ? 1 : 0;
      }
    });

    return filtered;
  }, [prospects, searchTerm, filters, sortBy, sortOrder]);

  // Load ML insights for prospects
  useEffect(() => {
    if (enterpriseFeatures.mlScoring) {
      filteredProspects.forEach(async (prospect) => {
        try {
          const insights = await mlAnalyticsEngine.generateLeadScore(prospect, 'current_user');
          setMlInsights(prev => new Map(prev.set(prospect.id, insights)));
        } catch (error) {
          console.error('Failed to load ML insights for prospect:', prospect.id);
        }
      });
    }
  }, [filteredProspects, enterpriseFeatures.mlScoring]);

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Search
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search companies..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="filter-stage" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Stage
            </label>
            <select
              id="filter-stage"
              value={filters.stage}
              onChange={(e) => onFilterChange('stage', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">All Stages</option>
              {Object.entries(PIPELINE_STAGE_CONFIG).map(([key, config]) => (
                <option key={key} value={key}>{config.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-priority" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Priority
            </label>
            <select
              id="filter-priority"
              value={filters.priority}
              onChange={(e) => onFilterChange('priority', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">All Priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div className="flex items-end">
            <label htmlFor="filter-hot-only" className="flex items-center">
              <input
                id="filter-hot-only"
                type="checkbox"
                checked={filters.hot_leads_only}
                onChange={(e) => onFilterChange('hot_leads_only', e.target.checked)}
                className="rounded border-gray-300 text-indigo-600 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              />
              <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">Hot leads only</span>
            </label>
          </div>
        </div>
      </div>

      {/* Prospects List */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white">
            Pipeline Prospects ({filteredProspects.length})
          </h2>
        </div>

        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {filteredProspects.map((prospect) => (
            <ProspectCard key={prospect.id} prospect={prospect} />
          ))}
        </div>

        {filteredProspects.length === 0 && (
          <div className="text-center py-12">
            <Database className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No prospects found</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Try adjusting your filters or create a new prospect.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// Prospect Card Component
function ProspectCard({ prospect }) {
  const stageConfig = PIPELINE_STAGE_CONFIG[prospect.stage] || {};
  const isOverdue = false;

  return (
    <div className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h4 className="text-lg font-medium text-gray-900 dark:text-white">
              {prospect.company_name}
            </h4>
            
            {(prospect.hot_lead || prospect.is_hot_lead) && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400">
                🔥 Hot Lead
              </span>
            )}
            
            {isOverdue && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400">
                <Clock className="w-3 h-3 mr-1" />
                Overdue
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Sector</p>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {prospect.sector} {prospect.subsector ? `/ ${prospect.subsector}` : ''}
              </p>
            </div>
            
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Estimated Value</p>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: prospect.currency || 'USD',
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0
                }).format(prospect.estimated_value)}
              </p>
            </div>
            
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Lead Score</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="h-2 rounded-full bg-indigo-600"
                    style={{ width: `${prospect.lead_score}%` }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {prospect.lead_score}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: stageConfig?.color }}
                />
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {stageConfig?.name}
                </span>
              </div>
              
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {(prospect.days_in_stage ?? 0)} days in stage
              </div>
            </div>

            <button className="inline-flex items-center text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300" aria-label={`View details for ${prospect.company_name}`}>
              View Details
              <ChevronRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// AI Sourcing View Component with Deal Discovery
function AISourcingView() {
  return (
    <div className="space-y-6">
      <DealSourcingIntegration 
        onDealSelect={(deal) => console.log('Selected deal:', deal)}
        onDealSave={(deals) => console.log('Saved deals:', deals)}
      />
    </div>
  );
}

// Workflow Management View
function WorkflowManagementView() {
  const [workflows, setWorkflows] = useState([]);
  const [activeWorkflows, setActiveWorkflows] = useState([]);
  
  useEffect(() => {
    // Load workflow templates and active instances
    const loadWorkflows = async () => {
      // Mock workflow data
      setWorkflows([
        {
          id: 'growth_capital_workflow',
          name: 'Growth Capital Investment Process',
          description: 'Standard workflow for growth capital investments',
          stages: 9,
          averageDuration: '45 days',
          successRate: '68%',
          activeInstances: 12
        },
        {
          id: 'buyout_workflow', 
          name: 'Buyout Investment Process',
          description: 'Standard workflow for buyout investments',
          stages: 8,
          averageDuration: '60 days',
          successRate: '72%',
          activeInstances: 8
        }
      ]);
      
      setActiveWorkflows([
        {
          id: 'wf_001',
          dealName: 'TechFlow Solutions',
          workflowName: 'Growth Capital Investment Process',
          currentStage: 'Investment Committee',
          progress: 67,
          slaStatus: 'on_track',
          assignee: 'Sarah Johnson',
          daysInStage: 3
        },
        {
          id: 'wf_002',
          dealName: 'HealthAnalytics Pro',
          workflowName: 'Buyout Investment Process',
          currentStage: 'Due Diligence',
          progress: 45,
          slaStatus: 'at_risk',
          assignee: 'Michael Chen',
          daysInStage: 12
        }
      ]);
    };
    
    loadWorkflows();
  }, []);

  return (
    <div className="space-y-6">
      {/* Workflow Templates */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Workflow Templates
          </h3>
          <button className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
            <Plus className="w-4 h-4 mr-2" />
            Create Workflow
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {workflows.map(workflow => (
            <div key={workflow.id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white">
                    {workflow.name}
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {workflow.description}
                  </p>
                </div>
                <Settings className="w-5 h-5 text-gray-400" />
              </div>
              
              <div className="grid grid-cols-4 gap-3 text-sm">
                <div className="text-center">
                  <div className="font-medium text-gray-900 dark:text-white">{workflow.stages}</div>
                  <div className="text-gray-500">Stages</div>
                </div>
                <div className="text-center">
                  <div className="font-medium text-gray-900 dark:text-white">{workflow.averageDuration}</div>
                  <div className="text-gray-500">Avg Duration</div>
                </div>
                <div className="text-center">
                  <div className="font-medium text-green-600">{workflow.successRate}</div>
                  <div className="text-gray-500">Success Rate</div>
                </div>
                <div className="text-center">
                  <div className="font-medium text-blue-600">{workflow.activeInstances}</div>
                  <div className="text-gray-500">Active</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Workflow Instances */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
          Active Workflows ({activeWorkflows.length})
        </h3>
        
        <div className="space-y-4">
          {activeWorkflows.map(workflow => (
            <div key={workflow.id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-medium text-gray-900 dark:text-white">
                      {workflow.dealName}
                    </h4>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      workflow.slaStatus === 'on_track' 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                    }`}>
                      {workflow.slaStatus === 'on_track' ? 'On Track' : 'At Risk'}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-6 text-sm text-gray-600 dark:text-gray-400">
                    <span>Stage: {workflow.currentStage}</span>
                    <span>Assignee: {workflow.assignee}</span>
                    <span>{workflow.daysInStage} days in stage</span>
                  </div>
                  
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span>Progress</span>
                      <span>{workflow.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-indigo-600 h-2 rounded-full" 
                        style={{ width: `${workflow.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 ml-4">
                  <button className="p-2 text-gray-400 hover:text-blue-600">
                    <Eye className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-green-600">
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Integrations View Component
function IntegrationsView() {
  const [connectors, setConnectors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadConnectors = async () => {
      try {
        const statuses = integrationHub.getAllConnectorStatuses();
        setConnectors(statuses);
      } catch (error) {
        console.error('Failed to load connector statuses:', error);
      } finally {
        setLoading(false);
      }
    };

    loadConnectors();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Integration Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Connected</p>
              <p className="text-2xl font-bold text-green-600">
                {connectors.filter(c => c.status === 'connected').length}
              </p>
            </div>
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Requests</p>
              <p className="text-2xl font-bold text-blue-600">
                {connectors.reduce((sum, c) => sum + (c.metrics?.totalRequests || 0), 0).toLocaleString()}
              </p>
            </div>
            <Activity className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Success Rate</p>
              <p className="text-2xl font-bold text-indigo-600">
                {connectors.length > 0 
                  ? Math.round(connectors.reduce((sum, c) => sum + parseFloat(c.metrics?.successRate || 0), 0) / connectors.length)
                  : 0}%
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-indigo-600" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Avg Response Time</p>
              <p className="text-2xl font-bold text-purple-600">
                {connectors.length > 0 
                  ? Math.round(connectors.reduce((sum, c) => sum + (c.metrics?.averageResponseTime || 0), 0) / connectors.length)
                  : 0}ms
              </p>
            </div>
            <Zap className="w-8 h-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Connector Details */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Integration Connectors
          </h3>
        </div>
        
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {connectors.map(connector => (
            <div key={connector.id} className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-medium text-gray-900 dark:text-white">
                      {connector.name}
                    </h4>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      connector.status === 'connected'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : connector.status === 'failed'
                        ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                        : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                    }`}>
                      {connector.status}
                    </span>
                    {connector.healthStatus && (
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        connector.healthStatus === 'healthy'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                      }`}>
                        {connector.healthStatus}
                      </span>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Type:</span>
                      <span className="ml-2 font-medium">{connector.type}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Requests:</span>
                      <span className="ml-2 font-medium">{(connector.metrics?.totalRequests || 0).toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Success Rate:</span>
                      <span className="ml-2 font-medium text-green-600">{connector.metrics?.successRate || 0}%</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Avg Response:</span>
                      <span className="ml-2 font-medium">{connector.metrics?.averageResponseTime || 0}ms</span>
                    </div>
                  </div>
                  
                  {connector.rateLimit && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span>Rate Limit Usage</span>
                        <span>{connector.rateLimit.used}/{connector.rateLimit.limit}</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            (connector.rateLimit.used / connector.rateLimit.limit) > 0.8 
                              ? 'bg-red-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${(connector.rateLimit.used / connector.rateLimit.limit) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="flex items-center gap-2 ml-4">
                  <button className="p-2 text-gray-400 hover:text-blue-600">
                    <Settings className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-green-600">
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Enhanced Analytics View
function EnhancedAnalyticsView({ analytics }) {
  const [mlPerformance, setMlPerformance] = useState([]);
  const [marketTrends, setMarketTrends] = useState(null);
  
  useEffect(() => {
    const loadEnhancedAnalytics = async () => {
      try {
        const performance = mlAnalyticsEngine.getAllModelPerformances();
        setMlPerformance(performance);
        
        const trends = await mlAnalyticsEngine.analyzeMarketTrends('Technology', '12M', 'current_user');
        setMarketTrends(trends);
      } catch (error) {
        console.error('Failed to load enhanced analytics:', error);
      }
    };
    
    loadEnhancedAnalytics();
  }, []);

  if (!analytics) {
    return (
      <div className="text-center py-12">
        <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-lg font-medium text-gray-900 dark:text-white">Loading Analytics</h3>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Traditional Analytics */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Pipeline Stage Distribution
        </h3>
        <div className="space-y-3">
          {Object.entries(analytics.stage_distribution).map(([stage, count]) => {
            const config = PIPELINE_STAGE_CONFIG[stage];
            const total = Object.values(analytics.stage_distribution).reduce((sum, c) => sum + c, 0);
            const percentage = total > 0 ? (count / total) * 100 : 0;
            
            return (
              <div key={stage} className="flex items-center justify-between">
                <div className="flex items-center gap-3" role="group" aria-label="Prospect badges">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: config?.color }}
                  />
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {config?.name}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="h-2 rounded-full"
                      style={{ 
                        backgroundColor: config?.color,
                        width: `${percentage}%`
                      }}
                    />
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-400 w-8 text-right">
                    {count}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ML Model Performance */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700" role="region" aria-labelledby="metric-total-pipeline">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          ML Model Performance
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mlPerformance.map(model => (
            <div key={model.modelId} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                {model.name}
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Accuracy:</span>
                  <span className="font-medium">{Math.round(model.accuracy * 100)}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Predictions:</span>
                  <span className="font-medium">{model.predictions.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Avg Response:</span>
                  <span className="font-medium">{model.averageInferenceTime}ms</span>
                </div>
                <div className="flex justify-between">
                  <span>Version:</span>
                  <span className="font-medium">{model.version}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Market Trends */}
      {marketTrends && (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700" role="region" aria-labelledby="metric-active-prospects">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Market Trend Analysis - {marketTrends.sector}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {Math.round(marketTrends.attractivenessScore * 100)}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Attractiveness Score</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {marketTrends.currentTrend > 0 ? '+' : ''}{Math.round(marketTrends.currentTrend * 100)}%
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Current Trend</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {marketTrends.keyDrivers?.length || 0}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Key Drivers</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Compliance View Component
function ComplianceView() {
  const [complianceStatus, setComplianceStatus] = useState({
    soc2: { status: 'compliant', lastAudit: '2024-01-15', nextAudit: '2024-07-15' },
    iso27001: { status: 'in_progress', progress: 78, completion: '2024-03-01' },
    gdpr: { status: 'compliant', dataRequests: 12, breaches: 0 },
    encryption: { 
      dataAtRest: true, 
      dataInTransit: true, 
      keyRotation: 'automated',
      lastRotation: '2024-01-10'
    }
  });

  return (
    <div className="space-y-6">
      {/* Compliance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700" role="region" aria-labelledby="metric-qualified-leads">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">SOC 2 Type II</p>
              <p className="text-lg font-semibold text-green-600">Compliant</p>
              <p className="text-xs text-gray-500">Next audit: {complianceStatus.soc2.nextAudit}</p>
            </div>
            <Shield className="w-8 h-8 text-green-600" />
          </div>
        </div>
        
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700" role="region" aria-labelledby="metric-avg-lead-score">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">ISO 27001</p>
              <p className="text-lg font-semibold text-blue-600">In Progress</p>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full" 
                  style={{ width: `${complianceStatus.iso27001.progress}%` }}
                />
              </div>
            </div>
            <FileText className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">GDPR</p>
              <p className="text-lg font-semibold text-green-600">Compliant</p>
              <p className="text-xs text-gray-500">{complianceStatus.gdpr.dataRequests} requests processed</p>
            </div>
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
        </div>
      </div>

      {/* Encryption Status */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Data Encryption Status
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="text-center">
            <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center ${
              complianceStatus.encryption.dataAtRest ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
            }`}>
              <Shield className="w-6 h-6" />
            </div>
            <p className="mt-2 font-medium">Data at Rest</p>
            <p className="text-sm text-gray-500">AES-256 Encryption</p>
          </div>
          <div className="text-center">
            <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center ${
              complianceStatus.encryption.dataInTransit ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
            }`}>
              <Zap className="w-6 h-6" />
            </div>
            <p className="mt-2 font-medium">Data in Transit</p>
            <p className="text-sm text-gray-500">TLS 1.3</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
              <RefreshCw className="w-6 h-6" />
            </div>
            <p className="mt-2 font-medium">Key Rotation</p>
            <p className="text-sm text-gray-500">Automated (90 days)</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-purple-100 text-purple-600 flex items-center justify-center">
              <Activity className="w-6 h-6" />
            </div>
            <p className="mt-2 font-medium">Audit Trail</p>
            <p className="text-sm text-gray-500">7 Year Retention</p>
          </div>
        </div>
      </div>

      {/* Compliance Actions */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Required Actions
        </h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
              <div>
                <p className="font-medium text-yellow-800 dark:text-yellow-200">
                  ISO 27001 Documentation Review
                </p>
                <p className="text-sm text-yellow-600 dark:text-yellow-300">
                  Complete security policy documentation by March 1st
                </p>
              </div>
            </div>
            <button className="px-3 py-1 bg-yellow-600 text-white rounded text-sm">
              Review
            </button>
          </div>
          
          <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-blue-600" />
              <div>
                <p className="font-medium text-blue-800 dark:text-blue-200">
                  Quarterly Security Training
                </p>
                <p className="text-sm text-blue-600 dark:text-blue-300">
                  Schedule Q1 2024 security awareness training
                </p>
              </div>
            </div>
            <button className="px-3 py-1 bg-blue-600 text-white rounded text-sm">
              Schedule
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Sourcing View Component
function SourcingView() {
  const [signalStats, setSignalStats] = useState(null);
  const [connectors, setConnectors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load signal integration data
    const loadSignalData = async () => {
      try {
        // Mock loading signal integration service
        // In production, this would import and use signalIntegrationService
        const mockStats = {
          total_signals: 1247,
          prospects_created: 45,
          prospects_updated: 123,
          source_breakdown: {
            crunchbase: 421,
            zoominfo: 532,
            internal: 294,
            pitchbook: 0
          }
        };

        const mockConnectors = [
          { id: 'crunchbase', name: 'Crunchbase', enabled: true, status: 'connected' },
          { id: 'zoominfo', name: 'ZoomInfo', enabled: true, status: 'connected' },
          { id: 'pitchbook', name: 'PitchBook', enabled: false, status: 'not_configured' },
          { id: 'internal', name: 'Internal Signals', enabled: true, status: 'active' }
        ];

        setSignalStats(mockStats);
        setConnectors(mockConnectors);
      } catch (error) {
        console.error('Error loading signal data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadSignalData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Signal Ingestion Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Signals</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {signalStats?.total_signals?.toLocaleString()}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
              <Database className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">New Prospects</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {signalStats?.prospects_created}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
              <UserCheck className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Updated Prospects</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {signalStats?.prospects_updated}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Sources</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {connectors?.filter(c => c.enabled).length}
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
              <Target className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Data Source Connectors */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            Signal Integration Sources
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Configure and monitor external data source integrations
          </p>
        </div>

        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {connectors.map((connector) => (
            <div key={connector.id} className="px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={cn(
                  'w-3 h-3 rounded-full',
                  connector.status === 'connected' && 'bg-green-500',
                  connector.status === 'active' && 'bg-blue-500',
                  connector.status === 'not_configured' && 'bg-gray-400'
                )} />
                <div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                    {connector.name}
                  </h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">
                    {connector.status.replace('_', ' ')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                {signalStats?.source_breakdown[connector.id] && (
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {signalStats.source_breakdown[connector.id].toLocaleString()} signals
                  </span>
                )}
                <button
                  className={cn(
                    'px-3 py-1 rounded-lg text-sm font-medium transition-colors',
                    connector.enabled
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                      : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                  )}
                >
                  {connector.enabled ? 'Enabled' : 'Disabled'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Signal Processing Queue */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Recent Signal Activity
        </h3>
        
        <div className="space-y-3">
          {[
            { company: 'TechCorp Solutions', signal: 'Series B Funding', source: 'Crunchbase', time: '2 minutes ago', score: 85 },
            { company: 'GrowthSoft Inc', signal: 'Executive Hire', source: 'ZoomInfo', time: '15 minutes ago', score: 72 },
            { company: 'InnovateTech Systems', signal: 'Website Activity', source: 'Internal', time: '32 minutes ago', score: 65 },
            { company: 'ScaleSoft LLC', signal: 'Technology Adoption', source: 'ZoomInfo', time: '1 hour ago', score: 78 }
          ].map((signal, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full" />
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {signal.company}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {signal.signal} • {signal.source}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500 dark:text-gray-400">Score:</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {signal.score}
                  </span>
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {signal.time}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex justify-center">
          <a
            href="/reporting-analytics-hub#signal-activity"
            className="text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300"
          >
            View All Signal Activity →
          </a>
        </div>
      </div>
    </div>
  );
}

// Relationships View Component
// hoisted mocks to avoid recreating on each render and to satisfy exhaustive-deps
const RELATIONSHIP_MOCK_CONTACTS = [
  { id: 'c1', name: 'Alex Morgan', role: 'Banker', firm: 'GoldRiver Capital', email: 'alex@goldriver.com', phone: '555-0112', owner: 'BW', strength: 82, last_touch: '2025-07-29' },
  { id: 'c2', name: 'Priya Shah', role: 'Founder', firm: 'TechFlow', email: 'priya@techflow.io', phone: '555-0144', owner: 'Team', strength: 67, last_touch: '2025-07-25' },
  { id: 'c3', name: 'Daniel Kim', role: 'Banker', firm: 'Summit Partners', email: 'dkim@summit.com', phone: '555-0199', owner: 'BW', strength: 74, last_touch: '2025-07-20' },
  { id: 'c4', name: 'Maria Alvarez', role: 'Investor', firm: 'Blue Peak', email: 'maria@bluepeak.vc', phone: '555-0177', owner: 'Team', strength: 58, last_touch: '2025-07-18' }
];
const RELATIONSHIP_MOCK_COVERAGE = [
  { banker: 'Alex Morgan', firms: 12, intros: 5, openDeals: 3 },
  { banker: 'Daniel Kim', firms: 9, intros: 3, openDeals: 2 },
  { banker: 'Jamie Lee', firms: 7, intros: 4, openDeals: 1 }
];
function RelationshipsView() {
  // local state
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all | bankers | founders | investors
  const [contacts, setContacts] = useState([]);
  const [bankerCoverage, setBankerCoverage] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: '',
    role: 'Banker',
    firm: '',
    email: '',
    phone: '',
    owner: 'Unassigned',
    strength: 50
  });

  useEffect(() => {
    const t = setTimeout(() => {
      setContacts(RELATIONSHIP_MOCK_CONTACTS);
      setBankerCoverage(RELATIONSHIP_MOCK_COVERAGE);
      setLoading(false);
    }, 150);
    return () => clearTimeout(t);
  }, []);

  const filtered = contacts.filter((c) => {
    const matchText = `${c.name} ${c.firm} ${c.email}`.toLowerCase().includes(search.toLowerCase());
    const matchRole = filter === 'all' ? true : c.role.toLowerCase() === filter;
    return matchText && matchRole;
  });

  const totalStrength = contacts.reduce((s, c) => s + (c.strength || 0), 0);
  const avgStrength = contacts.length ? Math.round(totalStrength / contacts.length) : 0;

  const onCreate = (e) => {
    e?.preventDefault();
    if (!form.name.trim()) return;
    const next = { id: `c_${Date.now()}`, ...form, strength: Number(form.strength) || 50, last_touch: new Date().toISOString().slice(0, 10) };
    setContacts((prev) => [next, ...prev]);
    setShowAdd(false);
    setForm({ name: '', role: 'Banker', firm: '', email: '', phone: '', owner: 'Unassigned', strength: 50 });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Contacts</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{contacts.length}</p>
            </div>
            <Users className="w-6 h-6 text-indigo-600" />
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Avg Relationship Strength</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{avgStrength}</p>
            </div>
            <TrendingUp className="w-6 h-6 text-green-600" />
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Bankers Covered</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{contacts.filter(c=>c.role==='Banker').length}</p>
            </div>
            <UserCheck className="w-6 h-6 text-purple-600" />
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Open Banker Intros</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{bankerCoverage.reduce((s,b)=>s+b.intros,0)}</p>
            </div>
            <Target className="w-6 h-6 text-orange-600" />
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative md:w-1/2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={search}
              onChange={(e)=>setSearch(e.target.value)}
              placeholder="Search contacts, firms, emails..."
              className="w-full pl-10 pr-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
          <select
            value={filter}
            onChange={(e)=>setFilter(e.target.value)}
            className="md:w-44 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          >
            <option value="all">All Roles</option>
            <option value="banker">Bankers</option>
            <option value="founder">Founders</option>
            <option value="investor">Investors</option>
          </select>
          <div className="md:ml-auto">
            <button onClick={()=>setShowAdd(true)} className="inline-flex items-center px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
              <Plus className="w-4 h-4 mr-2" /> Add Contact
            </button>
          </div>
        </div>
      </div>

      {/* Banker Coverage */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">Banker Coverage</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">Firms covered, intros this quarter, and open deals</p>
        </div>
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {bankerCoverage.map((b)=> (
            <div key={b.banker} className="px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-700 dark:text-indigo-300 font-semibold">
                  {b.banker.split(' ').map(s=>s[0]).join('')}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{b.banker}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{b.firms} firms • {b.intros} intros</p>
                </div>
              </div>
              <div className="text-sm text-gray-700 dark:text-gray-300">{b.openDeals} open deals</div>
            </div>
          ))}
        </div>
      </div>

      {/* Contacts Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">Contacts</h3>
          <span className="text-sm text-gray-500 dark:text-gray-400">{filtered.length} shown</span>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Firm</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Owner</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Strength</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Touch</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filtered.map((c)=> (
                <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/40">
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-700 dark:text-gray-300">
                        {c.name.split(' ').map(s=>s[0]).join('')}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900 dark:text-white">{c.name}</div>
                        <div className="text-xs text-gray-500">{c.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3 text-sm text-gray-700 dark:text-gray-300">{c.role}</td>
                  <td className="px-6 py-3 text-sm text-gray-700 dark:text-gray-300">{c.firm}</td>
                  <td className="px-6 py-3 text-sm text-gray-700 dark:text-gray-300">{c.owner}</td>
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 w-32 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div className="h-2 rounded-full bg-indigo-600" style={{ width: `${c.strength}%` }} />
                      </div>
                      <span className="text-sm text-gray-800 dark:text-gray-200 w-8 text-right">{c.strength}</span>
                    </div>
                  </td>
                  <td className="px-6 py-3 text-sm text-gray-700 dark:text-gray-300">{c.last_touch}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-sm text-gray-500 dark:text-gray-400">No contacts match your filters.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Heatmap placeholder */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Relationship Heatmap</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Quick view of relationship strength by role</p>
        <div className="grid grid-cols-3 gap-3">
          {['Banker','Founder','Investor'].map((r)=>{
            const roleAvg = contacts.filter(c=>c.role===r).reduce((s,c)=>s+c.strength,0);
            const roleCount = contacts.filter(c=>c.role===r).length || 1;
            const score = Math.round(roleAvg/roleCount);
            const color = score >= 75 ? 'bg-green-500' : score >= 50 ? 'bg-yellow-500' : 'bg-red-500';
            return (
              <div key={r} className="p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                <div className="text-sm text-gray-700 dark:text-gray-300 mb-2">{r}</div>
                <div className={cn('h-3 rounded-full', color)} style={{ width: `${score}%` }} />
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-2">Avg strength: {score}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Contact Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={()=>setShowAdd(false)} />
          <div className="relative bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl w-full max-w-lg p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-foreground mb-4">Add Contact</h3>
            <form onSubmit={onCreate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm mb-1">Name</label>
                  <input value={form.name} onChange={(e)=>setForm({...form, name:e.target.value})} className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-700 dark:bg-gray-800" />
                </div>
                <div>
                  <label className="block text-sm mb-1">Role</label>
                  <select value={form.role} onChange={(e)=>setForm({...form, role:e.target.value})} className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-700 dark:bg-gray-800">
                    <option>Banker</option>
                    <option>Founder</option>
                    <option>Investor</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm mb-1">Firm</label>
                  <input value={form.firm} onChange={(e)=>setForm({...form, firm:e.target.value})} className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-700 dark:bg-gray-800" />
                </div>
                <div>
                  <label className="block text-sm mb-1">Owner</label>
                  <input value={form.owner} onChange={(e)=>setForm({...form, owner:e.target.value})} className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-700 dark:bg-gray-800" />
                </div>
                <div>
                  <label className="block text-sm mb-1">Email</label>
                  <input type="email" value={form.email} onChange={(e)=>setForm({...form, email:e.target.value})} className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-700 dark:bg-gray-800" />
                </div>
                <div>
                  <label className="block text-sm mb-1">Phone</label>
                  <input value={form.phone} onChange={(e)=>setForm({...form, phone:e.target.value})} className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-700 dark:bg-gray-800" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm mb-1">Relationship Strength</label>
                  <input type="range" min={0} max={100} value={form.strength} onChange={(e)=>setForm({...form, strength:e.target.value})} className="w-full" />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={()=>setShowAdd(false)} className="px-3 py-2 rounded-md border border-gray-300 dark:border-gray-700">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-700">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Analytics View Component
function AnalyticsView({ analytics }) {
  if (!analytics) {
    return (
      <div className="text-center py-12">
        <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-lg font-medium text-gray-900 dark:text-white">Loading Analytics</h3>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stage Distribution */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Pipeline Stage Distribution
        </h3>
        <div className="space-y-3">
          {Object.entries(analytics.stage_distribution).map(([stage, count]) => {
            const config = PIPELINE_STAGE_CONFIG[stage];
            const total = Object.values(analytics.stage_distribution).reduce((sum, c) => sum + c, 0);
            const percentage = total > 0 ? (count / total) * 100 : 0;
            
            return (
              <div key={stage} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: config?.color }}
                  />
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {config?.name}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="h-2 rounded-full"
                      style={{ 
                        backgroundColor: config?.color,
                        width: `${percentage}%`
                      }}
                    />
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-400 w-8 text-right">
                    {count}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
