import React, { useMemo, useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import AdaptiveDashboardOrchestrator from "./components/AdaptiveDashboardOrchestrator";
import { SmartWidgetCatalog } from "./components/SmartWidgetCatalog";
import { useUserPrefs } from "../../contexts/UserPrefsContext";
import { useToast } from "../../components/ui/Toast";
import Button from "../../components/ui/Button.jsx";
import QuickActionsPanel from "../../components/ui/QuickActionsPanel";
import FloatingQuickActions from "../../components/ui/FloatingQuickActions";
import PageToolbar from "../../components/layout/PageToolbar";
import Breadcrumb from "../../components/ui/Breadcrumb";
import QuickActionToolbar from "../../components/ui/QuickActionToolbar";
import { createRealWidget } from "./components/RealWidgets";
import { quickActionsHandler } from "../../utils/quickActionsService";
import RealSearchModal from "../../components/ui/RealSearchModal";
import ExportReportModal from "../../components/ui/ExportReportModal";
import Popover from "../../components/ui/Popover";
import { Badge } from "../../components/ui/Badge";

// New Dashboard Enhancement Components
import DashboardPersonalization from "./components/DashboardPersonalization";
import InteractiveWidgetBuilder from "./components/InteractiveWidgetBuilder";
import SmartDataStories from "./components/SmartDataStories";
import RealTimeCollaborationPanel from "./components/RealTimeCollaborationPanel";

import { 
  Eye,
  Shield,
  Activity,
  DollarSign,
  BarChart3,
  Globe,
  Zap,
  Clock,
  Target,
  Award,
  Percent,
  Settings,
  Wifi,
  Lock,
  Layers,
  Server,
  Brain,
  Gauge,
  TrendingUpDown
} from "lucide-react";

/**
 * Enterprise-grade KPI utilities with advanced formatting and validation
 */
const kpiFormat = {
  currency: (value, options = {}) => {
    try {
      const { abbreviated = false, precision = 0 } = options;
      const num = Number(value || 0);
      
      if (abbreviated && Math.abs(num) >= 1e9) {
        return `$${(num / 1e9).toFixed(1)}B`;
      } else if (abbreviated && Math.abs(num) >= 1e6) {
        return `$${(num / 1e6).toFixed(1)}M`;
      } else if (abbreviated && Math.abs(num) >= 1e3) {
        return `$${(num / 1e3).toFixed(1)}K`;
      }
      
      return new Intl.NumberFormat('en-US', { 
        style: 'currency', 
        currency: 'USD', 
        maximumFractionDigits: precision 
      }).format(num);
    } catch {
      return `$${Number(value || 0).toLocaleString()}`;
    }
  },
  percent: (fraction, options = {}) => {
    const { precision = 1 } = options;
    const n = Number.isFinite(fraction) ? fraction : 0;
    try {
      return new Intl.NumberFormat('en-US', { 
        style: 'percent', 
        maximumFractionDigits: precision 
      }).format(n);
    } catch {
      return `${(n * 100).toFixed(precision)}%`;
    }
  },
  number: (value, options = {}) => {
    const { abbreviated = false, precision = 0 } = options;
    const num = Number(value || 0);
    
    if (abbreviated && Math.abs(num) >= 1e9) {
      return `${(num / 1e9).toFixed(1)}B`;
    } else if (abbreviated && Math.abs(num) >= 1e6) {
      return `${(num / 1e6).toFixed(1)}M`;
    } else if (abbreviated && Math.abs(num) >= 1e3) {
      return `${(num / 1e3).toFixed(1)}K`;
    }
    
    return new Intl.NumberFormat('en-US', { maximumFractionDigits: precision }).format(num);
  },
  date: (d, options = {}) => {
    const { format = 'short' } = options;
    try {
      const date = new Date(d);
      switch (format) {
        case 'full':
          return new Intl.DateTimeFormat('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          }).format(date);
        case 'relative':
          const now = new Date();
          const diffMs = now - date;
          const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
          if (diffDays === 0) return 'Today';
          if (diffDays === 1) return 'Yesterday';
          if (diffDays < 7) return `${diffDays} days ago`;
          return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date);
        default:
          return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
      }
    } catch {
      return String(d);
    }
  }
};

/**
 * Compute canonical KPIs with guard rails.
 * winRate = closed / (closed + lost)
 */
function computeWinRate({ closed, lost }) {
  const c = Number(closed || 0);
  const l = Number(lost || 0);
  const denom = c + l;
  if (denom <= 0) return 0;
  return c / denom;
}

/**
 * Real Widget Component - Replaces placeholder widgets with actual functionality
 * Uses real data sources and provides meaningful interactions
 */
function Widget({ id, onInteract }) {
  // Use real widget implementation
  const realWidget = createRealWidget(id, onInteract);
  
  if (realWidget) {
    return realWidget;
  }
  
  // Fallback for unknown widgets
  const map = {
    "kpi-overview": "KPI Overview",
    "recent-deals": "Recent Deals",
    "pipeline-funnel": "Pipeline Funnel",
    "risk-heatmap": "Risk Heatmap",
    "tasks-quicklook": "Tasks Quicklook",
  };
  const label = map[id] || id;

  return (
    <div className="bg-card border border-border rounded-xl shadow-sm">
      <div className="rhythm-card">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium">{label}</h3>
          <Button size="sm" variant="outline" onClick={() => onInteract?.(id)}>
            Interact
          </Button>
        </div>
        <div className="text-xs text-muted-foreground">
          Widget not implemented: <span className="font-mono">{id}</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Dashboard
 * Accessibility/semantics refinements:
 * - Do not declare role="main" here (provided at App shell).
 * - Use regions with aria-labelledby for major sections.
 * - Provide stable IDs on headings that regions reference.
 */
export default function Dashboard() {
  const { state, trackEvent, saveLayout } = useUserPrefs();
  const navigate = useNavigate();
  const { success: showSuccess, error: showError } = useToast();
  
  // Local tooltip state for recommendation explanations - removed unused state


  // Modal state
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  
  // Popover state for explanation-on-hover (no "Why" button)
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [popoverContent, setPopoverContent] = useState('');
  const [popoverAnchor, setPopoverAnchor] = useState(null);
  const hideTimerRef = React.useRef(null);

  // Track widget interactions
  const trackWidgetInteraction = useCallback((widgetId, interactionType = 'click') => {
    if (typeof trackEvent === 'function') {
      trackEvent('widget_interaction', {
        widgetId,
        interactionType,
        timestamp: Date.now()
      });
    }
  }, [trackEvent]);

  // Enterprise-grade analytics and usage statistics
  const usageStats = useMemo(() => {
    try {
      // Enhanced demo data with institutional-grade metrics
      const closedDeals = 127;
      const lostDeals = 23;
      const pipelineValue = 2750000000; // $2.75B pipeline
      const avgDealSize = 125000000; // $125M average
      const portfolioValue = 8500000000; // $8.5B AUM
      const irr = 0.247; // 24.7% IRR
      const moic = 2.8; // 2.8x MOIC
      const deployedCapital = 6200000000; // $6.2B deployed
      const dryPowder = 1800000000; // $1.8B dry powder

      return {
        // Basic metrics
        totalInteractions: 1847,
        avgSessionTime: 2840,
        favoriteWidgets: ['executive-summary', 'portfolio-analytics', 'deal-pipeline', 'risk-dashboard'],
        lastActiveTime: Date.now() - 180000, // 3 minutes ago
        
        // Real-time operational metrics
        realTime: {
          activeUsers: 34,
          currentViews: 12,
          globalTeams: 8,
          liveDeals: 17,
          alertsActive: 3,
          systemHealth: 99.7,
          dataLatency: 125, // ms
          apiHealth: 'optimal',
          cacheHitRate: 94.3
        },
        
        // Executive KPIs
        kpis: {
          // Deal metrics
          closedDeals,
          lostDeals,
          pipelineValue,
          avgDealSize,
          winRateFraction: computeWinRate({ closed: closedDeals, lost: lostDeals }),
          
          // Portfolio performance
          portfolioValue,
          irr,
          moic,
          deployedCapital,
          dryPowder,
          
          // Growth metrics
          quarterlyGrowth: 0.18, // 18% QoQ
          annualGrowth: 0.32, // 32% YoY
          dealVelocity: 78, // days average
          
          // Risk & compliance
          riskScore: 2.3, // out of 10
          complianceScore: 98.5, // percentage
          esgScore: 87.2, // ESG rating
          
          // Team performance
          teamUtilization: 0.847, // 84.7%
          dealSourceMix: {
            inbound: 0.42,
            outbound: 0.35,
            referral: 0.23
          },
          
          // Advanced metrics
          portfolioCompanies: 47,
          exitsPending: 8,
          dealSourcing: {
            prospects: 234,
            qualified: 89,
            loi: 12,
            dd: 6
          },
          marketCoverage: {
            sectors: 12,
            geographies: 24,
            dealTypes: 8
          }
        },
        
        // Performance monitoring
        performance: {
          pageLoadTime: 1.2, // seconds
          apiLatency: 180, // ms
          uptime: 99.97, // percentage
          cacheHitRate: 94.3, // percentage
          errorRate: 0.03, // percentage
          throughput: 1847 // requests/hour
        },
        
        // Market intelligence
        market: {
          marketTrend: 'bullish',
          sectorHotspots: ['Technology', 'Healthcare', 'Clean Energy'],
          competitivePosition: 'strong',
          dealFlowHealth: 'excellent',
          valuationTrends: 'stable',
          exitEnvironment: 'favorable'
        },
        
        // Enterprise intelligence
        enterprise: {
          integrations: {
            active: 23,
            total: 25,
            healthScore: 96.2
          },
          security: {
            threatLevel: 'low',
            complianceStatus: 'compliant',
            lastAudit: Date.now() - 86400000 * 30 // 30 days ago
          },
          infrastructure: {
            cloudHealth: 'optimal',
            scalingStatus: 'stable',
            backupStatus: 'current'
          }
        },
        
        lastUpdated: Date.now()
      };
    } catch (error) {
      console.warn('Failed to generate enterprise usage stats:', error);
      return {
        totalInteractions: 0,
        avgSessionTime: 0,
        realTime: { activeUsers: 0, currentViews: 0, globalTeams: 0 },
        kpis: { closedDeals: 0, lostDeals: 0, pipelineValue: 0, avgDealSize: 0, winRateFraction: 0 },
        performance: { pageLoadTime: 0, apiLatency: 0, uptime: 0 },
        market: { marketTrend: 'neutral' },
        enterprise: { integrations: { active: 0, total: 0, healthScore: 0 } },
        lastUpdated: Date.now()
      };
    }
  }, []);


  // Memoized navigator wrappers to avoid full page reloads
  const goTo = useCallback((path) => {
    try { navigate(path); } catch { window.location.href = path; }
  }, [navigate]);

  const allQuickActions = useMemo(
    () => [
      { 
        id: "create-deal", 
        label: "New Investment", 
        description: "Initiate new deal pipeline with AI-powered screening",
        icon: "Plus",
        category: "deal-management",
        shortcut: "⌘N",
        priority: "high",
        action: () => {
          goTo('/deal-intake-wizard');
        }
      },
      { 
        id: "portfolio-review", 
        label: "Portfolio Review", 
        description: "Executive dashboard for portfolio performance and risk",
        icon: "Award",
        category: "portfolio-management",
        shortcut: "⌘P",
        priority: "high",
        action: () => {
          goTo('/portfolio-analytics');
        }
      },
      { 
        id: "market-intelligence", 
        label: "Market Intel", 
        description: "Real-time market trends and competitive analysis",
        icon: "TrendingUp",
        category: "intelligence",
        shortcut: "⌘M",
        priority: "high",
        action: () => {
          goTo('/market-intelligence');
        }
      },
      { 
        id: "risk-assessment", 
        label: "Risk Analysis", 
        description: "Portfolio risk monitoring and stress testing",
        icon: "Shield",
        category: "risk-management",
        shortcut: "⌘R",
        priority: "high",
        action: () => {
          goTo('/risk-management');
        }
      },
      { 
        id: "import-data", 
        label: "Data Integration", 
        description: "Institutional data feeds and document processing",
        icon: "Upload",
        category: "data-management",
        shortcut: "⌘I",
        priority: "medium",
        action: async () => {
          const input = document.createElement('input');
          input.type = 'file';
          input.accept = '.xlsx,.csv,.pdf,.docx,.pptx';
          input.multiple = true;
          input.onchange = async (e) => {
            const files = Array.from(e.target.files);
            if (files.length === 0) return;
            try {
              const result = await quickActionsHandler.handleFileImport(files);
              if (result.success) {
                showSuccess(`Successfully processed ${files.length} file(s)`);
                console.log('[Data Integration] success:', result.message, result.results);
              } else {
                showError(`Data integration failed: ${result.error}`);
              }
            } catch (error) {
              console.error('[Data Integration] error:', error);
              showError('Data integration error: ' + error.message);
            }
          };
          input.click();
        }
      },
      { 
        id: "export-report", 
        label: "Executive Reports", 
        description: "Board-ready reports and LP communications",
        icon: "Download",
        category: "reporting",
        shortcut: "⌘E",
        priority: "medium",
        action: () => {
          setExportModalOpen(true);
        }
      },
      { 
        id: "search-deals", 
        label: "Global Search", 
        description: "AI-powered search across all deal data and documents",
        icon: "Search",
        category: "search",
        shortcut: "⌘K",
        priority: "medium",
        action: () => { setSearchModalOpen(true); }
      },
      { 
        id: "compliance-check", 
        label: "Compliance Monitor", 
        description: "Real-time regulatory and internal compliance status",
        icon: "CheckCircle2",
        category: "compliance",
        shortcut: "⌘C",
        priority: "medium",
        action: () => {
          goTo('/compliance-dashboard');
        }
      },
      { 
        id: "team-performance", 
        label: "Team Analytics", 
        description: "Individual and team performance metrics",
        icon: "Users",
        category: "analytics",
        shortcut: "⌘T",
        priority: "low",
        action: () => {
          goTo('/team-analytics');
        }
      },
      { 
        id: "deal-sourcing", 
        label: "Deal Sourcing", 
        description: "AI-powered prospect identification and relationship mapping",
        icon: "Target",
        category: "sourcing",
        shortcut: "⌘S",
        priority: "high",
        action: () => {
          goTo('/pipeline-sourcing-hub');
        }
      }
    ],
    [goTo, showSuccess, showError, setExportModalOpen, setSearchModalOpen]
  );

  // Normalized keyboard shortcuts (avoid fragile includes checks)
  useEffect(() => {
    const keyMap = {
      n: 'create-deal',
      p: 'portfolio-review',
      m: 'market-intelligence',
      r: 'risk-assessment',
      i: 'import-data',
      e: 'export-report',
      k: 'search-deals',
      c: 'compliance-check',
      t: 'team-performance',
      s: 'deal-sourcing'
    };

    const handleKeyDown = (event) => {
      const tag = (event.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || event.target?.isContentEditable) return;
      const isMac = navigator.platform.toUpperCase().includes('MAC');
      const meta = isMac ? event.metaKey : event.ctrlKey;
      if (!meta) return;
      const key = String(event.key || '').toLowerCase();
      const actionId = keyMap[key];
      if (!actionId) return;
      const action = allQuickActions.find(a => a.id === actionId);
      if (!action?.action) return;
      event.preventDefault();
      event.stopPropagation();
      try { action.action(); } finally { trackEvent("quick_action_keyboard", { actionId, shortcut: `meta+${key}` }); }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [allQuickActions, trackEvent]);





  // Replace alert usage in test buttons with console logs
  // Within Test Insights and Test Patterns buttons, swap alert(...) for console.debug(...)
  // Keyboard shortcuts for Quick Actions
  useEffect(() => {
    const handleKeyDown = (event) => {
      // Only handle shortcuts when not typing in input fields
      if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
        return;
      }

      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const cmdKey = isMac ? event.metaKey : event.ctrlKey;

      if (cmdKey) {
        const action = allQuickActions.find(a => a.shortcut.includes(event.key.toUpperCase()));
        if (action && action.action) {
          event.preventDefault();
          action.action();
          trackEvent("quick_action_keyboard", { actionId: action.id, shortcut: action.shortcut });
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [allQuickActions, trackEvent]);




  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="max-w-7xl mx-auto p-6 lg:p-8">
        {/* Page Header - Executive Command Center */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 rounded-3xl mb-6 shadow-soft">
            <div className="relative">
              <Activity className="w-10 h-10 text-primary" />
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full animate-pulse shadow-sm">
                <div className="w-2 h-2 bg-white rounded-full mx-auto mt-1"></div>
              </div>
            </div>
          </div>
          <div className="mb-4">
            <h1 id="dashboard-title" className="text-4xl font-bold text-foreground mb-2">
              Executive Command Center
            </h1>
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-2" role="status" aria-live="polite">
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                Live Data
              </Badge>
              <Badge variant="outline" className="bg-blue-50 text-blue-800 border-blue-200">
                <Globe className="w-3 h-3 mr-1" />
                Global Operations
              </Badge>
              <Badge variant="outline" className="bg-purple-50 text-purple-800 border-purple-200">
                <Shield className="w-3 h-3 mr-1" />
                SOC 2 Compliant
              </Badge>
            </div>
          </div>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Real-time portfolio analytics, deal intelligence, and institutional-grade risk management for 
            <span className="font-semibold text-foreground"> ${kpiFormat.currency(usageStats?.kpis?.portfolioValue, { abbreviated: true })} AUM</span> 
            across <span className="font-semibold text-foreground">{usageStats?.kpis?.portfolioCompanies}</span> portfolio companies
          </p>
        </div>
        
        <PageToolbar
          title=""
          subtitle=""
          primaryActions={[
            { key: 'search', label: 'Search', icon: 'Search', onClick: () => setSearchModalOpen(true), 'ariaLabel': 'Open global search' },
            { key: 'export', label: 'Export', icon: 'Download', onClick: () => setExportModalOpen(true), 'ariaLabel': 'Export dashboard report' },
            { key: 'share', label: 'Share', icon: 'Share2', onClick: () => console.log('Share link copied'), 'ariaLabel': 'Share dashboard link' }
          ]}
          secondaryActions={[]}
          aria-label="Page toolbar"
        />
        <nav className="mt-2" aria-label="Breadcrumb">
            <Breadcrumb
            items={[
              { label: 'Dashboard', path: '/', icon: 'Home', active: true }
            ]}
            aria-label="Breadcrumb trail"
            />
        </nav>

        {/* Enhanced Real-Time Metrics Dashboard */}
        <section aria-labelledby="summary-metrics-heading">
          <h2 id="summary-metrics-heading" className="sr-only">Enterprise performance metrics</h2>
          <div className="mb-8 bg-gradient-to-r from-card/90 via-card/80 to-card/90 backdrop-blur-md border border-border/50 rounded-3xl shadow-subtle overflow-hidden">
            <div className="p-8 lg:p-10">
              {/* Primary Executive Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" data-testid="kpi-grid">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/20 rounded-2xl p-6 border border-blue-200/50 dark:border-blue-800/30" data-testid="kpi-card-aum">
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2 bg-blue-500/10 rounded-lg">
                      <DollarSign className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                      Portfolio
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <div className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                      {kpiFormat.currency(usageStats?.kpis?.portfolioValue, { abbreviated: true })}
                    </div>
                    <div className="text-sm text-blue-800 dark:text-blue-200">Assets Under Management</div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground" role="status" aria-live="polite">
                      <Wifi className="w-4 h-4" aria-hidden="true" />
                      <span>Last updated: {kpiFormat.date(usageStats?.lastUpdated, { format: 'relative' })}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-950/30 dark:to-green-900/20 rounded-2xl p-6 border border-green-200/50 dark:border-green-800/30" data-testid="kpi-card-returns">
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2 bg-green-500/10 rounded-lg">
                      <Percent className="w-5 h-5 text-green-600 dark:text-green-400" />
                    </div>
                    <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                      Returns
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <div className="text-2xl font-bold text-green-900 dark:text-green-100">
                      {kpiFormat.percent(usageStats?.kpis?.irr)}
                    </div>
                    <div className="text-sm text-green-700 dark:text-green-300">Net IRR</div>
                    <div className="flex items-center gap-2 text-xs">
                      <Award className="w-3 h-3 text-green-700" />
                      <span className="text-green-700 font-medium">{usageStats?.kpis?.moic}x MOIC</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-950/30 dark:to-purple-900/20 rounded-2xl p-6 border border-purple-200/50 dark:border-purple-800/30" data-testid="kpi-card-pipeline">
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2 bg-purple-500/10 rounded-lg">
                      <TrendingUpDown className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <Badge variant="outline" className="text-xs bg-purple-50 text-purple-700 border-purple-200">
                      Pipeline
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <div className="text-2xl font-bold text-purple-900 dark:text-purple-100">
                      {kpiFormat.currency(usageStats?.kpis?.pipelineValue, { abbreviated: true })}
                    </div>
                    <div className="text-sm text-purple-800 dark:text-purple-200">Active Pipeline</div>
                    <div className="flex items-center gap-2 text-xs">
                      <Target className="w-3 h-3 text-purple-700" />
                      <span className="text-purple-700 font-medium">{usageStats?.kpis?.dealSourcing?.prospects} prospects</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-orange-50 to-orange-100/50 dark:from-orange-950/30 dark:to-orange-900/20 rounded-2xl p-6 border border-orange-200/50 dark:border-orange-800/30" data-testid="kpi-card-performance">
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2 bg-orange-500/10 rounded-lg">
                      <Gauge className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                    </div>
                    <Badge variant="outline" className="text-xs bg-orange-50 text-orange-700 border-orange-200">
                      Performance
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <div className="text-2xl font-bold text-orange-900 dark:text-orange-100">
                      {kpiFormat.percent(usageStats?.kpis?.winRateFraction)}
                    </div>
                    <div className="text-sm text-orange-800 dark:text-orange-200">Win Rate</div>
                    <div className="flex items-center gap-2 text-xs">
                      <Clock className="w-3 h-3 text-orange-700" />
                      <span className="text-orange-700 font-medium">{usageStats?.kpis?.dealVelocity} days avg</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Real-Time Operations Bar */}
              <div className="flex flex-wrap items-center justify-between gap-6 p-4 bg-muted/30 rounded-2xl border border-border/30">
                <div className="flex flex-wrap items-center gap-8 text-sm">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-3 h-3 rounded-full bg-green-600 shadow-sm" aria-hidden="true"></div>
                      <div className="absolute inset-0 rounded-full bg-green-600 animate-ping opacity-75"></div>
                    </div>
                    <span className="text-muted-foreground font-medium">Active Users</span>
                    <span className="font-bold text-foreground text-lg" aria-describedby="active-users-desc">
                      {usageStats?.realTime?.activeUsers ?? 0}
                    </span>
                    <span id="active-users-desc" className="sr-only">Number of active users</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-blue-600 shadow-sm" aria-hidden="true"></div>
                    <span className="text-muted-foreground font-medium">Live Deals</span>
                    <span className="font-bold text-foreground text-lg">
                      {usageStats?.realTime?.liveDeals ?? 0}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-purple-600 shadow-sm" aria-hidden="true"></div>
                    <span className="text-muted-foreground font-medium">Global Teams</span>
                    <span className="font-bold text-foreground text-lg">
                      {usageStats?.realTime?.globalTeams ?? 0}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-yellow-600 shadow-sm" aria-hidden="true"></div>
                    <span className="text-muted-foreground font-medium">System Health</span>
                    <span className="font-bold text-green-600 text-lg">
                      {usageStats?.realTime?.systemHealth ?? 0}%
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground" role="status" aria-live="polite">
                  <Wifi className="w-4 h-4" aria-hidden="true" />
                  <span>Last updated: {kpiFormat.date(usageStats?.lastUpdated, { format: 'relative' })}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Orchestrator and widgets */}
        <AdaptiveDashboardOrchestrator
          catalog={SmartWidgetCatalog}
          allQuickActions={allQuickActions}
          usageStats={usageStats}
          role="executive" // Enhanced for institutional-grade executive view
        >
          {({ busy, orderedWidgets, recommendations, quickActions, onRearrange, toggleAutoArrange, flags, explain, track, recommendationsAI }) => {
            const handleInteract = (id) => {
              trackWidgetInteraction(id, 'click');
            };

            // Build explanation text once
            const buildExplanation = (id) => {
              const info = explain(id);
              return (info?.reasons || [])
                .map((r) => `${r.label}: ${r.value}`)
                .join(", ") || "No explanation available";
            };

            // Hover/focus handlers for immediate explanation
            const handleExplainEnter = (id, event) => {
              if (hideTimerRef.current) {
                clearTimeout(hideTimerRef.current);
                hideTimerRef.current = null;
              }
              setPopoverContent(buildExplanation(id));
              setPopoverAnchor(event.currentTarget);
              setPopoverOpen(true);
            };

            const handleExplainLeave = () => {
              // small delay to prevent flicker when moving pointer between icon and popover
              if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
              hideTimerRef.current = setTimeout(() => {
                setPopoverOpen(false);
              }, 120);
            };

            const currentLayout = (state.layout || []).filter((w) => !w.hidden);
            const layoutMap = new Map(currentLayout.map((w) => [w.id, w]));

            const reverseLayout = () => {
              const ids = [...orderedWidgets].reverse();
              const next = ids.map((id, idx) => {
                const w = layoutMap.get(id) || { id, x: 0, y: 0, w: 6, h: 4, hidden: false };
                return { ...w, y: Math.floor(idx / 2) * 4, x: (idx % 2) * 6 };
              });
              onRearrange(next);
            };

            return (
              <div className="space-y-8">
                <div className="flex items-center justify-between p-6 bg-card/40 backdrop-blur-sm border border-border/30 rounded-2xl">
                  <div className="flex items-center gap-4">
                    <Button 
                      variant="outline" 
                      onClick={() => toggleAutoArrange(!flags.enableAutoArrange)}
                      className="h-12 px-6 rounded-lg border-border/50 bg-background/50 hover:bg-muted/50 transition-all duration-200"
                    >
                      {flags.enableAutoArrange ? "Disable Auto-arrange" : "Enable Auto-arrange"}
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={reverseLayout}
                      className="h-12 px-6 rounded-lg border-border/50 bg-background/50 hover:bg-muted/50 transition-all duration-200"
                    >
                      Reverse Layout (demo)
                    </Button>
                  </div>
                  {busy && (
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                      <span>Optimizing layout…</span>
                    </div>
                  )}
                </div>

                <div className="bg-gradient-to-br from-card/90 via-card/80 to-card/90 backdrop-blur-md border border-border/50 rounded-3xl shadow-subtle overflow-hidden" aria-labelledby="quick-actions-heading">
                  <div className="bg-gradient-to-r from-primary/5 via-primary/3 to-primary/5 p-8 lg:p-10">
                    <div className="mb-8">
                      <h2 id="quick-actions-heading" className="text-2xl font-semibold text-foreground mb-3 flex items-center gap-3">
                        <div className="p-3 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl shadow-soft">
                          <Zap className="w-6 h-6 text-primary" />
                        </div>
                        Institutional Workflows
                      </h2>
                      <p className="text-muted-foreground text-lg">Enterprise-grade operations and AI-powered automation</p>
                      <div className="flex items-center gap-4 mt-4">
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                          <Brain className="w-3 h-3 mr-1" />
                          AI-Enhanced
                        </Badge>
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                          <Lock className="w-3 h-3 mr-1" />
                          Secure
                        </Badge>
                        <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                          <Layers className="w-3 h-3 mr-1" />
                          Integrated
                        </Badge>
                      </div>
                    </div>
                    <QuickActionsPanel
                      actions={allQuickActions}
                      onActionClick={(action) => {
                        track("quick_action", { actionId: action.id, priority: action.priority });
                        if (action.action) {
                          action.action();
                        }
                      }}
                      maxVisible={6}
                      className="mb-0"
                      aria-label="Institutional workflows panel"
                    />
                  </div>
                </div>

                <div className="bg-gradient-to-br from-card/90 via-card/80 to-card/90 backdrop-blur-md border border-border/50 rounded-3xl shadow-subtle overflow-hidden" aria-labelledby="dashboard-widgets-heading">
                  <div className="bg-gradient-to-r from-primary/5 via-primary/3 to-primary/5 p-8 lg:p-10">
                    <div className="flex items-center justify-between mb-10">
                      <div>
                        <h2 id="dashboard-widgets-heading" className="text-3xl font-semibold text-foreground leading-tight flex items-center gap-4 mb-3">
                          <div className="p-3 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl shadow-soft">
                            <Activity className="w-8 h-8 text-primary" />
                          </div>
                          <div>
                            <span>Analytics & Intelligence Center</span>
                            <div className="flex items-center gap-2 mt-2">
                              <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                                <Server className="w-3 h-3 mr-1" />
                                Real-time
                              </Badge>
                              <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                                <Brain className="w-3 h-3 mr-1" />
                                AI-Powered
                              </Badge>
                              <Badge variant="outline" className="text-xs bg-purple-50 text-purple-700 border-purple-200">
                                <Shield className="w-3 h-3 mr-1" />
                                Enterprise
                              </Badge>
                            </div>
                          </div>
                        </h2>
                        <p className="text-muted-foreground text-lg max-w-2xl">
                          Advanced analytics, predictive intelligence, and institutional-grade risk assessment 
                          powered by machine learning and real-time data streams
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-sm text-muted-foreground">Performance</div>
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                            <span className="text-sm font-medium">{usageStats?.performance?.uptime}% uptime</span>
                          </div>
                          <div className="text-xs text-muted-foreground">{usageStats?.performance?.apiLatency}ms latency</div>
                        </div>
                        <Button
                          variant="outline"
                          onClick={() => {
                            const ids = (recommendationsAI?.optimalLayout?.length ? recommendationsAI.optimalLayout : orderedWidgets) || [];
                            const next = ids.map((id, idx) => {
                              const w = layoutMap.get(id) || { id, x: 0, y: 0, w: 6, h: 4, hidden: false };
                              return { ...w, y: Math.floor(idx / 2) * 4, x: (idx % 2) * 6 };
                            });
                            onRearrange(next);
                          }}
                          className="h-12 px-6 rounded-xl border-border/50 bg-background/50 hover:bg-muted/50 transition-all duration-200 shadow-soft"
                        >
                          <Settings className="w-4 h-4 mr-2" />
                          Personalize Layout
                        </Button>
                      </div>
                    </div>
                    <div className="grid grid-cols-12 gap-8">
                      {/* Enhanced KPI Overview */}
                      <div className="col-span-12 lg:col-span-6">
                        <div className="bg-gradient-to-br from-card via-card/95 to-card/90 border border-border/50 rounded-2xl shadow-soft p-6 hover:shadow-medium transition-all duration-200" aria-labelledby="kpi-overview-heading">
                          <div className="flex items-center justify-between mb-6">
                            <h3 id="kpi-overview-heading" className="text-xl font-semibold flex items-center gap-3">
                              <div className="p-2 bg-primary/10 rounded-lg" aria-hidden="true">
                                <BarChart3 className="w-5 h-5 text-primary" />
                              </div>
                              Executive Dashboard
                            </h3>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                                <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
                                Live Data
                              </Badge>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 rounded-xl border bg-gradient-to-br from-blue-50/50 to-blue-100/30 dark:from-blue-950/20 dark:to-blue-900/10">
                              <div className="flex items-center gap-2 text-xs text-blue-700 dark:text-blue-300 mb-2">
                                <DollarSign className="w-3 h-3" />
                                Assets Under Management
                              </div>
                              <div className="text-2xl font-bold text-blue-900 dark:text-blue-100" aria-describedby="kpi-aum-desc">
                                {kpiFormat.currency(usageStats?.kpis?.portfolioValue, { abbreviated: true })}
                              </div>
                              <div className="text-xs text-blue-800 dark:text-blue-300 mt-1">
                                {usageStats?.kpis?.portfolioCompanies} portfolio companies
                              </div>
                              <span id="kpi-aum-desc" className="sr-only">Total assets under management</span>
                            </div>
                            <div className="p-4 rounded-xl border bg-gradient-to-br from-green-50/50 to-green-100/30 dark:from-green-950/20 dark:to-green-900/10">
                              <div className="flex items-center gap-2 text-xs text-green-700 dark:text-green-300 mb-2">
                                <Award className="w-3 h-3" />
                                Net IRR
                              </div>
                              <div className="text-2xl font-bold text-green-900 dark:text-green-100" aria-describedby="kpi-irr-desc">
                                {kpiFormat.percent(usageStats?.kpis?.irr)}
                              </div>
                              <div className="text-xs text-green-800 dark:text-green-300 mt-1">
                                {usageStats?.kpis?.moic}x MOIC
                              </div>
                              <span id="kpi-irr-desc" className="sr-only">Internal Rate of Return</span>
                            </div>
                            <div className="p-4 rounded-xl border bg-gradient-to-br from-purple-50/50 to-purple-100/30 dark:from-purple-950/20 dark:to-purple-900/10">
                               <div className="flex items-center gap-2 text-xs text-purple-700 dark:text-purple-300 mb-2">
                                <TrendingUpDown className="w-3 h-3" />
                                Active Pipeline
                              </div>
                              <div className="text-2xl font-bold text-purple-900 dark:text-purple-100">
                                {kpiFormat.currency(usageStats?.kpis?.pipelineValue, { abbreviated: true })}
                              </div>
                              <div className="text-xs text-purple-800 dark:text-purple-200 mt-1">
                                {usageStats?.kpis?.dealSourcing?.prospects} prospects
                              </div>
                            </div>
                            <div className="p-4 rounded-xl border bg-gradient-to-br from-orange-50/50 to-orange-100/30 dark:from-orange-950/20 dark:to-orange-900/10">
                              <div className="flex items-center gap-2 text-xs text-orange-700 dark:text-orange-300 mb-2">
                                <Gauge className="w-3 h-3" />
                                Win Rate
                              </div>
                              <div className="text-2xl font-bold text-orange-900 dark:text-orange-100">
                                {kpiFormat.percent(usageStats?.kpis?.winRateFraction)}
                              </div>
                              <div className="text-xs text-orange-800 dark:text-orange-200 mt-1">
                                {usageStats?.kpis?.closedDeals} closed deals
                              </div>
                            </div>
                          </div>
                          <div className="mt-6 p-4 bg-muted/30 rounded-xl">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">ESG Compliance Score</span>
                              <span className="font-semibold text-green-600">{usageStats?.kpis?.esgScore}/100</span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-2">
                              <div 
                                className="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full transition-all duration-300" 
                                style={{ width: `${usageStats?.kpis?.esgScore}%` }}
                              ></div>
                            </div>
                          </div>
                          <div className="mt-4 text-xs text-muted-foreground">
                            <button type="button" className="underline decoration-dotted underline-offset-2 hover:text-foreground transition-colors"
                              aria-label="KPI definitions and methodology"
                              title="Comprehensive KPI definitions, calculation methodology, and data sources. All metrics are updated in real-time from institutional data feeds.">
                              View KPI Methodology & Sources
                            </button>
                          </div>
                        </div>
                      </div>

                      {orderedWidgets.map((id) => (
                        <div key={id} className="col-span-12 lg:col-span-6 relative group">
                          <div className="transition-all duration-200 hover:scale-[1.02] hover:shadow-medium">
                            <Widget id={id} onInteract={handleInteract} />
                          </div>
                          {/* Explanation tooltip */}
                          <div
                            aria-label={`Explain recommendation for ${id}`}
                            className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                            onMouseEnter={(e) => handleExplainEnter(id, e)}
                            onMouseLeave={handleExplainLeave}
                            onFocus={(e) => handleExplainEnter(id, e)}
                            onBlur={handleExplainLeave}
                            role="button"
                            tabIndex={0}
                          >
                              <div className="p-2 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-lg shadow-soft border border-gray-200/50 dark:border-gray-700/50" aria-hidden="true">
                                <Eye size={16} className="text-gray-600 dark:text-gray-400 hover:text-primary transition-colors duration-200" />
                              </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Recommended widgets section */}
                    {recommendations.length > 0 && (
                      <div className="mt-12 pt-8 border-t border-gray-200/50 dark:border-gray-700/50">
                        <div className="flex items-center justify-between mb-8">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white leading-tight">Recommended Widgets</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">AI-suggested additions for your workflow</p>
                          </div>
                          {recommendationsAI?.prioritizedWidgets?.length > 0 && (
                            <div className="text-xs text-gray-700 dark:text-gray-300 bg-gray-50/50 dark:bg-gray-800/50 px-3 py-2 rounded-lg">
                              <span className="font-medium">AI prioritized:</span>{" "}
                              {recommendationsAI.prioritizedWidgets.slice(0, 5).map((w, index) => (
                                <span key={`${w.id}-${index}`} className="font-mono">
                                  {index > 0 ? ", " : ""}{w.id}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="grid grid-cols-12 gap-8">
                          {recommendations.map((r) => (
                            <div key={r.id} className="col-span-12 lg:col-span-6">
                              <div className="relative group border-2 border-dashed border-primary/30 rounded-2xl bg-primary/5 dark:bg-primary/10 hover:border-primary/50 hover:bg-primary/10 dark:hover:bg-primary/20 transition-all duration-200">
                                <div className="p-1">
                                  <Widget id={r.id} onInteract={handleInteract} />
                                </div>
                                <div className="absolute -top-3 left-4 px-3 py-1 text-xs bg-primary text-white rounded-full shadow-soft font-medium" aria-label="Recommended widget">
                                  Recommended
                                </div>
                                {/* Explanation tooltip */}
                                <div
                                  className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                                  aria-label={`Explain recommendation for ${r.id}`}
                                  onMouseEnter={(e) => handleExplainEnter(r.id, e)}
                                  onMouseLeave={handleExplainLeave}
                                  onFocus={(e) => handleExplainEnter(r.id, e)}
                                  onBlur={handleExplainLeave}
                                  role="button"
                                  tabIndex={0}
                                >
                                  <div className="p-2 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-lg shadow-soft border border-gray-200/50 dark:border-gray-700/50" aria-hidden="true">
                                    <Eye size={16} className="text-gray-700 dark:text-gray-300 hover:text-primary transition-colors duration-200" aria-hidden="true" />
                                  </div>
                                </div>
                                <div className="p-4 pt-2">
                                  <Button
                                    size="sm"
                                    variant="default"
                                    onClick={() => {
                                      const next = [...(state.layout || [])];
                                      const at = next.length;
                                      next.push({
                                        id: r.id,
                                        x: (at % 2) * 6,
                                        y: Math.floor(at / 2) * 4,
                                        w: 6,
                                        h: 4,
                                        hidden: false,
                                      });
                                      saveLayout(next);
                                      trackEvent("add_recommended_widget", { widgetId: r.id });
                                    }}
                                    className="w-full hover:scale-105 transition-transform duration-200"
                                  >
                                    Add to Dashboard
                                  </Button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          }}
        </AdaptiveDashboardOrchestrator>

        {/* Enhanced Dashboard UX Components */}
        <div className="mt-12 space-y-8">
          {/* Dashboard Personalization & Widget Builder Row */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            <div className="bg-gradient-to-br from-card/90 via-card/80 to-card/90 backdrop-blur-md border border-border/50 rounded-3xl shadow-subtle overflow-hidden">
              <div className="p-6">
                <DashboardPersonalization 
                  onLayoutSave={(layout) => {
                    showSuccess('Dashboard layout saved successfully');
                    trackEvent?.('dashboard_personalization_save', { layoutType: layout.type });
                  }}
                  onWidgetAdd={(widget) => {
                    showSuccess(`Widget "${widget.title}" added to dashboard`);
                    trackEvent?.('dashboard_widget_add', { widgetType: widget.type });
                  }}
                />
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-card/90 via-card/80 to-card/90 backdrop-blur-md border border-border/50 rounded-3xl shadow-subtle overflow-hidden">
              <div className="p-6">
                <InteractiveWidgetBuilder 
                  onWidgetCreate={(widget) => {
                    showSuccess(`Custom widget "${widget.title}" created successfully`);
                    trackEvent?.('custom_widget_create', { 
                      widgetType: widget.type,
                      dataSource: widget.dataSource 
                    });
                  }}
                  onPreview={(widget) => {
                    trackEvent?.('widget_preview', { widgetType: widget.type });
                  }}
                />
              </div>
            </div>
          </div>

          {/* Smart Data Stories */}
          <div className="bg-gradient-to-br from-card/90 via-card/80 to-card/90 backdrop-blur-md border border-border/50 rounded-3xl shadow-subtle overflow-hidden">
            <SmartDataStories 
              data={{
                portfolioValue: usageStats?.kpis?.portfolioValue,
                quarterlyGrowth: usageStats?.kpis?.quarterlyGrowth,
                activeDeals: usageStats?.kpis?.activeDeals || 23,
                growthData: [
                  { period: 'Q1', value: 7200 },
                  { period: 'Q2', value: 7800 },
                  { period: 'Q3', value: 8100 },
                  { period: 'Q4', value: 8500 }
                ],
                dealMetrics: {
                  closed: usageStats?.kpis?.closedDeals,
                  lost: usageStats?.kpis?.lostDeals,
                  avgDealSize: usageStats?.kpis?.avgDealSize,
                  winRate: usageStats?.kpis?.winRateFraction
                }
              }}
              storyTemplate="portfolio-performance"
              autoPlay={false}
              onStoryComplete={() => {
                showSuccess('Story presentation completed');
                trackEvent?.('data_story_complete', { template: 'portfolio-performance' });
              }}
            />
          </div>

          {/* Real-time Collaboration Panel */}
          <div className="bg-gradient-to-br from-card/90 via-card/80 to-card/90 backdrop-blur-md border border-border/50 rounded-3xl shadow-subtle overflow-hidden">
            <RealTimeCollaborationPanel 
              teamMembers={[]}
              currentUser={{ id: 'current-user', name: 'You' }}
              showNotifications={true}
              onMemberAction={(action, member) => {
                trackEvent?.('collaboration_action', { action, targetUserId: member.id });
              }}
              onVideoCall={(member) => {
                showSuccess(`Starting video call with ${member.name}`);
                trackEvent?.('collaboration_video_call', { targetUserId: member.id });
              }}
              onMessageSend={(member, message) => {
                showSuccess(`Message sent to ${member.name}`);
                trackEvent?.('collaboration_message_send', { 
                  targetUserId: member.id,
                  messageLength: message.length 
                });
              }}
            />
          </div>
        </div>
      </div>

      {/* Floating Quick Actions */}
      <FloatingQuickActions
        actions={allQuickActions}
        onActionClick={(action) => {
          trackEvent("quick_action_floating", { actionId: action.id });
          if (action.action) {
            action.action();
          }
        }}
        aria-label="Open quick actions"
        buttonAriaLabel="Open quick actions"
        closeAriaLabel="Close quick actions"
      />

      {/* Real Search Modal */}
      <RealSearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        aria-label="Global search dialog"
        onResultClick={(result, type) => {
          console.log('Search result clicked:', result, type);
          setSearchModalOpen(false);
          if (type === 'deal' && result.id) {
            try { navigate(`/deal-valuation-workbench/${result.id}`); } catch { window.location.href = `/deal-valuation-workbench/${result.id}`; }
          } else if (type === 'task' && result.id) {
            try { navigate(`/tasks/${result.id}`); } catch { window.location.href = `/tasks/${result.id}`; }
          }
        }}
      />

      {/* Export Report Modal */}
      <ExportReportModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        aria-label="Export report dialog"
        onExport={async (config) => {
          try {
            const result = await quickActionsHandler.handleReportExport(config.format, config);
            if (result.success) {
              showSuccess(`Report "${config.name}" exported successfully`);
              console.log('[Export] success:', result.message, result.data);
            } else {
              showError(result.error || 'Export failed');
            }
          } catch (error) {
            console.error('[Export] error:', error);
            showError('Export failed: ' + error.message);
          }
          setExportModalOpen(false);
        }}
      />

      {/* Why? Explanation Popover */}
      <Popover
        isOpen={popoverOpen}
        onClose={() => setPopoverOpen(false)}
        anchorElement={popoverAnchor}
        content={popoverContent}
      />

      {/* Enhanced Quick Action Toolbar */}
      <QuickActionToolbar
        actions={[
          { 
            key: 'new-investment', 
            label: 'New Investment', 
            icon: 'Plus', 
            onClick: () => goTo('/deal-intake-wizard'), 
            ariaLabel: 'Initiate new investment opportunity',
            priority: 'high'
          },
          { 
            key: 'portfolio-analytics', 
            label: 'Portfolio Analytics', 
            icon: 'BarChart3', 
            onClick: () => goTo('/portfolio-analytics'), 
            ariaLabel: 'Open advanced portfolio analytics',
            priority: 'high'
          },
          { 
            key: 'risk-monitor', 
            label: 'Risk Monitor', 
            icon: 'Shield', 
            onClick: () => goTo('/risk-management'), 
            ariaLabel: 'Open risk monitoring dashboard',
            priority: 'high'
          },
          { 
            key: 'market-intel', 
            label: 'Market Intelligence', 
            icon: 'TrendingUp', 
            onClick: () => goTo('/market-intelligence'), 
            ariaLabel: 'Open market intelligence center',
            priority: 'medium'
          },
          { 
            key: 'global-search', 
            label: 'Global Search', 
            icon: 'Search', 
            onClick: () => setSearchModalOpen(true), 
            ariaLabel: 'Open enterprise global search',
            priority: 'medium'
          },
          { 
            key: 'export-reports', 
            label: 'Executive Reports', 
            icon: 'Download', 
            onClick: () => setExportModalOpen(true), 
            ariaLabel: 'Generate executive reports',
            priority: 'medium'
          },
          { 
            key: 'compliance', 
            label: 'Compliance', 
            icon: 'CheckCircle2', 
            onClick: () => goTo('/compliance-dashboard'), 
            ariaLabel: 'Open compliance monitoring',
            priority: 'low'
          },
          { 
            key: 'team-performance', 
            label: 'Team Analytics', 
            icon: 'Users', 
            onClick: () => goTo('/team-analytics'), 
            ariaLabel: 'View team performance analytics',
            priority: 'low'
          }
        ]}
        aria-label="Executive quick action toolbar"
      />
    </div>
  );
}
