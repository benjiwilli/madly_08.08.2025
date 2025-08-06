import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useEntity, useEntityInstrumentation } from '../contexts/EntityContext';
import { 
  Plus, 
  Search, 
  FileText, 
  BarChart3, 
  Target, 
  Clock,
  Download,
  Eye,
  Edit,
  TrendingUp,
  Calendar,
  Filter,
  Activity,
  AlertTriangle,
  RefreshCw,
  DollarSign,
  Users,
  Globe,
  Briefcase,
  Layers,
  Settings,
  LineChart,
  PieChart,
  Award,
  Zap,
  Shield,
  Brain,
  Network,
  Building,
  FileCheck,
  MessageSquare,
  Gavel,
  Calculator,
  TrendingDown,
  CheckCircle2,
  AlertCircle,
  Star
} from 'lucide-react';
import { cn } from '../utils/cn';
import exitReadinessPackService from '../services/exitReadinessPackService';
import * as checklistService from '../services/checklistService';
// TODO: Create aiEngines module or remove dependency
// import { riskAssessmentEngine, personalizationEngine } from '../lib/aiEngines';
import { EXIT_STAGES, EXIT_TYPES } from '../models/ExitReadinessModels';
import AssessmentCreationModal from './exit-readiness-pack/components/AssessmentCreationModal.jsx';
import { ScoreBreakdown, ReadinessGauge, RiskIndicator, MetricCard } from '../components/DataVisualization';
import CIMCreationModal from './exit-readiness-pack/components/CIMCreationModal.jsx';
import AssessmentDetailModal from './exit-readiness-pack/components/AssessmentDetailModal.jsx';
import AssessmentTable from './exit-readiness-pack/components/AssessmentTable.jsx';
import PageToolbar from '../components/layout/PageToolbar.jsx';
import Breadcrumb from '../components/ui/Breadcrumb.jsx';
import InsightPanel from '../components/InsightPanel.jsx';
import Button from '../components/ui/Button';
import Icon from '../components/AppIcon.jsx';
import ExitTimeline from '../components/exit/ExitTimeline.jsx';

// Import new institutional-grade components
import StrategicExitPlanner from './exit-readiness-pack/components/StrategicExitPlanner.jsx';
import ValueMaximizationEngine from './exit-readiness-pack/components/ValueMaximizationEngine.jsx';
import MarketTimingAnalyzer from './exit-readiness-pack/components/MarketTimingAnalyzer.jsx';
import BuyerIntelligenceHub from './exit-readiness-pack/components/BuyerIntelligenceHub.jsx';
import AuctionProcessManager from './exit-readiness-pack/components/AuctionProcessManager.jsx';
import MultiMethodValuation from './exit-readiness-pack/components/MultiMethodValuation.jsx';
import MarketingMaterialGenerator from './exit-readiness-pack/components/MarketingMaterialGenerator.jsx';
import DueDiligencePreparation from './exit-readiness-pack/components/DueDiligencePreparation.jsx';
import NegotiationSupport from './exit-readiness-pack/components/NegotiationSupport.jsx';
import ProcessManagementCenter from './exit-readiness-pack/components/ProcessManagementCenter.jsx';

// Temporary fallback implementations for missing aiEngines
const riskAssessmentEngine = {
  assessExitReadiness: async (assessment, deal, market) => ({
    riskLevel: 'moderate',
    recommendations: ['Review financial metrics', 'Update market analysis'],
    confidence: 0.75
  })
};

const personalizationEngine = {
  getUserProfile: async (tenantId, userId) => ({
    preferences: {},
    history: [],
    customizations: {}
  })
};

// Local helpers for filters persistence and CSV
const persistView = (k,v)=>{ try{ localStorage.setItem(`exit:view:${k}`, JSON.stringify(v)); }catch{} };
const toCSV = (rows, headers)=>{ const cols = headers || Object.keys(rows[0]||{}); const esc=v=>`${v??''}`.replaceAll('"','""'); return [cols.join(',') , ...rows.map(r=> cols.map(c=>`"${esc(r[c])}"`).join(','))].join('\n'); };

