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
  RefreshCw,
  X,
  Save,
  Play,
  Edit3,
  FilterX,
  SortAsc,
  SortDesc,
  Stethoscope
} from 'lucide-react';
import { cn } from "../utils/cn";
import prospectsApi from '../services/prospectsApi';
import { PIPELINE_STAGE_CONFIG } from '../models/PipelineModels';
import pipelineSourcingService from '../services/pipelineSourcingService';
import workflowEngine from '../services/workflow/workflowEngine';
import { mlAnalyticsEngine } from '../services/analytics/mlAnalyticsEngine';
import { integrationHub } from '../services/integrations/integrationHub';
import DealSourcingIntegration from './pipeline-sourcing-hub/components/DealSourcingIntegration';
import { DealOriginationEngine, MarketIntelligenceHub } from './pipeline-sourcing-hub/components';
import MedispaDealSourcing from '../components/medispa/MedispaDealSourcing';

// Performance-optimized Create Workflow Modal
const CreateWorkflowModal = React.memo(({ isOpen, onClose, onCreated }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'deal_management',
    isTemplate: false,
    stages: [
      { id: 'initial_contact', name: 'Initial Contact', description: 'First contact with prospect', duration: 7, assignee: '', required: true },
      { id: 'qualification', name: 'Qualification', description: 'Assess prospect fit', duration: 14, assignee: '', required: true },
      { id: 'due_diligence', name: 'Due Diligence', description: 'Comprehensive analysis', duration: 30, assignee: '', required: true },
      { id: 'investment_committee', name: 'Investment Committee', description: 'IC review and approval', duration: 7, assignee: '', required: true },
      { id: 'closing', name: 'Closing', description: 'Final negotiations and close', duration: 14, assignee: '', required: true }
    ]
  });
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = useCallback((field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  }, [errors]);

  const handleStageChange = useCallback((index, field, value) => {
    const newStages = [...formData.stages];
    newStages[index] = { ...newStages[index], [field]: value };
    setFormData(prev => ({ ...prev, stages: newStages }));
  }, [formData.stages]);

  const addStage = useCallback(() => {
    const newStage = {
      id: `stage_${Date.now()}`,
      name: '',
      description: '',
      duration: 7,
      assignee: '',
      required: false
    };
    setFormData(prev => ({ ...prev, stages: [...prev.stages, newStage] }));
  }, []);

  const removeStage = useCallback((index) => {
    if (formData.stages.length <= 1) return;
    const newStages = formData.stages.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, stages: newStages }));
  }, [formData.stages.length]);

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Workflow name is required';
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }
    
    formData.stages.forEach((stage, index) => {
      if (!stage.name.trim()) {
        newErrors[`stage_${index}_name`] = 'Stage name is required';
      }
      if (stage.duration <= 0) {
        newErrors[`stage_${index}_duration`] = 'Duration must be greater than 0';
      }
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setSubmitting(true);
    
    try {
      // Create workflow definition
      const workflowDefinition = {
        name: formData.name,
        description: formData.description,
        category: formData.category,
        isTemplate: formData.isTemplate,
        definition: {
          stages: formData.stages.map((stage, index) => ({
            ...stage,
            order: index,
            transitions: index < formData.stages.length - 1 ? [formData.stages[index + 1].id] : []
          })),
          metadata: {
            totalStages: formData.stages.length,
            estimatedDuration: formData.stages.reduce((sum, stage) => sum + stage.duration, 0),
            createdBy: 'current_user', // This would come from auth context
            createdAt: new Date().toISOString()
          }
        },
        metadata: {
          version: 1,
          isActive: true,
          tags: [formData.category]
        }
      };

      // Use the workflow engine to create the workflow
      const createdWorkflow = await workflowEngine.createWorkflowDefinition(workflowDefinition);
      
      console.log('Workflow created successfully:', createdWorkflow);
      
      // Close modal and refresh
      onCreated(createdWorkflow);
      onClose();
      
      // Reset form
      setFormData({
        name: '',
        description: '',
        category: 'deal_management',
        isTemplate: false,
        stages: [
          { id: 'initial_contact', name: 'Initial Contact', description: 'First contact with prospect', duration: 7, assignee: '', required: true },
          { id: 'qualification', name: 'Qualification', description: 'Assess prospect fit', duration: 14, assignee: '', required: true },
          { id: 'due_diligence', name: 'Due Diligence', description: 'Comprehensive analysis', duration: 30, assignee: '', required: true },
          { id: 'investment_committee', name: 'Investment Committee', description: 'IC review and approval', duration: 7, assignee: '', required: true },
          { id: 'closing', name: 'Closing', description: 'Final negotiations and close', duration: 14, assignee: '', required: true }
        ]
      });
      
    } catch (error) {
      console.error('Failed to create workflow:', error);
      setErrors({ submit: 'Failed to create workflow. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-border dark:border-gray-700">
          <h2 className="text-xl font-semibold text-foreground dark:text-white">
            Create New Workflow
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-muted-foreground dark:hover:text-gray-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-2">
                Workflow Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                  errors.name ? 'border-red-500' : 'border-border dark:border-gray-600'
                } bg-white dark:bg-gray-700 text-foreground dark:text-white`}
                placeholder="Enter workflow name"
              />
              {errors.name && <p className="text-destructive text-sm mt-1">{errors.name}</p>}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-2">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => handleChange('category', e.target.value)}
                className="w-full px-3 py-2 border border-border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-foreground dark:text-white"
              >
                <option value="deal_management">Deal Management</option>
                <option value="due_diligence">Due Diligence</option>
                <option value="investment_committee">Investment Committee</option>
                <option value="portfolio_management">Portfolio Management</option>
                <option value="exit_planning">Exit Planning</option>
                <option value="custom">Custom</option>
              </select>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-2">
              Description *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={3}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                errors.description ? 'border-red-500' : 'border-border dark:border-gray-600'
              } bg-white dark:bg-gray-700 text-foreground dark:text-white`}
              placeholder="Describe the workflow purpose and process"
            />
            {errors.description && <p className="text-destructive text-sm mt-1">{errors.description}</p>}
          </div>
          
          <div className="flex items-center">
            <input
              type="checkbox"
              id="isTemplate"
              checked={formData.isTemplate}
              onChange={(e) => handleChange('isTemplate', e.target.checked)}
              className="w-4 h-4 text-primary border-border rounded focus:ring-indigo-500"
            />
            <label htmlFor="isTemplate" className="ml-2 text-sm text-foreground dark:text-gray-300">
              Save as template for reuse
            </label>
          </div>
          
          {/* Workflow Stages */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-foreground dark:text-white">
                Workflow Stages
              </h3>
              <button
                type="button"
                onClick={addStage}
                className="flex items-center px-3 py-1 text-sm bg-primary/10 text-primary rounded-lg hover:bg-indigo-200 dark:hover:bg-indigo-800"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Stage
              </button>
            </div>
            
            <div className="space-y-4">
              {formData.stages.map((stage, index) => (
                <div key={stage.id} className="border border-border dark:border-gray-600 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-foreground dark:text-white">
                      Stage {index + 1}
                    </h4>
                    {formData.stages.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeStage(index)}
                        className="text-destructive hover:text-destructive"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-1">
                        Stage Name *
                      </label>
                      <input
                        type="text"
                        value={stage.name}
                        onChange={(e) => handleStageChange(index, 'name', e.target.value)}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                          errors[`stage_${index}_name`] ? 'border-red-500' : 'border-border dark:border-gray-600'
                        } bg-white dark:bg-gray-700 text-foreground dark:text-white`}
                        placeholder="Enter stage name"
                      />
                      {errors[`stage_${index}_name`] && (
                        <p className="text-destructive text-sm mt-1">{errors[`stage_${index}_name`]}</p>
                      )}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-1">
                        Duration (days) *
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={stage.duration}
                        onChange={(e) => handleStageChange(index, 'duration', parseInt(e.target.value) || 1)}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                          errors[`stage_${index}_duration`] ? 'border-red-500' : 'border-border dark:border-gray-600'
                        } bg-white dark:bg-gray-700 text-foreground dark:text-white`}
                      />
                      {errors[`stage_${index}_duration`] && (
                        <p className="text-destructive text-sm mt-1">{errors[`stage_${index}_duration`]}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="mt-3">
                    <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-1">
                      Description
                    </label>
                    <input
                      type="text"
                      value={stage.description}
                      onChange={(e) => handleStageChange(index, 'description', e.target.value)}
                      className="w-full px-3 py-2 border border-border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-foreground dark:text-white"
                      placeholder="Describe what happens in this stage"
                    />
                  </div>
                  
                  <div className="mt-3 flex items-center">
                    <input
                      type="checkbox"
                      id={`required_${index}`}
                      checked={stage.required}
                      onChange={(e) => handleStageChange(index, 'required', e.target.checked)}
                      className="w-4 h-4 text-primary border-border rounded focus:ring-indigo-500"
                    />
                    <label htmlFor={`required_${index}`} className="ml-2 text-sm text-foreground dark:text-gray-300">
                      Required stage (cannot be skipped)
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {errors.submit && (
            <div className="bg-destructive/5 dark:bg-red-900/20 border border-destructive/20 dark:border-red-800 rounded-lg p-3">
              <p className="text-destructive dark:text-red-400 text-sm">{errors.submit}</p>
            </div>
          )}
          
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-foreground dark:text-gray-300 border border-border dark:border-gray-600 rounded-lg hover:bg-muted/50 dark:hover:bg-gray-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Create Workflow
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
});

CreateWorkflowModal.displayName = 'CreateWorkflowModal';

// Performance-optimized Create Prospect Modal
const CreateProspectModal = React.memo(({ isOpen, onClose, onCreated }) => {
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    source: '',
    notes: ''
  });

  const handleChange = useCallback((e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }, []);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    try {
      const result = await prospectsApi.createProspect(formData);
      onCreated(result);
      onClose();
    } catch (error) {
      console.error('Failed to create prospect:', error);
    }
  }, [formData, onCreated, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-900 border border-border dark:border-gray-700 rounded-xl w-full max-w-lg p-6 shadow-xl">
        <h3 className="text-lg font-semibold text-foreground mb-4">Create Prospect</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm mb-1">Company Name</label>
            <input name="company" value={formData.company} onChange={handleChange} className="w-full px-3 py-2 rounded-md border border-border dark:border-gray-700 dark:bg-gray-800" placeholder="Acme Corp" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm mb-1">Email</label>
              <input name="email" value={formData.email} onChange={handleChange} className="w-full px-3 py-2 rounded-md border border-border dark:border-gray-700 dark:bg-gray-800" placeholder="alex@goldriver.com" />
            </div>
            <div>
              <label className="block text-sm mb-1">Phone</label>
              <input name="phone" value={formData.phone} onChange={handleChange} className="w-full px-3 py-2 rounded-md border border-border dark:border-gray-700 dark:bg-gray-800" placeholder="555-0112" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm mb-1">Source</label>
              <input name="source" value={formData.source} onChange={handleChange} className="w-full px-3 py-2 rounded-md border border-border dark:border-gray-700 dark:bg-gray-800" placeholder="Crunchbase" />
            </div>
            <div>
              <label className="block text-sm mb-1">Notes</label>
              <textarea name="notes" value={formData.notes} onChange={handleChange} className="w-full px-3 py-2 rounded-md border border-border dark:border-gray-700 dark:bg-gray-800" placeholder="Add any additional notes" />
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-3 py-2 rounded-md border border-border dark:border-gray-700">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60">
              Create Prospect
            </button>
          </div>
        </form>
      </div>
    </div>
  );
});

CreateProspectModal.displayName = 'CreateProspectModal';

// Performance-optimized MetricCard
const MetricCard = React.memo(({ tone = "blue", label, value, delta, ariaLabel }) => {
  const toneClasses = useMemo(() => ({
    blue: "from-blue-50 to-blue-100 dark:from-blue-950/50 dark:to-blue-900/50 border-primary/20 dark:border-blue-800",
    yellow: "from-yellow-50 to-yellow-100 dark:from-yellow-950/50 dark:to-yellow-900/50 border-warning/20 dark:border-yellow-800",
    green: "from-green-50 to-green-100 dark:from-green-950/50 dark:to-green-900/50 border-success/20 dark:border-green-800",
    purple: "from-purple-50 to-purple-100 dark:from-purple-950/50 dark:to-purple-900/50 border-purple-200 dark:border-purple-800",
  }), []);

  return (
    <div
      className={`bg-gradient-to-br ${toneClasses[tone]} p-4 rounded-lg border`}
      role="region"
      aria-label={ariaLabel || label}
    >
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className="mt-1 text-2xl font-semibold text-foreground">{value}</div>
      {delta && <div className="mt-1 text-xs text-muted-foreground">{delta}</div>}
    </div>
  );
});

MetricCard.displayName = 'MetricCard';

// Enhanced Pipeline Sourcing Hub with performance optimizations
function PipelineSourcingHub() {
  // Feature flags and fallbacks to keep page rendering in offline/dev
  const enterpriseFeatures = useMemo(() => ({
    mlScoring: true,
    advancedAnalytics: true,
    workflowDesigner: true
  }), []);

  // Enhanced state management
  const [prospects, setProspects] = useState([]);
  // Workflows state used by loadWorkflows effect
  const [workflows, setWorkflows] = useState([]);
  const [activeWorkflows, setActiveWorkflows] = useState([]);
  const [filteredProspects, setFilteredProspects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    stage: 'all',
    source: 'all',
    priority: 'all',
    assignee: 'all',
    search: ''
  });
  const [sortConfig, setSortConfig] = useState({
    field: 'created_at',
    direction: 'desc'
  });
  const [selectedProspects, setSelectedProspects] = useState([]);
  const [bulkActions, setBulkActions] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showWorkflowModal, setShowWorkflowModal] = useState(false);
  const [activeTab, setActiveTab] = useState('pipeline');
  const [metrics, setMetrics] = useState({
    totalProspects: 0,
    activeDeals: 0,
    pipelineValue: 0,
    conversionRate: 0
  });
  // Analytics data for Analytics tab
  const [analytics, setAnalytics] = useState(null);

  // Memoized filtered and sorted prospects
  const processedProspects = useMemo(() => {
    let filtered = prospects;

    // Apply filters
    if (filters.stage !== 'all') {
      filtered = filtered.filter(p => p.stage === filters.stage);
    }
    if (filters.source !== 'all') {
      filtered = filtered.filter(p => p.source === filters.source);
    }
    if (filters.priority !== 'all') {
      filtered = filtered.filter(p => p.priority === filters.priority);
    }
    if (filters.assignee !== 'all') {
      filtered = filtered.filter(p => p.assignee === filters.assignee);
    }
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(searchLower) ||
        p.company.toLowerCase().includes(searchLower) ||
        p.email.toLowerCase().includes(searchLower)
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      const aValue = a[sortConfig.field];
      const bValue = b[sortConfig.field];
      
      if (sortConfig.direction === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  }, [prospects, filters, sortConfig]);

  // Enhanced filter handling
  const handleFilterChange = useCallback((key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setSelectedProspects([]); // Clear selection when filters change
  }, []);

  // Enhanced sorting
  const handleSort = useCallback((field) => {
    setSortConfig(prev => ({
      field,
      direction: prev.field === field && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  }, []);

  // Enhanced bulk actions
  const handleBulkAction = useCallback(async (action) => {
    if (selectedProspects.length === 0) return;
    
    try {
      switch (action) {
        case 'move_to_next_stage':
          await pipelineSourcingService.moveProspectsToNextStage(selectedProspects);
          break;
        case 'assign_to_me':
          await pipelineSourcingService.assignProspects(selectedProspects, 'current_user');
          break;
        case 'export':
          await pipelineSourcingService.exportProspects(selectedProspects);
          break;
        default:
          break;
      }
      
      // Refresh data
      loadProspects();
      setSelectedProspects([]);
    } catch (error) {
      console.error('Bulk action failed:', error);
    }
  }, [selectedProspects]);

  // Enhanced data loading
  const loadProspects = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await prospectsApi.getProspects();
      setProspects(data.prospects);
      setMetrics(data.metrics);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load data on mount
  useEffect(() => {
    loadProspects();
  }, [loadProspects]);

  // Helper: build a safe fallback analytics payload from current prospects
  const buildFallbackAnalytics = useCallback((pros) => {
    const stage_distribution = Object.keys(PIPELINE_STAGE_CONFIG).reduce((acc, key) => {
      acc[key] = 0;
      return acc;
    }, {});
    (pros || []).forEach(p => {
      const k = p.stage && stage_distribution.hasOwnProperty(p.stage) ? p.stage : null;
      if (k) stage_distribution[k] += 1;
    });
    return { stage_distribution };
  }, []);

  // Define loadWorkflows before using it in effects to avoid TDZ errors
  const loadWorkflows = useCallback(async () => {
    try {
      // Load workflow templates and active workflows (support both namespaced and flat engines)
      const getDefs = workflowEngine?.definitions?.list
        ? (filters) => workflowEngine.definitions.list(filters)
        : workflowEngine?.getWorkflowDefinitions
        ? (filters) => workflowEngine.getWorkflowDefinitions(filters)
        : null;

      const getInstances = workflowEngine?.instances?.list
        ? (filters) => workflowEngine.instances.list(filters)
        : workflowEngine?.getWorkflowInstances
        ? (filters) => workflowEngine.getWorkflowInstances(filters)
        : null;

      let templates = [];
      let activeWorkflows = [];

      if (getDefs && getInstances) {
        [templates, activeWorkflows] = await Promise.all([
          getDefs({ isTemplate: true }),
          getInstances({ status: 'active' })
        ]);
      } else {
        // Engine doesn't expose list APIs in this environment; fall back to mock data
        console.warn('workflowEngine list APIs not available, using mock workflow data');
        templates = [
          {
            id: 'growth_capital_workflow',
            name: 'Growth Capital Investment Process',
            description: 'Standard workflow for growth capital investments',
            definition: { stages: new Array(9).fill(0), metadata: { estimatedDuration: 45 } }
          },
          {
            id: 'buyout_workflow',
            name: 'Buyout Investment Process',
            description: 'Standard workflow for buyout investments',
            definition: { stages: new Array(8).fill(0), metadata: { estimatedDuration: 60 } }
          }
        ];
        activeWorkflows = [
          {
            id: 'wf_001',
            deal_name: 'TechFlow Solutions',
            workflow_name: 'Growth Capital Investment Process',
            current_stage: 'Investment Committee',
            progress: 67,
            sla_status: 'on_track',
            assignee: 'Sarah Johnson',
            days_in_stage: 3
          },
          {
            id: 'wf_002',
            deal_name: 'HealthAnalytics Pro',
            workflow_name: 'Buyout Investment Process',
            current_stage: 'Due Diligence',
            progress: 45,
            sla_status: 'at_risk',
            assignee: 'Michael Chen',
            days_in_stage: 12
          }
        ];
      }

      setWorkflows(templates || []);
      setActiveWorkflows(activeWorkflows || []);
    } catch (error) {
      console.error('Failed to load workflows:', error);
      // Also provide a fallback on error to avoid blank UI
      setWorkflows([
        {
          id: 'fallback_growth',
          name: 'Growth Capital Investment Process',
          description: 'Fallback workflow template',
          definition: { stages: new Array(6).fill(0), metadata: { estimatedDuration: 30 } }
        }
      ]);
      setActiveWorkflows([]);
    }
  }, []);

  useEffect(() => {
    loadWorkflows();
  }, [loadWorkflows]);

  // Load analytics on mount and whenever tab becomes active or prospects change
  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        let data = null;
        if (mlAnalyticsEngine?.getPipelineAnalytics) {
          data = await mlAnalyticsEngine.getPipelineAnalytics();
        }
        const base = buildFallbackAnalytics(prospects);
        const merged = {
          ...base,
          ...(data || {})
        };
        // Always ensure a usable stage_distribution map (all known stages present)
        const dist = merged.stage_distribution && typeof merged.stage_distribution === 'object'
          ? { ...base.stage_distribution, ...merged.stage_distribution }
          : base.stage_distribution;
        setAnalytics({ ...merged, stage_distribution: dist });
      } catch (e) {
        console.error('Failed to load analytics, using fallback:', e);
        setAnalytics(buildFallbackAnalytics(prospects));
      }
    };
    // eager load on mount and when tab shown, also refresh if prospects change
    if (activeTab === 'analytics' || analytics == null) {
      loadAnalytics();
    }
  }, [activeTab, prospects, buildFallbackAnalytics]);

  const handleCreateProspect = () => {
    setShowCreateModal(true);
  };

  const handleCreateWorkflow = () => {
    setShowWorkflowModal(true);
  };

  const handleWorkflowCreated = (workflow) => {
    // Refresh workflows list
    loadWorkflows();
    // Show success message or notification
    console.log('Workflow created:', workflow);
  };

  // moved above useEffect to avoid temporal dead zone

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
    { id: 'medispa', label: 'Medispa Deals', icon: Stethoscope },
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
          <span className="text-muted-foreground dark:text-gray-400">Loading pipeline data...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="max-w-7xl mx-auto padding-rhythm-lg">
        <header className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4">
            <Target className="w-8 h-8 text-primary" aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-3">Pipeline & Sourcing Hub</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Manage deal flow, track prospects, and optimize sourcing operations
          </p>
          <div className="flex items-center justify-center mt-3">
            <button
              onClick={handleCreateProspect}
              className="btn-primary inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium shadow focus:outline-none focus:ring-2 focus:ring-primary/50 hover:opacity-90 transition"
              aria-label="Create new prospect"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Prospect
            </button>
          </div>
        </header>

        <main role="main" className="space-y-6">

      {/* Create Prospect Modal */}
      {showCreateModal && (
        <CreateProspectModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            // refresh list after creation
            loadProspects();
          }}
        />
      )}

      {/* Create Workflow Modal */}
      {showWorkflowModal && (
        <CreateWorkflowModal
          isOpen={showWorkflowModal}
          onClose={() => setShowWorkflowModal(false)}
          onCreated={handleWorkflowCreated}
        />
      )}

        {/* Key Metrics */}
        {metrics && (
          <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-xl shadow-subtle p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <MetricCard
                tone="blue"
                label="Total Pipeline Value"
                value={formatCurrency(metrics.pipelineValue)}
                ariaLabel="Total Pipeline Value"
                delta="Updated just now"
              />
              <MetricCard
                tone="green"
                label="Active Prospects"
                value={formatNumber(metrics.totalProspects)}
                ariaLabel="Active Prospects"
                delta=""
              />
              <MetricCard
                tone="purple"
                label="Qualified Leads"
                value={formatNumber(metrics.activeDeals)}
                ariaLabel="Qualified Leads"
                delta=""
              />
              <MetricCard
                tone="yellow"
                label="Avg Lead Score"
                value={Math.round(metrics.conversionRate * 100)}
                ariaLabel="Average Lead Score"
                delta=""
              />
            </div>
          </div>
        )}

        {/* Tab Navigation (ARIA-compliant) */}
        <div className="border-b border-border/50">
          {/* Make tablist horizontally scrollable to prevent overlap on smaller widths */}
          <div className="relative -mx-2">
            <div
              role="tablist"
              aria-label="Pipeline sections"
              className="flex items-center gap-2 px-2 overflow-x-auto whitespace-nowrap"
            >
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`panel-${tab.id}`}
                    id={`tab-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    className={`shrink-0 inline-flex items-center px-3 py-2 text-sm rounded-t-md border-b-2 ${
                      selected
                        ? "border-primary text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Tab Content */}
        <div className="pt-4">
          <div
            role="tabpanel"
            id={`panel-${activeTab}`}
            aria-labelledby={`tab-${activeTab}`}
          >
            {activeTab === 'pipeline' && (
              <EnhancedPipelineView
                prospects={processedProspects}
                onFilterChange={handleFilterChange}
                filters={filters}
                enterpriseFeatures={enterpriseFeatures}
              />
            )}
            {activeTab === 'origination' && (
              <DealOriginationEngine
                prospects={processedProspects}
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
                onCreateLead={() => setShowCreateModal(true)}
                onQualifyLead={(p) => console.info('Qualify lead', p)}
                onRequestIntro={(p) => console.info('Request intro', p)}
                onOpenDiligence={(p) => console.info('Open diligence', p)}
                onRouteToICP={(p) => console.info('Route to IC pack', p)}
                onScoreRecompute={(list) => console.info('Recompute scores for', list.length, 'candidates')}
              />
            )}
            {activeTab === 'market' && (
              <MarketIntelligenceHub sector="Technology" horizon="12M" />
            )}
            {activeTab === 'sourcing' && <AISourcingView />}
            {activeTab === 'workflow' && (
              <WorkflowManagementView
                onCreateWorkflow={handleCreateWorkflow}
                onWorkflowCreated={handleWorkflowCreated}
              />
            )}
            {activeTab === 'integrations' && <IntegrationsView />}
            {activeTab === 'relationships' && <RelationshipsView />}
            {activeTab === 'analytics' && (
              <EnhancedAnalyticsView analytics={analytics} />
            )}
            {activeTab === 'medispa' && <MedispaDealSourcing />}
            {activeTab === 'compliance' && <ComplianceView />}
          </div>
        </div>

        </main>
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
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-2">
              Search
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search companies..."
                className="w-full pl-10 pr-4 py-2 border border-border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="filter-stage" className="block text-sm font-medium text-foreground dark:text-gray-300 mb-2">
              Stage
            </label>
            <select
              id="filter-stage"
              value={filters.stage}
              onChange={(e) => onFilterChange('stage', e.target.value)}
              className="w-full px-3 py-2 border border-border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">All Stages</option>
              {Object.entries(PIPELINE_STAGE_CONFIG).map(([key, config]) => (
                <option key={key} value={key}>{config.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-priority" className="block text-sm font-medium text-foreground dark:text-gray-300 mb-2">
              Priority
            </label>
            <select
              id="filter-priority"
              value={filters.priority}
              onChange={(e) => onFilterChange('priority', e.target.value)}
              className="w-full px-3 py-2 border border-border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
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
                className="rounded border-border text-primary shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              />
              <span className="ml-2 text-sm text-foreground dark:text-gray-300">Hot leads only</span>
            </label>
          </div>
        </div>
      </div>

      {/* Prospects List */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-border dark:border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-border dark:border-gray-700">
          <h2 className="text-lg font-medium text-foreground dark:text-white">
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
            <h3 className="mt-2 text-sm font-medium text-foreground dark:text-white">No prospects found</h3>
            <p className="mt-1 text-sm text-muted-foreground dark:text-gray-400">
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
    <div className="p-6 hover:bg-muted/50 dark:hover:bg-gray-700/50 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h4 className="text-lg font-medium text-foreground dark:text-white">
              {prospect.company_name}
            </h4>
            
            {(prospect.hot_lead || prospect.is_hot_lead) && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-destructive/10 text-red-800 dark:bg-red-900/20 dark:text-red-400">
                🔥 Hot Lead
              </span>
            )}
            
            {isOverdue && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-warning/10 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400">
                <Clock className="w-3 h-3 mr-1" />
                Overdue
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
            <div>
              <p className="text-sm text-muted-foreground dark:text-gray-400">Sector</p>
              <p className="text-sm font-medium text-foreground dark:text-white">
                {prospect.sector} {prospect.subsector ? `/ ${prospect.subsector}` : ''}
              </p>
            </div>
            
            <div>
              <p className="text-sm text-muted-foreground dark:text-gray-400">Estimated Value</p>
              <p className="text-sm font-medium text-foreground dark:text-white">
                {new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: prospect.currency || 'USD',
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0
                }).format(prospect.estimated_value)}
              </p>
            </div>
            
            <div>
              <p className="text-sm text-muted-foreground dark:text-gray-400">Lead Score</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="h-2 rounded-full bg-indigo-600"
                    style={{ width: `${prospect.lead_score}%` }}
                  />
                </div>
                <span className="text-sm font-medium text-foreground dark:text-white">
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
                <span className="text-sm text-muted-foreground dark:text-gray-400">
                  {stageConfig?.name}
                </span>
              </div>
              
              <div className="text-sm text-muted-foreground dark:text-gray-400">
                {(prospect.days_in_stage ?? 0)} days in stage
              </div>
            </div>

            <button className="inline-flex items-center text-sm text-primary dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300" aria-label={`View details for ${prospect.company_name}`}>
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
function WorkflowManagementView({ onCreateWorkflow, onWorkflowCreated }) {
  const [workflows, setWorkflows] = useState([]);
  const [activeWorkflows, setActiveWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const loadWorkflows = useCallback(async () => {
    try {
      setLoading(true);
      // Load workflow templates and active workflows
      const [templates, instances] = await Promise.all([
        workflowEngine.getWorkflowDefinitions({ isTemplate: true }),
        workflowEngine.getWorkflowInstances({ status: 'active' })
      ]);
      
      // Transform templates to match the expected format
      const transformedTemplates = (templates || []).map(template => ({
        id: template.id,
        name: template.name,
        description: template.description,
        stages: template.definition?.stages?.length || 0,
        averageDuration: `${template.definition?.metadata?.estimatedDuration || 30} days`,
        successRate: '75%', // This would come from analytics
        activeInstances: instances?.filter(instance => instance.workflow_definition_id === template.id).length || 0
      }));
      
      // Transform instances to match the expected format
      const transformedInstances = (instances || []).map(instance => ({
        id: instance.id,
        dealName: instance.deal_name || 'Unknown Deal',
        workflowName: instance.workflow_name || 'Unknown Workflow',
        currentStage: instance.current_stage || 'Unknown',
        progress: instance.progress || 0,
        slaStatus: instance.sla_status || 'on_track',
        assignee: instance.assignee || 'Unassigned',
        daysInStage: instance.days_in_stage || 0
      }));
      
      setWorkflows(transformedTemplates);
      setActiveWorkflows(transformedInstances);
    } catch (error) {
      console.error('Failed to load workflows:', error);
      // Fallback to mock data if API fails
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
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWorkflows();
  }, [loadWorkflows]);

  // Notify parent when workflows are loaded
  useEffect(() => {
    if (onWorkflowCreated && workflows.length > 0) {
      onWorkflowCreated(workflows);
    }
  }, [workflows, onWorkflowCreated]);

  return (
    <div className="space-y-6">
      {loading && (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          <span className="ml-2 text-muted-foreground dark:text-gray-400">Loading workflows...</span>
        </div>
      )}
      
      {!loading && (
        <>
          {/* Workflow Templates */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-border dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-foreground dark:text-white">
            Workflow Templates
          </h3>
          <button 
            onClick={onCreateWorkflow}
            className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Workflow
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {workflows.map(workflow => (
            <div key={workflow.id} className="border border-border dark:border-gray-600 rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-semibold text-foreground dark:text-white">
                    {workflow.name}
                  </h4>
                  <p className="text-sm text-muted-foreground dark:text-gray-400">
                    {workflow.description}
                  </p>
                </div>
                <Settings className="w-5 h-5 text-gray-400" />
              </div>
              
              <div className="grid grid-cols-4 gap-3 text-sm">
                <div className="text-center">
                  <div className="font-medium text-foreground dark:text-white">{workflow.stages}</div>
                  <div className="text-muted-foreground">Stages</div>
                </div>
                <div className="text-center">
                  <div className="font-medium text-foreground dark:text-white">{workflow.averageDuration}</div>
                  <div className="text-muted-foreground">Avg Duration</div>
                </div>
                <div className="text-center">
                  <div className="font-medium text-success">{workflow.successRate}</div>
                  <div className="text-muted-foreground">Success Rate</div>
                </div>
                <div className="text-center">
                  <div className="font-medium text-primary">{workflow.activeInstances}</div>
                  <div className="text-muted-foreground">Active</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Workflow Instances */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-border dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-foreground dark:text-white mb-6">
          Active Workflows ({activeWorkflows.length})
        </h3>
        
        <div className="space-y-4">
          {activeWorkflows.map(workflow => (
            <div key={workflow.id} className="border border-border dark:border-gray-600 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-medium text-foreground dark:text-white">
                      {workflow.dealName}
                    </h4>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      workflow.slaStatus === 'on_track' 
                        ? 'bg-success/10 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : 'bg-warning/10 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                    }`}>
                      {workflow.slaStatus === 'on_track' ? 'On Track' : 'At Risk'}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-6 text-sm text-muted-foreground dark:text-gray-400">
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
                  <button className="p-2 text-gray-400 hover:text-primary">
                    <Eye className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-success">
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
        </>
      )}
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
        <RefreshCw className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Integration Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground dark:text-gray-400">Connected</p>
              <p className="text-2xl font-bold text-success">
                {connectors.filter(c => c.status === 'connected').length}
              </p>
            </div>
            <CheckCircle2 className="w-8 h-8 text-success" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground dark:text-gray-400">Total Requests</p>
              <p className="text-2xl font-bold text-primary">
                {connectors.reduce((sum, c) => sum + (c.metrics?.totalRequests || 0), 0).toLocaleString()}
              </p>
            </div>
            <Activity className="w-8 h-8 text-primary" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground dark:text-gray-400">Success Rate</p>
              <p className="text-2xl font-bold text-primary">
                {connectors.length > 0 
                  ? Math.round(connectors.reduce((sum, c) => sum + parseFloat(c.metrics?.successRate || 0), 0) / connectors.length)
                  : 0}%
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-primary" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground dark:text-gray-400">Avg Response Time</p>
              <p className="text-2xl font-bold text-primary">
                {connectors.length > 0 
                  ? Math.round(connectors.reduce((sum, c) => sum + (c.metrics?.averageResponseTime || 0), 0) / connectors.length)
                  : 0}ms
              </p>
            </div>
            <Zap className="w-8 h-8 text-primary" />
          </div>
        </div>
      </div>

      {/* Connector Details */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-border dark:border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-border dark:border-gray-700">
          <h3 className="text-lg font-semibold text-foreground dark:text-white">
            Integration Connectors
          </h3>
        </div>
        
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {connectors.map(connector => (
            <div key={connector.id} className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-medium text-foreground dark:text-white">
                      {connector.name}
                    </h4>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      connector.status === 'connected'
                        ? 'bg-success/10 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : connector.status === 'failed'
                        ? 'bg-destructive/10 text-red-800 dark:bg-red-900 dark:text-red-200'
                        : 'bg-muted text-foreground dark:bg-gray-700 dark:text-gray-200'
                    }`}>
                      {connector.status}
                    </span>
                    {connector.healthStatus && (
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        connector.healthStatus === 'healthy'
                          ? 'bg-success/10 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : 'bg-warning/10 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                      }`}>
                        {connector.healthStatus}
                      </span>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Type:</span>
                      <span className="ml-2 font-medium">{connector.type}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Requests:</span>
                      <span className="ml-2 font-medium">{(connector.metrics?.totalRequests || 0).toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Success Rate:</span>
                      <span className="ml-2 font-medium text-success">{connector.metrics?.successRate || 0}%</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Avg Response:</span>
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
                              ? 'bg-destructive/50' : 'bg-success/50'
                          }`}
                          style={{ width: `${(connector.rateLimit.used / connector.rateLimit.limit) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="flex items-center gap-2 ml-4">
                  <button className="p-2 text-gray-400 hover:text-primary">
                    <Settings className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-success">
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

  const totalInDistribution = useMemo(() => {
    if (!analytics?.stage_distribution) return 0;
    return Object.values(analytics.stage_distribution).reduce((s, n) => s + (Number(n) || 0), 0);
  }, [analytics]);
  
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
        <h3 className="mt-2 text-lg font-medium text-foreground dark:text-white">Loading Analytics</h3>
      </div>
    );
  }

  if (!analytics.stage_distribution || totalInDistribution === 0) {
    return (
      <div className="text-center py-12">
        <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-lg font-medium text-foreground dark:text-white">No analytics available</h3>
        <p className="text-sm text-muted-foreground dark:text-gray-400">
          No prospects found in the pipeline. Stage distribution will appear once prospects are added.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Traditional Analytics */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
        <h3 className="text-lg font-medium text-foreground dark:text-white mb-4">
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
                  <span className="text-sm font-medium text-foreground dark:text-white">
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
                  <span className="text-sm text-muted-foreground dark:text-gray-400 w-8 text-right">
                    {count}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ML Model Performance */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700" role="region" aria-labelledby="metric-total-pipeline">
        <h3 className="text-lg font-medium text-foreground dark:text-white mb-4">
          ML Model Performance
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mlPerformance.map(model => (
            <div key={model.modelId} className="border border-border dark:border-gray-600 rounded-lg p-4">
              <h4 className="font-medium text-foreground dark:text-white mb-2">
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
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700" role="region" aria-labelledby="metric-active-prospects">
          <h3 className="text-lg font-medium text-foreground dark:text-white mb-4">
            Market Trend Analysis - {marketTrends.sector}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {Math.round(marketTrends.attractivenessScore * 100)}
              </div>
              <div className="text-sm text-muted-foreground dark:text-gray-400">Attractiveness Score</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-success">
                {marketTrends.currentTrend > 0 ? '+' : ''}{Math.round(marketTrends.currentTrend * 100)}%
              </div>
              <div className="text-sm text-muted-foreground dark:text-gray-400">Current Trend</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {marketTrends.keyDrivers?.length || 0}
              </div>
              <div className="text-sm text-muted-foreground dark:text-gray-400">Key Drivers</div>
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
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700" role="region" aria-labelledby="metric-qualified-leads">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground dark:text-gray-400">SOC 2 Type II</p>
              <p className="text-lg font-semibold text-success">Compliant</p>
              <p className="text-xs text-muted-foreground">Next audit: {complianceStatus.soc2.nextAudit}</p>
            </div>
            <Shield className="w-8 h-8 text-success" />
          </div>
        </div>
        
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700" role="region" aria-labelledby="metric-avg-lead-score">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground dark:text-gray-400">ISO 27001</p>
              <p className="text-lg font-semibold text-primary">In Progress</p>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full" 
                  style={{ width: `${complianceStatus.iso27001.progress}%` }}
                />
              </div>
            </div>
            <FileText className="w-8 h-8 text-primary" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground dark:text-gray-400">GDPR</p>
              <p className="text-lg font-semibold text-success">Compliant</p>
              <p className="text-xs text-muted-foreground">{complianceStatus.gdpr.dataRequests} requests processed</p>
            </div>
            <CheckCircle2 className="w-8 h-8 text-success" />
          </div>
        </div>
      </div>

      {/* Encryption Status */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
        <h3 className="text-lg font-semibold text-foreground dark:text-white mb-4">
          Data Encryption Status
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="text-center">
            <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center ${
              complianceStatus.encryption.dataAtRest ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'
            }`}>
              <Shield className="w-6 h-6" />
            </div>
            <p className="mt-2 font-medium">Data at Rest</p>
            <p className="text-sm text-muted-foreground">AES-256 Encryption</p>
          </div>
          <div className="text-center">
            <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center ${
              complianceStatus.encryption.dataInTransit ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'
            }`}>
              <Zap className="w-6 h-6" />
            </div>
            <p className="mt-2 font-medium">Data in Transit</p>
            <p className="text-sm text-muted-foreground">TLS 1.3</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <RefreshCw className="w-6 h-6" />
            </div>
            <p className="mt-2 font-medium">Key Rotation</p>
            <p className="text-sm text-muted-foreground">Automated (90 days)</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-purple-100 text-primary flex items-center justify-center">
              <Activity className="w-6 h-6" />
            </div>
            <p className="mt-2 font-medium">Audit Trail</p>
            <p className="text-sm text-muted-foreground">7 Year Retention</p>
          </div>
        </div>
      </div>

      {/* Compliance Actions */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
        <h3 className="text-lg font-semibold text-foreground dark:text-white mb-4">
          Required Actions
        </h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-warning/5 dark:bg-yellow-900/20 rounded-lg">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-warning" />
              <div>
                <p className="font-medium text-yellow-800 dark:text-yellow-200">
                  ISO 27001 Documentation Review
                </p>
                <p className="text-sm text-warning dark:text-yellow-300">
                  Complete security policy documentation by March 1st
                </p>
              </div>
            </div>
            <button className="px-3 py-1 bg-yellow-600 text-white rounded text-sm">
              Review
            </button>
          </div>
          
          <div className="flex items-center justify-between p-3 bg-primary/5 dark:bg-blue-900/20 rounded-lg">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-primary" />
              <div>
                <p className="font-medium text-blue-800 dark:text-blue-200">
                  Quarterly Security Training
                </p>
                <p className="text-sm text-primary dark:text-blue-300">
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
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground dark:text-gray-400">Total Signals</p>
              <p className="text-2xl font-bold text-foreground dark:text-white mt-1">
                {signalStats?.total_signals?.toLocaleString()}
              </p>
            </div>
            <div className="w-12 h-12 bg-primary/10 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
              <Database className="w-6 h-6 text-primary dark:text-blue-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground dark:text-gray-400">New Prospects</p>
              <p className="text-2xl font-bold text-foreground dark:text-white mt-1">
                {signalStats?.prospects_created}
              </p>
            </div>
            <div className="w-12 h-12 bg-success/10 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
              <UserCheck className="w-6 h-6 text-success dark:text-green-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground dark:text-gray-400">Updated Prospects</p>
              <p className="text-2xl font-bold text-foreground dark:text-white mt-1">
                {signalStats?.prospects_updated}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-primary dark:text-purple-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground dark:text-gray-400">Active Sources</p>
              <p className="text-2xl font-bold text-foreground dark:text-white mt-1">
                {connectors?.filter(c => c.enabled).length}
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
              <Target className="w-6 h-6 text-warning dark:text-orange-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Data Source Connectors */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-border dark:border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-border dark:border-gray-700">
          <h3 className="text-lg font-medium text-foreground dark:text-white">
            Signal Integration Sources
          </h3>
          <p className="text-sm text-muted-foreground dark:text-gray-400 mt-1">
            Configure and monitor external data source integrations
          </p>
        </div>

        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {connectors.map((connector) => (
            <div key={connector.id} className="px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={cn(
                  'w-3 h-3 rounded-full',
                  connector.status === 'connected' && 'bg-success/50',
                  connector.status === 'active' && 'bg-primary/50',
                  connector.status === 'not_configured' && 'bg-gray-400'
                )} />
                <div>
                  <h4 className="text-sm font-medium text-foreground dark:text-white">
                    {connector.name}
                  </h4>
                  <p className="text-sm text-muted-foreground dark:text-gray-400 capitalize">
                    {connector.status.replace('_', ' ')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                {signalStats?.source_breakdown[connector.id] && (
                  <span className="text-sm text-muted-foreground dark:text-gray-400">
                    {signalStats.source_breakdown[connector.id].toLocaleString()} signals
                  </span>
                )}
                <button
                  className={cn(
                    'px-3 py-1 rounded-lg text-sm font-medium transition-colors',
                    connector.enabled
                      ? 'bg-success/10 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                      : 'bg-muted text-foreground dark:bg-gray-700 dark:text-gray-300'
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
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
        <h3 className="text-lg font-medium text-foreground dark:text-white mb-4">
          Recent Signal Activity
        </h3>
        
        <div className="space-y-3">
          {[
            { company: 'TechCorp Solutions', signal: 'Series B Funding', source: 'Crunchbase', time: '2 minutes ago', score: 85 },
            { company: 'GrowthSoft Inc', signal: 'Executive Hire', source: 'ZoomInfo', time: '15 minutes ago', score: 72 },
            { company: 'InnovateTech Systems', signal: 'Website Activity', source: 'Internal', time: '32 minutes ago', score: 65 },
            { company: 'ScaleSoft LLC', signal: 'Technology Adoption', source: 'ZoomInfo', time: '1 hour ago', score: 78 }
          ].map((signal, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-muted/50 dark:bg-gray-700/50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-primary/50 rounded-full" />
                <div>
                  <p className="text-sm font-medium text-foreground dark:text-white">
                    {signal.company}
                  </p>
                  <p className="text-xs text-muted-foreground dark:text-gray-400">
                    {signal.signal} • {signal.source}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground dark:text-gray-400">Score:</span>
                  <span className="text-sm font-medium text-foreground dark:text-white">
                    {signal.score}
                  </span>
                </div>
                <span className="text-xs text-muted-foreground dark:text-gray-400">
                  {signal.time}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex justify-center">
          <a
            href="/reporting-analytics-hub#signal-activity"
            className="text-sm text-primary dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300"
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
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground dark:text-gray-400">Total Contacts</p>
              <p className="text-2xl font-bold text-foreground dark:text-white mt-1">{contacts.length}</p>
            </div>
            <Users className="w-6 h-6 text-primary" />
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground dark:text-gray-400">Avg Relationship Strength</p>
              <p className="text-2xl font-bold text-foreground dark:text-white mt-1">{avgStrength}</p>
            </div>
            <TrendingUp className="w-6 h-6 text-success" />
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground dark:text-gray-400">Bankers Covered</p>
              <p className="text-2xl font-bold text-foreground dark:text-white mt-1">{contacts.filter(c=>c.role==='Banker').length}</p>
            </div>
            <UserCheck className="w-6 h-6 text-primary" />
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground dark:text-gray-400">Open Banker Intros</p>
              <p className="text-2xl font-bold text-foreground dark:text-white mt-1">{bankerCoverage.reduce((s,b)=>s+b.intros,0)}</p>
            </div>
            <Target className="w-6 h-6 text-warning" />
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-border dark:border-gray-700">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative md:w-1/2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={search}
              onChange={(e)=>setSearch(e.target.value)}
              placeholder="Search contacts, firms, emails..."
              className="w-full pl-10 pr-3 py-2 rounded-lg border border-border dark:border-gray-600 focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
          <select
            value={filter}
            onChange={(e)=>setFilter(e.target.value)}
            className="md:w-44 px-3 py-2 rounded-lg border border-border dark:border-gray-600 dark:bg-gray-700 dark:text-white"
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
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-border dark:border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-border dark:border-gray-700">
          <h3 className="text-lg font-medium text-foreground dark:text-white">Banker Coverage</h3>
          <p className="text-sm text-muted-foreground dark:text-gray-400">Firms covered, intros this quarter, and open deals</p>
        </div>
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {bankerCoverage.map((b)=> (
            <div key={b.banker} className="px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-700 dark:text-indigo-300 font-semibold">
                  {b.banker.split(' ').map(s=>s[0]).join('')}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground dark:text-white">{b.banker}</p>
                  <p className="text-xs text-muted-foreground dark:text-gray-400">{b.firms} firms • {b.intros} intros</p>
                </div>
              </div>
              <div className="text-sm text-foreground dark:text-gray-300">{b.openDeals} open deals</div>
            </div>
          ))}
        </div>
      </div>

      {/* Contacts Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-border dark:border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-border dark:border-gray-700 flex items-center justify-between">
          <h3 className="text-lg font-medium text-foreground dark:text-white">Contacts</h3>
          <span className="text-sm text-muted-foreground dark:text-gray-400">{filtered.length} shown</span>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-muted/50 dark:bg-gray-800/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Role</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Firm</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Owner</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Strength</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Last Touch</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filtered.map((c)=> (
                <tr key={c.id} className="hover:bg-muted/50 dark:hover:bg-gray-700/40">
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-foreground dark:text-gray-300">
                        {c.name.split(' ').map(s=>s[0]).join('')}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-foreground dark:text-white">{c.name}</div>
                        <div className="text-xs text-muted-foreground">{c.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3 text-sm text-foreground dark:text-gray-300">{c.role}</td>
                  <td className="px-6 py-3 text-sm text-foreground dark:text-gray-300">{c.firm}</td>
                  <td className="px-6 py-3 text-sm text-foreground dark:text-gray-300">{c.owner}</td>
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 w-32 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div className="h-2 rounded-full bg-indigo-600" style={{ width: `${c.strength}%` }} />
                      </div>
                      <span className="text-sm text-foreground dark:text-gray-200 w-8 text-right">{c.strength}</span>
                    </div>
                  </td>
                  <td className="px-6 py-3 text-sm text-foreground dark:text-gray-300">{c.last_touch}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-sm text-muted-foreground dark:text-gray-400">No contacts match your filters.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Heatmap placeholder */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
        <h3 className="text-lg font-medium text-foreground dark:text-white mb-2">Relationship Heatmap</h3>
        <p className="text-sm text-muted-foreground dark:text-gray-400 mb-4">Quick view of relationship strength by role</p>
        <div className="grid grid-cols-3 gap-3">
          {['Banker','Founder','Investor'].map((r)=>{
            const roleAvg = contacts.filter(c=>c.role===r).reduce((s,c)=>s+c.strength,0);
            const roleCount = contacts.filter(c=>c.role===r).length || 1;
            const score = Math.round(roleAvg/roleCount);
            const color = score >= 75 ? 'bg-success/50' : score >= 50 ? 'bg-warning/50' : 'bg-destructive/50';
            return (
              <div key={r} className="p-4 rounded-lg border border-border dark:border-gray-700">
                <div className="text-sm text-foreground dark:text-gray-300 mb-2">{r}</div>
                <div className={cn('h-3 rounded-full', color)} style={{ width: `${score}%` }} />
                <div className="text-xs text-muted-foreground dark:text-gray-400 mt-2">Avg strength: {score}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Contact Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={()=>setShowAdd(false)} />
          <div className="relative bg-white dark:bg-gray-900 border border-border dark:border-gray-700 rounded-xl w-full max-w-lg p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-foreground mb-4">Add Contact</h3>
            <form onSubmit={onCreate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm mb-1">Name</label>
                  <input value={form.name} onChange={(e)=>setForm({...form, name:e.target.value})} className="w-full px-3 py-2 rounded-md border border-border dark:border-gray-700 dark:bg-gray-800" />
                </div>
                <div>
                  <label className="block text-sm mb-1">Role</label>
                  <select value={form.role} onChange={(e)=>setForm({...form, role:e.target.value})} className="w-full px-3 py-2 rounded-md border border-border dark:border-gray-700 dark:bg-gray-800">
                    <option>Banker</option>
                    <option>Founder</option>
                    <option>Investor</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm mb-1">Firm</label>
                  <input value={form.firm} onChange={(e)=>setForm({...form, firm:e.target.value})} className="w-full px-3 py-2 rounded-md border border-border dark:border-gray-700 dark:bg-gray-800" />
                </div>
                <div>
                  <label className="block text-sm mb-1">Owner</label>
                  <input value={form.owner} onChange={(e)=>setForm({...form, owner:e.target.value})} className="w-full px-3 py-2 rounded-md border border-border dark:border-gray-700 dark:bg-gray-800" />
                </div>
                <div>
                  <label className="block text-sm mb-1">Email</label>
                  <input type="email" value={form.email} onChange={(e)=>setForm({...form, email:e.target.value})} className="w-full px-3 py-2 rounded-md border border-border dark:border-gray-700 dark:bg-gray-800" />
                </div>
                <div>
                  <label className="block text-sm mb-1">Phone</label>
                  <input value={form.phone} onChange={(e)=>setForm({...form, phone:e.target.value})} className="w-full px-3 py-2 rounded-md border border-border dark:border-gray-700 dark:bg-gray-800" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm mb-1">Relationship Strength</label>
                  <input type="range" min={0} max={100} value={form.strength} onChange={(e)=>setForm({...form, strength:e.target.value})} className="w-full" />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={()=>setShowAdd(false)} className="px-3 py-2 rounded-md border border-border dark:border-gray-700">Cancel</button>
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
        <h3 className="mt-2 text-lg font-medium text-foreground dark:text-white">Loading Analytics</h3>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stage Distribution */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
        <h3 className="text-lg font-medium text-foreground dark:text-white mb-4">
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
                  <span className="text-sm font-medium text-foreground dark:text-white">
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
                  <span className="text-sm text-muted-foreground dark:text-gray-400 w-8 text-right">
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