export default function ExitReadinessPackPage() {
  const { tenantId, entityType, entityId, stage } = useEntity();
  // Phase 1 instrumentation
  useEntityInstrumentation("exit-readiness-pack");
  
  // Core state management
  const [activeTab, setActiveTab] = useState('strategic-planning');
  const [assessments, setAssessments] = useState([]);
  const [cimTemplates, setCimTemplates] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCIMModal, setShowCIMModal] = useState(false);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [filters, setFilters] = useState({ exit_type: '', current_stage: '', readiness_threshold: 0 });
  const [savedViewKey] = useState('default');
  
  // Enhanced Intelligence State
  const [intelligenceEnabled, setIntelligenceEnabled] = useState(true);
  const [checklistInsights, setChecklistInsights] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [intelligenceLoading, setIntelligenceLoading] = useState(false);
  
  // Institutional-grade state management
  const [exitStrategies, setExitStrategies] = useState([]);
  const [marketAnalysis, setMarketAnalysis] = useState(null);
  const [buyerProfiles, setBuyerProfiles] = useState([]);
  const [valuationScenarios, setValuationScenarios] = useState([]);
  const [marketingMaterials, setMarketingMaterials] = useState([]);
  const [processTimeline, setProcessTimeline] = useState(null);
  const [dealStructures, setDealStructures] = useState([]);
  const [stakeholderComms, setStakeholderComms] = useState([]);
  const [complianceStatus, setComplianceStatus] = useState(null);
  const [performanceMetrics, setPerformanceMetrics] = useState(null);

  // Guard against stale async updates to prevent render thrash/freeze
  const insightsAbortRef = React.useRef({ aborted: false, token: 0 });

  const loadIntelligentInsights = useCallback(async () => {
    if (!intelligenceEnabled) return;

    // create a request token; if a newer call starts, older results are ignored
    const myToken = (insightsAbortRef.current.token || 0) + 1;
    insightsAbortRef.current = { aborted: false, token: myToken };

    setIntelligenceLoading(true);
    try {
      // Load checklist templates for exit readiness context
      const templates = await checklistService.getTemplates(
        tenantId,
        userProfile,
        {
          context: { type: 'exit_readiness' },
          focus_areas: ['financial', 'legal', 'operational', 'commercial']
        }
      );
      
      if (insightsAbortRef.current.aborted || insightsAbortRef.current.token !== myToken) {
        return;
      }

      if (templates && templates.length > 0) {
        // Get instances for exit readiness assessment
        const instances = await Promise.all(
          templates.map(async (template) => {
            const instance = await checklistService.getInstance(
              tenantId,
              'exit_assessment',
              entityId || 'portfolio_overview',
              template.id,
              {
                enhance: true,
                includeCollaboration: true,
                includeBenchmarks: true,
                context: { exit_readiness: true }
              }
            );
            return instance;
          })
        );

        if (insightsAbortRef.current.aborted || insightsAbortRef.current.token !== myToken) {
          return;
        }

        const validInstances = instances.filter(Boolean);
        setChecklistInsights(prev => {
          // Avoid state churn: only update when values actually change
          try {
            const next = {
              templates,
              instances: validInstances,
              avgScore: validInstances.length > 0
                ? Math.round(validInstances.reduce((sum, inst) => sum + (inst.scores?.overallScore || 0), 0) / validInstances.length)
                : 0,
              completionRate: validInstances.length > 0
                ? Math.round(validInstances.reduce((sum, inst) => sum + (inst.scores?.completionScore || 0), 0) / validInstances.length)
                : 0
            };
            const prevJson = JSON.stringify(prev || {});
            const nextJson = JSON.stringify(next);
            return prevJson === nextJson ? prev : next;
          } catch {
            return {
              templates,
              instances: validInstances,
              avgScore: validInstances.length > 0
                ? Math.round(validInstances.reduce((sum, inst) => sum + (inst.scores?.overallScore || 0), 0) / validInstances.length)
                : 0,
              completionRate: validInstances.length > 0
                ? Math.round(validInstances.reduce((sum, inst) => sum + (inst.scores?.completionScore || 0), 0) / validInstances.length)
                : 0
            };
          }
        });
      }
      
      // Load user profile for personalization
      if (personalizationEngine) {
        const profile = await personalizationEngine.getUserProfile(tenantId, entityId || 'current_user');
        if (!insightsAbortRef.current.aborted && insightsAbortRef.current.token === myToken) {
          setUserProfile(prev => {
            // minimize updates if profile unchanged
            const prevJson = JSON.stringify(prev || {});
            const nextJson = JSON.stringify(profile || {});
            return prevJson === nextJson ? prev : profile;
          });
        }
      }
    } catch (error) {
      console.error('Error loading intelligent insights:', error);
    } finally {
      if (!insightsAbortRef.current.aborted && insightsAbortRef.current.token === myToken) {
        setIntelligenceLoading(false);
      }
    }
  }, [tenantId, entityId, /* userProfile removed to avoid re-fetch loops */ intelligenceEnabled]);

  const exitAbortRef = React.useRef({ aborted: false, token: 0 });

  const loadExitData = useCallback(async () => {
    const myToken = (exitAbortRef.current.token || 0) + 1;
    exitAbortRef.current = { aborted: false, token: myToken };

    setLoading(true);
    try {
      const assessmentsResult = exitReadinessPackService.getExitAssessments(filters);
      if (!exitAbortRef.current.aborted && exitAbortRef.current.token === myToken) {
        if (assessmentsResult?.success) {
          setAssessments(prev => {
            const next = assessmentsResult.data || [];
            const prevJson = JSON.stringify(prev || []);
            const nextJson = JSON.stringify(next || []);
            return prevJson === nextJson ? prev : next;
          });
        } else {
          setAssessments([]);
        }
      }

      const cimResult = exitReadinessPackService.getCIMTemplates ? exitReadinessPackService.getCIMTemplates() : null;
      if (!exitAbortRef.current.aborted && exitAbortRef.current.token === myToken) {
        if (cimResult?.success) {
          setCimTemplates(prev => {
            const next = cimResult.data || [];
            return JSON.stringify(prev || []) === JSON.stringify(next || []) ? prev : next;
          });
        } else {
          setCimTemplates([]);
        }
      }

      const analyticsResult = exitReadinessPackService.getExitAnalytics ? exitReadinessPackService.getExitAnalytics('30d') : null;
      if (!exitAbortRef.current.aborted && exitAbortRef.current.token === myToken) {
        if (analyticsResult?.success) {
          setAnalytics(prev => {
            const next = analyticsResult.data || null;
            return JSON.stringify(prev || null) === JSON.stringify(next || null) ? prev : next;
          });
        } else {
          setAnalytics(null);
        }
      }
      
      // Load intelligent insights if enabled
      if (intelligenceEnabled) {
        await loadIntelligentInsights();
      }
    } catch (error) {
      console.error('Error loading exit data:', error);
    } finally {
      if (!exitAbortRef.current.aborted && exitAbortRef.current.token === myToken) {
        setLoading(false);
      }
    }
  }, [filters, intelligenceEnabled, loadIntelligentInsights]);

  useEffect(() => {
    exitAbortRef.current.aborted = false;
    loadExitData();
    return () => {
      // cancel any in-flight updates to avoid setState on unmounted or race loops
      exitAbortRef.current.aborted = true;
      insightsAbortRef.current.aborted = true;
    };
  }, [loadExitData]);

  const handleFilterChange = (key, value) => setFilters(prev => ({ ...prev, [key]: value }));
  
  const handleCreateAssessment = () => setShowCreateModal(true);
  
  const handleCreateCIM = () => setShowCIMModal(true);
  
  const handleViewAssessment = (assessment) => setSelectedAssessment(assessment);

  const handleRunAssessment = async (assessmentId) => {
    try {
      // Enhanced assessment with checklist intelligence
      const assessmentResult = await exitReadinessPackService.runReadinessAssessment(assessmentId);
      
      if (intelligenceEnabled && checklistInsights) {
        // Enhance assessment with checklist insights
        const enhancement = await enhanceAssessmentWithChecklist(assessmentResult.data, checklistInsights);
        if (enhancement) {
          console.log('Assessment enhanced with checklist intelligence:', enhancement);
        }
      }
      
      if (assessmentResult.success) loadExitData();
    } catch (error) { 
      console.error('Error running assessment:', error); 
    }
  };

  const handleGenerateReport = async (assessmentId, reportType = 'comprehensive') => {
    try {
      const reportData = {
        reportType,
        includeChecklist: intelligenceEnabled && checklistInsights,
        includePersonalization: intelligenceEnabled && userProfile,
        enhancedAnalytics: true
      };
      
      const result = await exitReadinessPackService.generateReadinessReport(assessmentId, reportType, reportData);
      if (result.success) {
        console.log('Enhanced report generated:', result.data);
        
        // Generate intelligent insights for the report
        if (intelligenceEnabled && riskAssessmentEngine) {
          const riskInsights = await riskAssessmentEngine.assessExitReadiness(
            result.data,
            checklistInsights || {}
          );
          console.log('Risk insights added to report:', riskInsights);
        }
      }
    } catch (error) { 
      console.error('Error generating report:', error); 
    }
  };

  // Enhanced assessment creation with checklist integration
  const handleCreateAssessmentWithIntelligence = async (assessmentData) => {
    try {
      // Create base assessment
      const baseAssessment = await exitReadinessPackService.createExitAssessment(assessmentData);
      
      if (baseAssessment.success && intelligenceEnabled) {
        // Enhance with checklist intelligence
        const checklistEnhancement = await integrateChecklistWithAssessment(
          baseAssessment.data,
          checklistInsights,
          userProfile
        );
        
        if (checklistEnhancement) {
          console.log('Assessment created with intelligent enhancement:', checklistEnhancement);
        }
      }
      
      loadExitData();
      setShowCreateModal(false);
    } catch (error) {
      console.error('Error creating intelligent assessment:', error);
    }
  };

  // Helper function to enhance assessment with checklist data
  const enhanceAssessmentWithChecklist = async (assessment, insights) => {
    if (!insights || !insights.instances.length) return null;
    
    try {
      const enhancedScoring = {};
      
      // Map checklist categories to assessment dimensions
      insights.instances.forEach(instance => {
        const template = insights.templates.find(t => t.id === instance.templateId);
        if (template) {
          const category = template.category;
          enhancedScoring[`${category}_readiness`] = {
            checklist_score: instance.scores.overallScore,
            risk_adjustment: instance.scores.riskScore,
            completion_rate: instance.scores.completionScore,
            ai_insights: instance.metadata?.ai_insights || []
          };
        }
      });
      
      return {
        assessmentId: assessment.id,
        enhanced_scoring: enhancedScoring,
        overall_intelligence_boost: Math.round(insights.avgScore * 0.15),
        confidence_level: insights.completionRate
      };
    } catch (error) {
      console.error('Error enhancing assessment:', error);
      return null;
    }
  };

  // Helper function to integrate checklist with new assessment
  const integrateChecklistWithAssessment = async (assessment, insights, profile) => {
    if (!insights) return null;
    
    try {
      const integrationData = {
        assessment_id: assessment.id,
        checklist_templates: insights.templates.map(t => t.id),
        personalization_context: profile ? {
          user_preferences: profile.preferences,
          historical_patterns: profile.assessment_patterns,
          risk_tolerance: profile.risk_profile
        } : null,
        intelligence_flags: {
          auto_populate_from_checklist: true,
          enable_ai_recommendations: true,
          continuous_scoring_updates: true
        }
      };
      
      return integrationData;
    } catch (error) {
      console.error('Error integrating checklist:', error);
      return null;
    }
  };

  const riskLevel = useMemo(()=>{
    const atRisk = (assessments||[]).filter(a => a.overall_score < 50 || a.current_stage === 'negotiation').length;
    return atRisk > 5 ? 'high' : atRisk > 0 ? 'medium' : 'low';
  }, [assessments]);

  useEffect(()=> { persistView(savedViewKey, filters); }, [filters, savedViewKey]);

  const exportAssessmentsCSV = () => {
    const rows = (assessments||[]).map(a => ({ id: a.id, company: a.company_name, type: a.exit_type, stage: a.current_stage, score: a.overall_score, gaps: (a.critical_gaps||[]).length, target_exit_date: a.target_exit_date||'' }));
    const csv = toCSV(rows, ['id','company','type','stage','score','gaps','target_exit_date']);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' }); const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'exit_assessments.csv'; a.click(); URL.revokeObjectURL(url);
  };

  // Quick score bands kept inside component to avoid scope issues
  const quickScoreBands = [
    { key: 'all', label: 'All', min: 0 },
    { key: '80+', label: '80+', min: 80 },
    { key: '60-79', label: '60-79', min: 60 },
    { key: '<60', label: '<60', min: 0, max: 59 },
  ];

  // Institutional-grade navigation tabs
  const tabs = [
    { key: 'strategic-planning', label: 'Strategic Planning', icon: Target, description: 'Exit strategy optimization and value maximization' },
    { key: 'valuation-marketing', label: 'Valuation & Marketing', icon: DollarSign, description: 'Multi-method valuation and AI-powered marketing materials' },
    { key: 'execution-management', label: 'Exit Execution', icon: Settings, description: 'Process management and stakeholder coordination' },
    { key: 'buyer-intelligence', label: 'Buyer Intelligence', icon: Users, description: 'Strategic and financial buyer analysis' },
    { key: 'market-timing', label: 'Market Timing', icon: Clock, description: 'Optimal timing and market condition assessment' },
    { key: 'performance-analytics', label: 'Performance Analytics', icon: BarChart3, description: 'Exit performance tracking and analysis' },
    { key: 'legacy-assessments', label: 'Legacy Tools', icon: FileText, description: 'Traditional assessment tools and reports' }
  ];

  if (loading) {
    return (
      <div className="p-8" role="status" aria-live="polite">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" aria-label="Loading" />
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Enhanced Page Toolbar with Intelligence Features */}
      <PageToolbar
        title="Exit Readiness Pack"
        subtitle={`Comprehensive exit preparation with AI-powered insights ${intelligenceEnabled ? '• Intelligence Active' : ''}`}
        actions={
          <div className="flex items-center gap-2">
            {/* Intelligence Toggle */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIntelligenceEnabled(!intelligenceEnabled)}
                className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors ${
                  intelligenceEnabled 
                    ? 'bg-primary/10 text-primary hover:bg-blue-200' 
                    : 'bg-muted text-muted-foreground hover:bg-gray-200'
                }`}
                title={`${intelligenceEnabled ? 'Disable' : 'Enable'} AI Intelligence`}
              >
                <Icon name="Brain" size={12} />
                AI {intelligenceEnabled ? 'ON' : 'OFF'}
              </button>
              {intelligenceLoading && (
                <div className="animate-spin rounded-full h-3 w-3 border border-blue-500 border-t-transparent" />
              )}
            </div>
            
            {/* Enhanced Intelligence Indicators */}
            {intelligenceEnabled && checklistInsights && (
              <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-primary/5 border border-primary/20 rounded">
                <Icon name="CheckSquare" size={14} className="text-primary" />
                <span className="text-sm text-primary">
                  Checklist Score: {checklistInsights.avgScore}% • {checklistInsights.completionRate}% Complete
                </span>
              </div>
            )}
            
            {/* Saved Views dropdown */}
            <select
              className="input hidden md:block"
              value={savedViewKey}
              onChange={(e)=> { const key=e.target.value; const raw=localStorage.getItem(`exit:view:${key}`); if (raw) { try { setFilters(JSON.parse(raw)); } catch{} } }}
            >
              <option value="default">View: default</option>
              <option value="last">View: last</option>
              <option value="intelligent">View: AI Enhanced</option>
            </select>
            <Button variant="outline" onClick={()=> localStorage.setItem('exit:view:last', JSON.stringify(filters))}>
              Save View
            </Button>
            <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-card border border-border rounded">
              <Icon name="Brain" size={14} className="text-primary" />
              <span className="text-sm text-foreground">
                {riskLevel === 'high' ? 'High Risk' : riskLevel === 'medium' ? 'Medium Risk' : 'All Good'}
                {intelligenceEnabled && checklistInsights && (
                  <span className="ml-1 text-xs">• AI Enhanced</span>
                )}
              </span>
            </div>
            <Button variant="ghost" onClick={()=> setFilters({ exit_type: '', current_stage: '', readiness_threshold: 0 })}>
              <Filter className="w-4 h-4 mr-2" /> Clear Filters
            </Button>
            <Button variant="outline" onClick={exportAssessmentsCSV}>
              <Download className="w-4 h-4 mr-2" /> Export CSV
            </Button>
            <Button variant="outline" onClick={handleCreateCIM}>
              <FileText className="w-4 h-4 mr-2" /> New CIM
            </Button>
            <Button onClick={handleCreateAssessment}>
              <Plus className="w-4 h-4 mr-2" /> New Assessment
            </Button>
            {intelligenceEnabled && (
              <Button
                variant="outline"
                onClick={() => {
                  // mark prior calls aborted and trigger a fresh fetch
                  insightsAbortRef.current.aborted = true;
                  // slight delay to ensure prior promise chains observe aborted flag
                  setTimeout(() => {
                    loadIntelligentInsights();
                  }, 0);
                }}
              >
                <RefreshCw className="w-4 h-4 mr-2" /> Refresh Intelligence
              </Button>
            )}
          </div>
        }
        tabs={tabs.map(t => ({ id: t.id, label: t.label, icon: t.icon }))}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Breadcrumb under toolbar */}
      <div className="px-4 md:px-6">
        <Breadcrumb className="mt-1" />
      </div>

      {/* Entity context header (Phase 1) */}
      <div className="px-4 md:px-6 mt-3">
        <div className="surface rhythm-card">
          <div className="flex flex-wrap items-center justify-between border-b pb-3">
            <div className="text-sm text-muted-foreground">
              Tenant: <span className="font-medium">{tenantId || '—'}</span> • Context: <span className="font-medium capitalize">{entityType}</span> • Entity: <span className="font-medium">{entityId || '—'}</span> • Stage: <span className="font-medium capitalize">{stage}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Unified Insight Panel with Exit Readiness Intelligence */}
      <div className="px-4 md:px-6 mt-3">
        <InsightPanel 
          adapters={{
            financial: async (ctx) => ({
              category: 'financial',
              score: assessments.length > 0 
                ? Math.round(assessments.reduce((sum, a) => sum + (a.financial_readiness?.score || 70), 0) / assessments.length)
                : 70,
              confidence: 0.85,
              rationale: `Financial readiness based on ${assessments.length} exit assessments`,
              deltas: assessments.filter(a => a.financial_gaps?.length > 0).map(a => ({
                factorId: 'financial_gaps',
                change: -a.financial_gaps.length,
                note: `${a.company_name}: ${a.financial_gaps.length} gaps identified`
              })).slice(0, 3),
              nextActions: assessments.flatMap(a => 
                (a.financial_readiness?.recommendations || []).map(rec => ({
                  id: `fin_${a.id}_${Math.random()}`,
                  label: rec,
                  owner: 'Financial Team',
                  due: a.target_exit_date
                }))
              ).slice(0, 3)
            }),
            operational: async (ctx) => ({
              category: 'operational',
              score: assessments.length > 0
                ? Math.round(assessments.reduce((sum, a) => sum + (a.operational_readiness?.score || 65), 0) / assessments.length)
                : 65,
              confidence: 0.78,
              rationale: `Operational readiness across portfolio companies`,
              deltas: assessments.filter(a => a.operational_gaps?.length > 0).map(a => ({
                factorId: 'operational_gaps',
                change: -a.operational_gaps.length,
                note: `${a.company_name}: operational improvements needed`
              })).slice(0, 3)
            }),
            legal: async (ctx) => ({
              category: 'legal',
              score: assessments.length > 0
                ? Math.round(assessments.reduce((sum, a) => sum + (a.legal_readiness?.score || 75), 0) / assessments.length)
                : 75,
              confidence: 0.82,
              rationale: `Legal and compliance readiness assessment`,
              nextActions: assessments.flatMap(a => 
                (a.legal_readiness?.action_items || []).map(item => ({
                  id: `legal_${a.id}_${Math.random()}`,
                  label: item,
                  owner: 'Legal Team'
                }))
              ).slice(0, 2)
            }),
            market: async (ctx) => ({
              category: 'market',
              score: assessments.length > 0
                ? Math.round(assessments.reduce((sum, a) => sum + (a.commercial_readiness?.score || 68), 0) / assessments.length)
                : 68,
              confidence: 0.75,
              rationale: `Market positioning and commercial readiness`,
              deltas: analytics?.market_trends ? analytics.market_trends.map(trend => ({
                factorId: trend.factor,
                change: trend.impact,
                note: trend.description
              })) : []
            }),
            validators: async (ctx) => {
              const validators = [];
              
              // Risk-based validators from assessments
              assessments.forEach(assessment => {
                if (assessment.overall_score < 60) {
                  validators.push({
                    category: 'operational',
                    status: 'fail',
                    notes: `${assessment.company_name} below readiness threshold (${assessment.overall_score}%)`,
                    affectedFactors: ['readiness_score']
                  });
                }
                
                if (assessment.critical_gaps?.length > 3) {
                  validators.push({
                    category: 'financial',
                    status: 'warn',
                    notes: `${assessment.company_name} has ${assessment.critical_gaps.length} critical gaps`,
                    affectedFactors: ['critical_gaps']
                  });
                }
                
                // Target exit date validation
                if (assessment.target_exit_date) {
                  const daysToExit = Math.ceil((new Date(assessment.target_exit_date) - new Date()) / (1000 * 60 * 60 * 24));
                  if (daysToExit < 90 && assessment.overall_score < 80) {
                    validators.push({
                      category: 'market',
                      status: 'fail',
                      notes: `${assessment.company_name} exit timeline too aggressive for current readiness`,
                      affectedFactors: ['timeline_risk']
                    });
                  }
                }
              });
              
              // Intelligence-driven validators
              if (checklistInsights) {
                checklistInsights.instances.forEach(instance => {
                  if (instance.scores.riskScore > 60) {
                    const template = checklistInsights.templates.find(t => t.id === instance.templateId);
                    validators.push({
                      category: template?.category || 'operational',
                      status: 'warn',
                      notes: `Checklist intelligence: High risk in ${template?.category} (${instance.scores.riskScore}%)`,
                      affectedFactors: ['checklist_risk'],
                      source: 'checklist_intelligence'
                    });
                  }
                });
              }
              
              return validators;
            }
          }}
          userProfile={userProfile}
          dealContext={{
            type: 'exit_readiness',
            portfolio_size: assessments.length,
            avg_readiness: assessments.length > 0 
              ? Math.round(assessments.reduce((sum, a) => sum + a.overall_score, 0) / assessments.length)
              : 0,
            exit_timeline: analytics?.time_to_exit_analysis?.average_days || null
          }}
          marketContext={{
            exit_market_conditions: analytics?.market_analysis || null,
            industry_benchmarks: analytics?.benchmarks || null
          }}
          enableIntelligence={intelligenceEnabled}
          onComputed={(decision) => {
            // Enhanced decision handling for exit readiness
            console.log('Exit readiness decision computed:', {
              signal: decision.signal,
              composite: decision.composite,
              portfolio_health: decision.checklistInsights?.avgScore,
              recommendation: decision.signal === 'Go' ? 'Proceed with exit preparations' :
                            decision.signal === 'Hold' ? 'Address readiness gaps before exit' :
                            'Significant preparation required before exit consideration'
            });
          }}
        />
      </div>

      {/* Quick score band filters */}
      <div className="px-4 md:px-6 mt-4">
        <div className="surface">
          <div className="rhythm-card flex flex-wrap gap-2">
            {quickScoreBands.map(b => (
              <button key={b.key}
                onClick={()=> setFilters(f=> ({ ...f, readiness_threshold: b.min }))}
                className={`badge ${filters.readiness_threshold >= (b.min||0) && (!b.max || filters.readiness_threshold <= b.max) ? 'badge-primary' : ''}`}
              >
                Score {b.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Quiet summary band */}
      {analytics && (
        <div className="px-4 md:px-6 mt-4">
          <div className="surface">
            <div className="rhythm-card">
              <div className="grid grid-cols-12 gap-6">
                <div className="col-span-12 md:col-span-3">
                  <div className="text-sm text-muted-foreground">Total Assessments</div>
                  <div className="text-2xl font-semibold">{analytics.total_assessments}</div>
                </div>
                <div className="col-span-12 md:col-span-3">
                  <div className="text-sm text-muted-foreground">Avg Readiness Score</div>
                  <div className="text-2xl font-semibold">{analytics.average_readiness_score}%</div>
                </div>
                <div className="col-span-12 md:col-span-3">
                  <div className="text-sm text-muted-foreground">CIMs Generated</div>
                  <div className="text-2xl font-semibold">{analytics.completion_metrics?.cims_generated ?? 0}</div>
                </div>
                <div className="col-span-12 md:col-span-3">
                  <div className="text-sm text-muted-foreground">Avg Time to Exit</div>
                  <div className="text-2xl font-semibold">
                    {Math.round((analytics.time_to_exit_analysis?.average_days ?? 0) / 30)}M
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Content area wrapped in surfaces */}
      <div className="px-4 md:px-6 mt-6">
        <div className="surface-elevated">
          <div className="rhythm-card">
            {/* Key Metrics (detailed cards) */}
            {analytics && (
              <div className="grid grid-cols-12 gap-6 mb-6">
                <div className="col-span-12 md:col-span-6 lg:col-span-3 bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground dark:text-gray-400">Total Assessments</p>
                      <p className="text-2xl font-bold text-foreground dark:text-white mt-1">
                        {analytics.total_assessments}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/20 rounded-lg flex items-center justify-center">
                      <BarChart3 className="w-6 h-6 text-primary dark:text-indigo-400" />
                    </div>
                  </div>
                </div>

                <div className="col-span-12 md:col-span-6 lg:col-span-3 bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground dark:text-gray-400">Avg Readiness Score</p>
                      <p className="text-2xl font-bold text-foreground dark:text-white mt-1">
                        {analytics.average_readiness_score ?? 0}%
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-success/10 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                      <Target className="w-6 h-6 text-success dark:text-green-400" />
                    </div>
                  </div>
                </div>

                <div className="col-span-12 md:col-span-6 lg:col-span-3 bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground dark:text-gray-400">CIMs Generated</p>
                      <p className="text-2xl font-bold text-foreground dark:text-white mt-1">
                        {analytics.completion_metrics.cims_generated}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                      <FileText className="w-6 h-6 text-primary dark:text-purple-400" />
                    </div>
                  </div>
                </div>

                <div className="col-span-12 md:col-span-6 lg:col-span-3 bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground dark:text-gray-400">Avg Time to Exit</p>
                      <p className="text-2xl font-bold text-foreground dark:text-white mt-1">
                        {Math.round((analytics.time_to_exit_analysis?.average_days ?? 0) / 30)}M
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                      <Clock className="w-6 h-6 text-warning dark:text-orange-400" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Institutional-Grade Tab Content */}
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-12">
                {/* Strategic Exit Planning Engine */}
                {activeTab === 'strategic-planning' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <StrategicExitPlanner 
                        exitStrategies={exitStrategies}
                        marketAnalysis={marketAnalysis}
                        onStrategyUpdate={setExitStrategies}
                        tenantId={tenantId}
                        entityId={entityId}
                        intelligenceEnabled={intelligenceEnabled}
                      />
                      <ValueMaximizationEngine 
                        valuationScenarios={valuationScenarios}
                        performanceMetrics={performanceMetrics}
                        onScenarioUpdate={setValuationScenarios}
                        intelligenceEnabled={intelligenceEnabled}
                      />
                    </div>
                    <MarketTimingAnalyzer 
                      marketAnalysis={marketAnalysis}
                      processTimeline={processTimeline}
                      onTimingUpdate={setProcessTimeline}
                      intelligenceEnabled={intelligenceEnabled}
                    />
                  </div>
                )}

                {/* Advanced Valuation & Marketing Platform */}
                {activeTab === 'valuation-marketing' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                      <MultiMethodValuation 
                        valuationScenarios={valuationScenarios}
                        marketAnalysis={marketAnalysis}
                        onValuationUpdate={setValuationScenarios}
                        intelligenceEnabled={intelligenceEnabled}
                      />
                      <MarketingMaterialGenerator 
                        marketingMaterials={marketingMaterials}
                        valuationScenarios={valuationScenarios}
                        onMaterialUpdate={setMarketingMaterials}
                        intelligenceEnabled={intelligenceEnabled}
                      />
                    </div>
                    <DueDiligencePreparation 
                      processTimeline={processTimeline}
                      complianceStatus={complianceStatus}
                      onPreparationUpdate={setProcessTimeline}
                      intelligenceEnabled={intelligenceEnabled}
                    />
                  </div>
                )}

                {/* Exit Execution & Management */}
                {activeTab === 'execution-management' && (
                  <div className="space-y-6">
                    <ProcessManagementCenter 
                      processTimeline={processTimeline}
                      stakeholderComms={stakeholderComms}
                      complianceStatus={complianceStatus}
                      onProcessUpdate={setProcessTimeline}
                      onCommunicationUpdate={setStakeholderComms}
                      intelligenceEnabled={intelligenceEnabled}
                    />
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <AuctionProcessManager 
                        buyerProfiles={buyerProfiles}
                        dealStructures={dealStructures}
                        onAuctionUpdate={setDealStructures}
                        intelligenceEnabled={intelligenceEnabled}
                      />
                      <NegotiationSupport 
                        dealStructures={dealStructures}
                        valuationScenarios={valuationScenarios}
                        onNegotiationUpdate={setDealStructures}
                        intelligenceEnabled={intelligenceEnabled}
                      />
                    </div>
                  </div>
                )}

                {/* Buyer Intelligence Hub */}
                {activeTab === 'buyer-intelligence' && (
                  <BuyerIntelligenceHub 
                    buyerProfiles={buyerProfiles}
                    marketAnalysis={marketAnalysis}
                    dealStructures={dealStructures}
                    onBuyerUpdate={setBuyerProfiles}
                    intelligenceEnabled={intelligenceEnabled}
                  />
                )}

                {/* Market Timing Analytics */}
                {activeTab === 'market-timing' && (
                  <MarketTimingAnalyzer 
                    marketAnalysis={marketAnalysis}
                    processTimeline={processTimeline}
                    performanceMetrics={performanceMetrics}
                    onTimingUpdate={setProcessTimeline}
                    onMarketUpdate={setMarketAnalysis}
                    intelligenceEnabled={intelligenceEnabled}
                    fullScreen={true}
                  />
                )}

                {/* Performance Analytics */}
                {activeTab === 'performance-analytics' && (
                  <div className="space-y-6">
                    <AnalyticsView analytics={analytics} assessments={assessments} />
                    {/* Enhanced performance metrics display */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-foreground dark:text-white mb-4 flex items-center gap-2">
                          <TrendingUp className="w-5 h-5 text-success" />
                          Exit Performance
                        </h3>
                        <div className="space-y-3">
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground dark:text-gray-400">Expected Multiple</span>
                            <span className="font-medium text-foreground dark:text-white">3.2x</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground dark:text-gray-400">IRR Projection</span>
                            <span className="font-medium text-foreground dark:text-white">22.5%</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground dark:text-gray-400">Time to Exit</span>
                            <span className="font-medium text-foreground dark:text-white">18 months</span>
                          </div>
                        </div>
                      </div>
                      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-foreground dark:text-white mb-4 flex items-center gap-2">
                          <Users className="w-5 h-5 text-primary" />
                          Buyer Interest
                        </h3>
                        <div className="space-y-3">
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground dark:text-gray-400">Strategic Buyers</span>
                            <span className="font-medium text-foreground dark:text-white">12</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground dark:text-gray-400">Financial Buyers</span>
                            <span className="font-medium text-foreground dark:text-white">8</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground dark:text-gray-400">Active Interest</span>
                            <span className="font-medium text-success dark:text-green-400">High</span>
                          </div>
                        </div>
                      </div>
                      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-foreground dark:text-white mb-4 flex items-center gap-2">
                          <Shield className="w-5 h-5 text-warning" />
                          Risk Assessment
                        </h3>
                        <div className="space-y-3">
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground dark:text-gray-400">Market Risk</span>
                            <span className="font-medium text-warning dark:text-yellow-400">Medium</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground dark:text-gray-400">Execution Risk</span>
                            <span className="font-medium text-success dark:text-green-400">Low</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground dark:text-gray-400">Timing Risk</span>
                            <span className="font-medium text-success dark:text-green-400">Low</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Legacy Assessment Tools */}
                {activeTab === 'legacy-assessments' && (
                  <div className="space-y-6">
                    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
                      <div className="flex items-center gap-3 mb-4">
                        <FileText className="w-5 h-5 text-muted-foreground" />
                        <h3 className="text-lg font-semibold text-foreground dark:text-white">Legacy Assessment Tools</h3>
                        <div className="bg-warning/10 dark:bg-yellow-900/20 px-2 py-1 rounded text-xs font-medium text-yellow-800 dark:text-yellow-200">
                          Legacy
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground dark:text-gray-400 mb-6">
                        Traditional exit readiness assessment tools. Consider upgrading to institutional-grade components for enhanced capabilities.
                      </p>
                    </div>
                    <AssessmentsView 
                      assessments={assessments} 
                      onFilterChange={handleFilterChange} 
                      filters={filters}
                      onViewAssessment={handleViewAssessment}
                      onRunAssessment={handleRunAssessment}
                      onGenerateReport={handleGenerateReport}
                      intelligenceEnabled={intelligenceEnabled}
                      checklistInsights={checklistInsights}
                      userProfile={userProfile}
                    />
                    <CIMView cimTemplates={cimTemplates} onCreateCIM={handleCreateCIM} />
                    <TimelineViewWrapper
                      tenantId={tenantId}
                      entityType={entityType}
                      entityId={entityId}
                      stage={stage}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Modals with Intelligence Integration */}
      {showCreateModal && (
        <AssessmentCreationModal 
          isOpen={showCreateModal} 
          onClose={() => setShowCreateModal(false)} 
          onSuccess={intelligenceEnabled ? handleCreateAssessmentWithIntelligence : loadExitData}
          intelligenceEnabled={intelligenceEnabled}
          checklistInsights={checklistInsights}
          userProfile={userProfile}
        />
      )}
      {showCIMModal && (
        <CIMCreationModal 
          isOpen={showCIMModal} 
          onClose={() => setShowCIMModal(false)} 
          assessments={assessments} 
          onSuccess={loadExitData}
          intelligenceEnabled={intelligenceEnabled}
          checklistInsights={checklistInsights}
        />
      )}
      {selectedAssessment && (
        <AssessmentDetailModal 
          assessment={selectedAssessment} 
          isOpen={!!selectedAssessment} 
          onClose={() => setSelectedAssessment(null)} 
          onRunAssessment={handleRunAssessment} 
          onGenerateReport={handleGenerateReport}
          intelligenceEnabled={intelligenceEnabled}
          checklistInsights={checklistInsights}
          userProfile={userProfile}
        />
      )}
    </div>
  );
}

function AssessmentsView({ 
  assessments, 
  onFilterChange, 
  filters, 
  onViewAssessment, 
  onRunAssessment, 
  onGenerateReport,
  intelligenceEnabled = false,
  checklistInsights = null,
  userProfile = null
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('readiness_score');
  const [viewMode, setViewMode] = useState('grid');
  const [showIntelligentFilters, setShowIntelligentFilters] = useState(false);

  // Enhanced filtering with intelligence
  const filteredAssessments = assessments.filter(assessment => {
    const matchesSearch = assessment.company_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesThreshold = !filters.readiness_threshold || assessment.overall_score >= filters.readiness_threshold;
    const matchesExitType = !filters.exit_type || assessment.exit_type === filters.exit_type;
    const matchesStage = !filters.current_stage || assessment.current_stage === filters.current_stage;
    
    // Intelligence-based filtering
    if (intelligenceEnabled && checklistInsights && showIntelligentFilters) {
      const hasChecklistData = checklistInsights.instances.some(inst => 
        inst.metadata?.assessment_id === assessment.id
      );
      if (!hasChecklistData && filters.require_checklist_data) return false;
    }
    
    return matchesSearch && matchesThreshold && matchesExitType && matchesStage;
  });

  // Enhanced sorting with intelligence
  const sortedAssessments = [...filteredAssessments].sort((a, b) => {
    switch (sortBy) {
      case 'readiness_score': return b.overall_score - a.overall_score;
      case 'company_name': return a.company_name.localeCompare(b.company_name);
      case 'created_at': return new Date(b.created_at) - new Date(a.created_at);
      case 'target_exit_date':
        if (!a.target_exit_date) return 1; if (!b.target_exit_date) return -1;
        return new Date(a.target_exit_date) - new Date(b.target_exit_date);
      case 'intelligence_score':
        if (!intelligenceEnabled) return 0;
        const aIntelligence = getIntelligenceScore(a, checklistInsights);
        const bIntelligence = getIntelligenceScore(b, checklistInsights);
        return bIntelligence - aIntelligence;
      default: return 0;
    }
  });

  // Helper function to calculate intelligence score
  const getIntelligenceScore = (assessment, insights) => {
    if (!insights || !insights.instances.length) return 0;
    
    const relatedInstances = insights.instances.filter(inst => 
      inst.metadata?.assessment_id === assessment.id ||
      inst.metadata?.company_name === assessment.company_name
    );
    
    if (relatedInstances.length === 0) return 0;
    
    return Math.round(
      relatedInstances.reduce((sum, inst) => sum + inst.scores.overallScore, 0) / relatedInstances.length
    );
  };

  return (
    <div className="space-y-6">
      {/* Enhanced Filters with Intelligence Features */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <h3 className="text-lg font-medium text-foreground dark:text-white">Filters & Search</h3>
            {intelligenceEnabled && (
              <button
                onClick={() => setShowIntelligentFilters(!showIntelligentFilters)}
                className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors ${
                  showIntelligentFilters 
                    ? 'bg-primary/10 text-primary' 
                    : 'bg-muted text-muted-foreground hover:bg-gray-200'
                }`}
              >
                <Icon name="Brain" size={12} />
                AI Filters {showIntelligentFilters ? 'ON' : 'OFF'}
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setViewMode('grid')} className={cn('p-2 rounded-lg transition-colors', viewMode === 'grid' ? 'bg-indigo-100 text-primary dark:bg-indigo-900/20 dark:text-indigo-400' : 'text-gray-400 hover:text-muted-foreground dark:hover:text-gray-300')}>
              <BarChart3 className="w-4 h-4" />
            </button>
            <button onClick={() => setViewMode('list')} className={cn('p-2 rounded-lg transition-colors', viewMode === 'list' ? 'bg-indigo-100 text-primary dark:bg-indigo-900/20 dark:text-indigo-400' : 'text-gray-400 hover:text-muted-foreground dark:hover:text-gray-300')}>
              <Activity className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        {/* Intelligence Summary */}
        {intelligenceEnabled && checklistInsights && (
          <div className="mb-4 p-3 bg-primary/5 rounded border border-primary/20">
            <div className="text-xs uppercase text-primary tracking-wide mb-1">Intelligence Overview</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="font-medium">Checklist Coverage:</span> 
                <span className="ml-1">{checklistInsights.instances.length} active assessments</span>
              </div>
              <div>
                <span className="font-medium">Avg Intelligence Score:</span> 
                <span className="ml-1">{checklistInsights.avgScore}%</span>
              </div>
              <div>
                <span className="font-medium">Completion Rate:</span> 
                <span className="ml-1">{checklistInsights.completionRate}%</span>
              </div>
            </div>
          </div>
        )}
        
        <div className={`grid grid-cols-1 md:grid-cols-${intelligenceEnabled && showIntelligentFilters ? '6' : '5'} gap-4`}>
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
                placeholder={intelligenceEnabled ? "Search companies, AI insights..." : "Search companies..."}
                className="w-full pl-10 pr-4 py-2 border border-border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-2">
              Exit Type
            </label>
            <select
              value={filters.exit_type}
              onChange={(e) => onFilterChange('exit_type', e.target.value)}
              className="w-full px-3 py-2 border border-border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">All Types</option>
              {Object.values(EXIT_TYPES).map(type => (
                <option key={type} value={type}>{type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-2">
              Stage
            </label>
            <select
              value={filters.current_stage}
              onChange={(e) => onFilterChange('current_stage', e.target.value)}
              className="w-full px-3 py-2 border border-border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">All Stages</option>
              {Object.values(EXIT_STAGES).map(stage => (
                <option key={stage} value={stage}>{stage.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-2">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 border border-border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="readiness_score">Readiness Score</option>
              <option value="company_name">Company Name</option>
              <option value="created_at">Date Created</option>
              <option value="target_exit_date">Target Exit Date</option>
              {intelligenceEnabled && <option value="intelligence_score">AI Intelligence Score</option>}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-2">
              Min Readiness Score
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={filters.readiness_threshold}
              onChange={(e) => onFilterChange('readiness_threshold', parseInt(e.target.value))}
              className="w-full"
            />
            <div className="text-sm text-muted-foreground mt-1">{filters.readiness_threshold}%</div>
          </div>

          {/* Intelligent Filters */}
          {intelligenceEnabled && showIntelligentFilters && (
            <div>
              <label className="block text-sm font-medium text-primary dark:text-blue-300 mb-2">
                AI Insights Filter
              </label>
              <select
                value={filters.intelligence_filter || ''}
                onChange={(e) => onFilterChange('intelligence_filter', e.target.value)}
                className="w-full px-3 py-2 border border-blue-300 dark:border-blue-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white bg-primary/5"
              >
                <option value="">All Intelligence</option>
                <option value="high_potential">High Exit Potential</option>
                <option value="needs_attention">Needs Attention</option>
                <option value="checklist_complete">Checklist Complete</option>
                <option value="risk_identified">Risk Identified</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {sortedAssessments.map((assessment) => (
            <AssessmentCard 
              key={assessment.id} 
              assessment={assessment}
              intelligenceEnabled={intelligenceEnabled}
              checklistInsights={checklistInsights}
              getIntelligenceScore={getIntelligenceScore}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-border dark:border-gray-700 overflow-hidden">
          <AssessmentTable 
            assessments={sortedAssessments}
            onView={onViewAssessment}
            onRun={onRunAssessment}
            onGenerateReport={onGenerateReport}
            intelligenceEnabled={intelligenceEnabled}
            checklistInsights={checklistInsights}
          />
        </div>
      )}

      {sortedAssessments.length === 0 && (
        <div className="text-center py-12">
          <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-foreground dark:text-white">No assessments found</h3>
          <p className="mt-1 text-sm text-muted-foreground dark:text-gray-400">Try adjusting your filters or create a new assessment.</p>
        </div>
      )}
    </div>
  );
}

function AssessmentCard({ 
  assessment, 
  intelligenceEnabled = false, 
  checklistInsights = null, 
  getIntelligenceScore = () => 0 
}) {
  const readinessStatus = getReadinessStatus(assessment.overall_score);
  const daysToExit = typeof assessment.getDaysToExit === 'function' ? assessment.getDaysToExit() : null;
  
  // Calculate intelligence metrics
  const intelligenceScore = intelligenceEnabled ? getIntelligenceScore(assessment, checklistInsights) : 0;
  const hasIntelligenceData = intelligenceEnabled && intelligenceScore > 0;
  
  // Enhanced readiness calculation with intelligence boost
  const enhancedScore = hasIntelligenceData 
    ? Math.min(100, Math.round(assessment.overall_score + (intelligenceScore * 0.1)))
    : assessment.overall_score;
  
  const enhancedStatus = hasIntelligenceData ? getReadinessStatus(enhancedScore) : readinessStatus;
  
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold text-foreground dark:text-white">{assessment.company_name}</h3>
            {hasIntelligenceData && (
              <span className="px-1.5 py-0.5 text-xs bg-primary/10 text-blue-800 rounded font-medium">
                AI Enhanced
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-sm text-muted-foreground dark:text-gray-400">{getExitTypeLabel(assessment.exit_type)}</span>
            <span className="text-gray-300 dark:text-muted-foreground">•</span>
            <span className="text-sm text-muted-foreground dark:text-gray-400">{getStageLabel(assessment.current_stage)}</span>
          </div>
        </div>
        <div className={cn(
          'px-3 py-1 rounded-full text-xs font-medium',
          enhancedStatus.color === 'green' && 'bg-success/10 text-green-800 dark:bg-green-900/20 dark:text-green-400',
          enhancedStatus.color === 'blue' && 'bg-primary/10 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400',
          enhancedStatus.color === 'yellow' && 'bg-warning/10 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400',
          enhancedStatus.color === 'red' && 'bg-destructive/10 text-red-800 dark:bg-red-900/20 dark:text-red-400'
        )}>
          {enhancedStatus.label}
        </div>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-foreground dark:text-gray-300">
            Overall Readiness
            {hasIntelligenceData && (
              <span className="ml-1 text-xs text-primary">(+AI Boost)</span>
            )}
          </span>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-foreground dark:text-white">{enhancedScore}%</span>
            {hasIntelligenceData && assessment.overall_score !== enhancedScore && (
              <span className="text-xs text-muted-foreground">({assessment.overall_score}% base)</span>
            )}
          </div>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div 
            className={cn(
              'h-2 rounded-full transition-all',
              enhancedStatus.color === 'green' && 'bg-green-600',
              enhancedStatus.color === 'blue' && 'bg-blue-600',
              enhancedStatus.color === 'yellow' && 'bg-yellow-600',
              enhancedStatus.color === 'red' && 'bg-red-600'
            )} 
            style={{ width: `${enhancedScore}%` }} 
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-xs text-muted-foreground dark:text-gray-400">Critical Gaps</p>
          <p className="text-sm font-medium text-foreground dark:text-white">{assessment.critical_gaps?.length || 0}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground dark:text-gray-400">
            {hasIntelligenceData ? 'AI Score' : 'Days to Exit'}
          </p>
          <p className="text-sm font-medium text-foreground dark:text-white">
            {hasIntelligenceData ? `${intelligenceScore}%` : (daysToExit ? `${daysToExit}d` : 'TBD')}
          </p>
        </div>
      </div>

      {/* Intelligence Insights */}
      {hasIntelligenceData && checklistInsights && (
        <div className="mb-4 p-2 bg-primary/5 rounded border border-primary/20">
          <div className="text-xs font-medium text-primary mb-1">AI Insights</div>
          <div className="text-xs text-primary">
            Checklist coverage: {checklistInsights.instances.filter(inst => 
              inst.metadata?.assessment_id === assessment.id
            ).length} areas assessed
          </div>
        </div>
      )}

      <div className="flex items-center justify-between pt-4 border-t border-border dark:border-gray-700">
        <button className="inline-flex items-center text-sm text-primary dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300">
          <Eye className="w-4 h-4 mr-1" />
          View Details
        </button>
        <div className="flex items-center gap-2">
          <button className="inline-flex items-center text-sm text-muted-foreground dark:text-gray-400 hover:text-foreground dark:hover:text-gray-300">
            <Edit className="w-4 h-4 mr-1" />
            Edit
          </button>
          <button className="inline-flex items-center text-sm text-muted-foreground dark:text-gray-400 hover:text-foreground dark:hover:text-gray-300">
            <Download className="w-4 h-4 mr-1" />
            Export
          </button>
        </div>
      </div>
    </div>
  );
}

function CIMView({ cimTemplates, onCreateCIM }) {
  return (
    <div className="text-center py-12">
      <FileText className="mx-auto h-12 w-12 text-gray-400" />
      <h3 className="mt-2 text-lg font-medium text-foreground dark:text-white">CIM Generator</h3>
      <p className="mt-1 text-sm text-muted-foreground dark:text-gray-400">
        Automated Confidential Information Memorandum generation coming soon.
      </p>
      <div className="mt-4">
        <Button onClick={onCreateCIM}>
          <Plus className="w-4 h-4 mr-2" />
          Create CIM
        </Button>
      </div>
    </div>
  );
}

function AnalyticsView({ analytics, assessments = [] }) {
  if (!analytics) { 
    return (
      <div className="text-center py-12">
        <TrendingUp className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-lg font-medium text-foreground dark:text-white">Loading Analytics</h3>
      </div>
    ); 
  }

  // Calculate enhanced metrics for fintech dashboard
  const totalAssessments = assessments.length;
  const avgReadiness = assessments.length > 0 
    ? Math.round(assessments.reduce((sum, a) => sum + (a.overall_score || 0), 0) / assessments.length)
    : 0;
  const atRiskCount = assessments.filter(a => a.overall_score < 60).length;
  const completedCount = assessments.filter(a => a.overall_score > 0).length;

  // Risk level calculation
  const riskLevel = atRiskCount > totalAssessments * 0.3 ? 'high' : 
                   atRiskCount > 0 ? 'medium' : 'low';

  // Sample readiness scores for breakdown
  const sampleScores = assessments.length > 0 ? {
    financial_readiness: Math.round(assessments.reduce((sum, a) => sum + (a.financial_readiness?.score || 70), 0) / assessments.length),
    operational_readiness: Math.round(assessments.reduce((sum, a) => sum + (a.operational_readiness?.score || 65), 0) / assessments.length),
    legal_readiness: Math.round(assessments.reduce((sum, a) => sum + (a.legal_readiness?.score || 75), 0) / assessments.length),
    commercial_readiness: Math.round(assessments.reduce((sum, a) => sum + (a.commercial_readiness?.score || 68), 0) / assessments.length),
    management_readiness: Math.round(assessments.reduce((sum, a) => sum + (a.management_readiness?.score || 72), 0) / assessments.length)
  } : {
    financial_readiness: 72,
    operational_readiness: 68,
    legal_readiness: 78,
    commercial_readiness: 71,
    management_readiness: 74
  };

  return (
    <div className="space-y-8">
      {/* Executive Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Portfolio Health"
          value={avgReadiness}
          previousValue={avgReadiness - 3} // Mock previous value
          format="percentage"
          icon={BarChart3}
          trend={avgReadiness >= 70 ? 'up' : avgReadiness >= 60 ? 'neutral' : 'down'}
        />
        
        <MetricCard
          title="Total Assessments"
          value={totalAssessments}
          previousValue={Math.max(0, totalAssessments - 2)}
          format="number"
          icon={FileText}
          trend="up"
        />
        
        <MetricCard
          title="At Risk"
          value={atRiskCount}
          previousValue={atRiskCount + 1}
          format="number"
          icon={AlertTriangle}
          trend={atRiskCount === 0 ? 'up' : 'down'}
        />
        
        <MetricCard
          title="Completion Rate"
          value={(completedCount / Math.max(1, totalAssessments)) * 100}
          previousValue={((completedCount - 1) / Math.max(1, totalAssessments - 1)) * 100}
          format="percentage"
          icon={Activity}
          trend="up"
        />
      </div>

      {/* Main Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Portfolio Overview */}
        <div className="lg:col-span-2 space-y-6">
          {/* Readiness Breakdown */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-foreground dark:text-white">
                Portfolio Readiness Breakdown
              </h3>
              <RiskIndicator level={riskLevel} score={avgReadiness} />
            </div>
            <ScoreBreakdown scores={sampleScores} />
          </div>

          {/* Exit Stage Distribution */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
            <h3 className="text-lg font-semibold text-foreground dark:text-white mb-6">
              Exit Stage Distribution
            </h3>
            <div className="space-y-4">
              {Object.entries(analytics.stage_distribution || {}).map(([stage, count]) => {
                const total = Object.values(analytics.stage_distribution || {}).reduce((s,c)=>s+c,0);
                const percentage = total > 0 ? Math.round((count/total)*100) : 0;
                
                return (
                  <div key={stage} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-foreground dark:text-white capitalize">
                        {stage.replace(/_/g, ' ')}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground dark:text-gray-400">
                          {count} ({percentage}%)
                        </span>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="h-2 rounded-full bg-gradient-to-r from-indigo-500 to-blue-600 transition-all duration-1000" 
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar Metrics */}
        <div className="space-y-6">
          {/* Overall Readiness Gauge */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
            <h3 className="text-lg font-semibold text-foreground dark:text-white mb-6 text-center">
              Portfolio Readiness
            </h3>
            <div className="flex justify-center">
              <ReadinessGauge score={avgReadiness} size="lg" />
            </div>
          </div>

          {/* Common Gaps Analysis */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
            <h3 className="text-lg font-semibold text-foreground dark:text-white mb-6">
              Most Common Gaps
            </h3>
            <div className="space-y-4">
              {(analytics.common_gaps || []).slice(0,5).map((gap, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-foreground dark:text-white capitalize">
                      {gap.gap}
                    </span>
                    <span className="text-sm font-medium text-destructive dark:text-red-400">
                      {gap.percentage}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                    <div 
                      className="h-1.5 rounded-full bg-gradient-to-r from-red-500 to-orange-500 transition-all duration-1000"
                      style={{ width: `${gap.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
            <h3 className="text-lg font-semibold text-foreground dark:text-white mb-4">
              Quick Actions
            </h3>
            <div className="space-y-3">
              <button className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
                <RefreshCw className="w-4 h-4" />
                Refresh Analytics
              </button>
              <button className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-muted dark:bg-gray-700 text-foreground dark:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                <Download className="w-4 h-4" />
                Export Report
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TimelineViewWrapper({ tenantId, entityType, entityId, stage }) {
  return (
    <div className="p-2">
      <ExitTimeline
        tenantId={tenantId}
        entityType={entityType}
        entityId={entityId}
        stage={stage}
        onChange={()=>{}}
      />
    </div>
  );
}

function getReadinessStatus(score) { if (score >= 80) return { label: 'Excellent', color: 'green' }; if (score >= 60) return { label: 'Good', color: 'blue' }; if (score >= 40) return { label: 'Fair', color: 'yellow' }; return { label: 'Needs Work', color: 'red' }; }
function getExitTypeLabel(type) { const map = { strategic_sale: 'Strategic Sale', financial_buyer: 'Financial Buyer', ipo: 'IPO', management_buyout: 'Management Buyout', dividend_recap: 'Dividend Recap' }; return map[type] || type; }
function getStageLabel(stage) { const map = { preparation: 'Preparation', due_diligence_ready: 'Due Diligence Ready', marketing: 'Marketing', negotiation: 'Negotiation', closing: 'Closing' }; return map[stage] || stage; }
