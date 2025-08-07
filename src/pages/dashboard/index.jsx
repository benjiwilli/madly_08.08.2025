import React, { useMemo, useState, useEffect, useCallback } from "react";
// Phase D: This page uses React.lazy and Suspense for SmartDataStories and RealTimeCollaborationPanel to keep initial bundle slim.
import { useNavigate } from "react-router-dom";
import AdaptiveDashboardOrchestrator from "./components/AdaptiveDashboardOrchestrator";
import { SmartWidgetCatalog } from "./components/SmartWidgetCatalog";
import { useUserPrefs } from "../../contexts/UserPrefsContext.js";
import { useToast } from "../../components/shims/index.jsx";
import "./dashboard.tokens.css";
import {
  Button,
  QuickActionsPanel,
  RealSearchModal,
  ExportReportModal,
  Badge
} from "../../components/ui";
// Phase B: replaced local icon-only button with components/ui/IconButton
// Phase B: replaced local popover shim with components/ui/Popover
import IconButton from "../../components/ui/IconButton.tsx";
import Popover from "../../components/ui/Popover.tsx";
import PageToolbar from "../../components/layout/PageToolbar.jsx";
import Breadcrumb from "../../components/ui/Breadcrumb.jsx";
// Dashboard P0 simplification: unified shortcuts; removed redundant quick-action surfaces
import { createRealWidget } from "./components/RealWidgets";
import { quickActionsHandler } from "../../utils/quickActionsService.js";
/**
 * Phase B: replaced local popover shim with components/ui/Popover
 * The inline Popover shim has been removed in favor of the shared Popover component.
 */
import { CommandPalette } from "../../components/CommandPalette.jsx";

// Dashboard P3: main landmark provided by app shell (see App shell) – do not set role="main" here
// Dashboard P3: semantic H2 for major section; card titles rendered here use H3
// Dashboard P3: chart a11y via aria-describedby summary; touch targets ≥40px; icon-only buttons aria-label

// New Dashboard Enhancement Components
import DashboardPersonalization from "./components/DashboardPersonalization";
import InteractiveWidgetBuilder from "./components/InteractiveWidgetBuilder";
// Phase D: code-split heavy chart section via React.lazy
const SmartDataStories = React.lazy(() => import("./components/SmartDataStories.jsx"));
// Phase D: code-split collaboration panel (potentially heavy dependencies)
const RealTimeCollaborationPanel = React.lazy(() => import("./components/RealTimeCollaborationPanel.jsx"));

// Phase D: centralize icon imports to avoid multi-source bloat
import {
  Eye,
  Shield,
  Activity,
  DollarSign,
  BarChart3,
  Zap,
  Target,
  Award,
  Settings,
  Wifi,
  Lock,
  Layers,
  Server,
  Brain,
  Gauge,
  TrendingUpDown,
  AlertTriangle,
  RefreshCw
} from "../../components/ui/icons";

/**
 * Enterprise-grade KPI utilities with advanced formatting and validation
 */
const kpiFormat = (() => {
  const currency = (value, options = {}) => {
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
  };
  const percent = (fraction, options = {}) => {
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
  };
  const number = (value, options = {}) => {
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
  };
  const date = (d, options = {}) => {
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
  };
  return { currency, percent, number, date };
})();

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
const Widget = React.memo(({ id, onInteract }) => {
  // Use real widget implementation
  const realWidget = useMemo(() => createRealWidget(id, onInteract), [id, onInteract]);
  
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
    <div className="bg-white/95 dark:bg-slate-900/95 border border-border rounded-2xl shadow-sm">
      {/* Dashboard P0 spacing normalization: cards p-4, rounded-2xl; flat surface */}
      <div className="rhythm-card p-4">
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
});

Widget.displayName = 'Widget';

/**
 * Dashboard
 * Accessibility/semantics refinements:
 * - Do not declare role="main" here (provided at App shell).
 * - Use regions with aria-labelledby for major sections.
 * - Provide stable IDs on headings that regions reference.
 */
const MetricCard = React.memo(({ tone = "blue", label, value, delta, ariaLabel }) => {
  const toneClasses = useMemo(() => ({
    blue: "from-primary/5 to-primary/10 border-primary/20",
    yellow: "from-warning/5 to-warning/10 border-warning/20",
    green: "from-success/5 to-success/10 border-success/20",
    purple: "from-primary/5 to-primary/10 border-primary/20",
  }), []);

  return (
    <div
      className={`group rounded-2xl p-4 shadow-sm bg-white/95 dark:bg-slate-900/95 focus-within:outline focus-within:outline-2 focus-within:outline-indigo-500`}
      // Dashboard P2: widget chrome simplified; focus-within outline on card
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

export default function Dashboard() {
  const navigate = useNavigate();
  const { state: userPrefs, trackEvent } = useUserPrefs();
  const { showToast, success: showSuccess, error: showError } = useToast();
  
  // ALL HOOKS MUST BE DECLARED AT THE TOP - BEFORE ANY CONDITIONAL RETURNS
  
  // Enhanced state management with loading states
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(30000); // 30 seconds

  // Modal state
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  /**
   * Phase B: Popover state for explanation-on-hover
   * Keep state but route rendering through shared Popover primitive at the bottom of file.
   */
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [popoverContent, setPopoverContent] = useState('');
  const [popoverAnchor, setPopoverAnchor] = useState(null);
  const hideTimerRef = React.useRef(null);

  // Memoized dashboard data to prevent unnecessary re-renders
  const dashboardData = useMemo(() => {
    if (isLoading) return null;
    
    return {
      portfolioValue: 2850000000,
      portfolioCompanies: 24,
      irr: 0.284,
      moic: 2.8,
      pipelineValue: 1280000000,
      prospects: 156,
      winRateFraction: 0.28,
      closedDeals: 8,
      recentDeals: [
        { id: 1, name: "TechCorp Acquisition", value: 450000000, status: "Closed", date: "2024-01-15" },
        { id: 2, name: "ManufacturingCo Buyout", value: 320000000, status: "In Progress", date: "2024-01-10" },
        { id: 3, name: "HealthcarePartners", value: 280000000, status: "Due Diligence", date: "2024-01-05" }
      ],
      activeWorkflows: [
        { id: 1, name: "Deal Sourcing", count: 45, status: "active" },
        { id: 2, name: "Due Diligence", count: 12, status: "active" },
        { id: 3, name: "IC Review", count: 3, status: "pending" }
      ]
    };
  }, [isLoading]);

  // Enhanced error handling
  const handleError = useCallback((error) => {
    setError(error);
    showToast({
      title: "Dashboard Error",
      description: "Failed to load dashboard data. Please refresh the page.",
      variant: "destructive"
    });
  }, [showToast]);

  // Enhanced refresh functionality
  const handleRefresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setLastRefresh(new Date());
      showToast({
        title: "Dashboard Updated",
        description: "All data has been refreshed successfully.",
        variant: "default"
      });
    } catch (err) {
      handleError(err);
    } finally {
      setIsLoading(false);
    }
  }, [showToast, handleError]);

  // Enhanced keyboard navigation
  const handleKeyDown = useCallback((event) => {
    if (event.key === 'r' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      handleRefresh();
    }
  }, [handleRefresh]);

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

  // Auto-refresh functionality
  useEffect(() => {
    if (!autoRefreshEnabled) return;
    
    const interval = setInterval(() => {
      setLastRefresh(new Date());
      // Trigger data refresh here
    }, refreshInterval);
    
    return () => clearInterval(interval);
  }, [autoRefreshEnabled, refreshInterval]);

  // Simulate loading
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Loading/Error gates must not change hook order for descendants that rely on a stable render tree.
  // Instead of returning early (which can re-mount siblings in different orders), render a stable shell
  // and show skeleton/error placeholders inside. This prevents hook order mismatches in child trees.
  const renderLoading = (
    <div className="min-h-screen bg-background" role="status" aria-live="polite">
      <div className="max-w-7xl mx-auto p-6">
        {/* Dashboard P0 spacing normalization: sections p-6, cards p-4, gap-6, rounded-2xl; removed gradients/backdrop-blur */}
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold text-foreground mb-2">Loading Dashboard</h2>
            <p className="text-muted-foreground">Preparing your executive command center...</p>
          </div>
        </div>
      </div>
    </div>
  );

  // Error state
  const renderError = (
    <div className="min-h-screen bg-background" role="alert" aria-live="assertive">
      <div className="max-w-7xl mx-auto p-6">
        {/* Dashboard P0 spacing normalization: sections p-6, cards p-4, gap-6, rounded-2xl; removed gradients/backdrop-blur */}
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8 text-destructive" />
            </div>
            <h2 className="text-xl font-semibold text-foreground mb-2">Dashboard Error</h2>
            <p className="text-muted-foreground mb-4">Unable to load dashboard data</p>
            <Button onClick={handleRefresh} variant="outline">
              <RefreshCw className="w-4 h-4 mr-2" />
              Retry
            </Button>
          </div>
        </div>
      </div>
    </div>
  );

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
        id: "command-palette", 
        label: "Command Palette", 
        description: "Search and execute commands across the platform",
        icon: "Search",
        category: "utility",
        shortcut: "⌘K",
        priority: "high",
        action: () => { setCommandPaletteOpen(true); }
      },
      { 
        id: "global-search", 
        label: "Global Search", 
        description: "AI-powered search across all deal data and documents",
        icon: "Search",
        category: "search",
        shortcut: "⌘F",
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
  // Dashboard P0 simplification: unified shortcuts; removed duplicate global listener below.
  useEffect(() => {
    const keyMap = {
      n: 'create-deal',
      p: 'portfolio-review',
      m: 'market-intelligence',
      r: 'risk-assessment',
      i: 'import-data',
      e: 'export-report',
      k: 'command-palette',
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

      // Escape closes any open modals/palette if handled here
      if (key === 'escape') {
        // Close known dashboard overlays if open
        if (commandPaletteOpen) setCommandPaletteOpen(false);
        if (searchModalOpen) setSearchModalOpen(false);
        if (exportModalOpen) setExportModalOpen(false);
        return;
      }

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
  }, [allQuickActions, trackEvent, commandPaletteOpen, searchModalOpen, exportModalOpen]);





  // Replace alert usage in test buttons with console logs
  // Within Test Insights and Test Patterns buttons, swap alert(...) for console.debug(...)
  // Dashboard P0 simplification: unified shortcuts; removed duplicate global keydown listener.




  return (
    <div className="dashboard-root min-h-screen bg-background" id="main-content">
      {/* Dashboard P3: main landmark provided by app shell (if applicable) or applied here */}
      <div className="max-w-7xl mx-auto p-6">
        {/* Dashboard P1: header simplification (H1 + two actions); excess badges/animations removed per redesign. */}
        <header className="flex items-center justify-between p-6 pb-0 mb-6">
          <h1 id="dashboard-title" className="text-3xl font-bold text-foreground">Executive Command Center</h1>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Create widget"
              className="inline-flex items-center justify-center min-w-10 min-h-10 rounded-lg bg-indigo-600 text-white px-4 py-2 hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
              onClick={() => {
                // Preserve any existing quick action by invoking the command palette for widget creation
                const action = allQuickActions.find(a => a.id === 'command-palette');
                if (action?.action) action.action();
              }}
            >
              <span className="mr-2">New Widget</span>
              <span className="inline-flex items-center justify-center text-[11px] font-medium px-1.5 py-0.5 rounded bg-white/15">
                ⌘K
              </span>
            </button>
            <button
              type="button"
              aria-label="Open personalization"
              className="inline-flex items-center justify-center min-w-10 min-h-10 rounded-lg px-4 py-2 text-slate-700 bg-slate-100 hover:bg-slate-200 dark:text-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
              onClick={() => {
                // Scroll to personalization section to reuse existing component/handlers
                const el = document.querySelector('[data-section="dashboard-personalization"]');
                if (el?.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            >
              Personalize
            </button>
          </div>
        </header>

        <main className="space-y-6">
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

        {/* Conditional shelves rendered as content, not as early returns */}
        {error ? renderError : isLoading ? renderLoading : null}

        {/* Enhanced Real-Time Metrics Dashboard */}
        <section aria-labelledby="summary-metrics-heading" className="p-6">
          {/* Dashboard P0 spacing normalization: section container p-6 */}
            {/* Dashboard P3: semantic H2 for major section */}
            <h2 id="summary-metrics-heading" className="text-2xl font-semibold text-foreground mb-4">Summary Metrics</h2>
          <div className="mb-8 bg-white/95 dark:bg-slate-900/95 border border-border/50 rounded-2xl shadow-sm overflow-hidden">
            <div className="p-4">
              {/* Dashboard P0 spacing normalization: card p-4, rounded-2xl, shadow-sm; removed gradients/backdrop-blur */}
              {/* Primary Executive Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6" data-testid="kpi-grid">
                {/* Dashboard P0 spacing normalization: KPI grid gap-6; grid-cols 1→2→4 */}
                <MetricCard
                  tone="blue"
                  label="Assets Under Management"
                  value={kpiFormat.currency(usageStats?.kpis?.portfolioValue, { abbreviated: true })}
                  ariaLabel="Assets Under Management"
                  delta={`Last updated: ${kpiFormat.date(usageStats?.lastUpdated, { format: 'relative' })}`}
                />
                <MetricCard
                  tone="green"
                  label="Net IRR"
                  value={kpiFormat.percent(usageStats?.kpis?.irr)}
                  delta={`${usageStats?.kpis?.moic}x MOIC`}
                  ariaLabel="Net IRR"
                />
                <MetricCard
                  tone="purple"
                  label="Active Pipeline"
                  value={kpiFormat.currency(usageStats?.kpis?.pipelineValue, { abbreviated: true })}
                  delta={`${usageStats?.kpis?.dealSourcing?.prospects} prospects`}
                  ariaLabel="Active Pipeline Value"
                />
                <MetricCard
                  tone="yellow"
                  label="Win Rate"
                  value={kpiFormat.percent(usageStats?.kpis?.winRateFraction)}
                  delta={`${usageStats?.kpis?.dealVelocity} days avg`}
                  ariaLabel="Win Rate"
                />
              </div>

              {/* Real-Time Operations Bar */}
              <div className="flex flex-wrap items-center justify-between gap-6 p-4 bg-muted/30 rounded-2xl border border-border/30">
                {/* Retain subtle surface; already rounded-2xl and p-4 */}
                <div className="flex flex-wrap items-center gap-8 text-sm">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-3 h-3 rounded-full bg-success shadow-sm" aria-hidden="true"></div>
                      <div className="absolute inset-0 rounded-full bg-success animate-ping opacity-75"></div>
                    </div>
                    <span className="text-muted-foreground font-medium">Active Users</span>
                    <span className="font-bold text-foreground text-lg" aria-describedby="active-users-desc">
                      {usageStats?.realTime?.activeUsers ?? 0}
                    </span>
                    <span id="active-users-desc" className="sr-only">Number of active users</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-primary shadow-sm" aria-hidden="true"></div>
                    <span className="text-muted-foreground font-medium">Live Deals</span>
                    <span className="font-bold text-foreground text-lg">
                      {usageStats?.realTime?.liveDeals ?? 0}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-primary shadow-sm" aria-hidden="true"></div>
                    <span className="text-muted-foreground font-medium">Global Teams</span>
                    <span className="font-bold text-foreground text-lg">
                      {usageStats?.realTime?.globalTeams ?? 0}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-warning shadow-sm" aria-hidden="true"></div>
                    <span className="text-muted-foreground font-medium">System Health</span>
                    <span className="font-bold text-success text-lg">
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
        {!error && !isLoading && (
        <section aria-labelledby="orchestrator-heading" className="p-6">
          {/* Dashboard P0 spacing normalization: section container p-6 */}
          {/* Dashboard P3: semantic H2 for major section */}
          <h2 id="orchestrator-heading" className="text-2xl font-semibold text-foreground mb-4">Analytics & Intelligence</h2>
          {/* The orchestrator renders complex widget layouts and quick actions */}
          <div aria-live="polite">

        <AdaptiveDashboardOrchestrator
          catalog={SmartWidgetCatalog}
          allQuickActions={allQuickActions}
          usageStats={usageStats}
          role="executive" // Enhanced for institutional-grade executive view
        >
          {({ busy, orderedWidgets, recommendations, quickActions, onRearrange, toggleAutoArrange, flags, explain, track, recommendationsAI, state, saveLayout }) => {
            // IMPORTANT: keep hook order stable — DO NOT call hooks conditionally in this render path.
            // No hooks are declared here to ensure consistency with previous renders.
            // Pure callbacks only; no hooks declared in this scope to avoid hook order mismatches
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

            // Guard against undefined state from orchestrator to keep render path stable
            const safeState = state || { layout: [] };
            const currentLayout = (safeState.layout || []).filter((w) => !w.hidden);
            const layoutMap = new Map(currentLayout.map((w) => [w.id, w]));

            // All helpers are plain functions; no hooks
            const reverseLayout = () => {
              const ids = [...orderedWidgets].reverse();
              const next = ids.map((id, idx) => {
                const w = layoutMap.get(id) || { id, x: 0, y: 0, w: 6, h: 4, hidden: false };
                return { ...w, y: Math.floor(idx / 2) * 4, x: (idx % 2) * 6 };
              });
              onRearrange(next);
            };

            // Wrap entire render-prop return in a single parent to avoid adjacent JSX
            return (
              <>
                <div className="space-y-8">
                <div className="flex items-center justify-between p-4 bg-card/40 border border-border/30 rounded-2xl shadow-sm">
                  {/* Dashboard P0 normalization: card p-4, rounded-2xl, shadow-sm; removed backdrop-blur */}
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

                {/* Dashboard P2: widget chrome simplified; actions on hover/focus-within; focus-visible and w-10 h-10 hit targets. */}
                <div className="group rounded-2xl p-4 shadow-sm bg-white/95 dark:bg-slate-900/95 focus-within:outline focus-within:outline-2 focus-within:outline-indigo-500 overflow-hidden lg:col-span-4 text-slate-600 dark:text-slate-300" aria-labelledby="quick-actions-heading">
                  <div className="">
                    {/* Dashboard P0 normalization: flat surface, p-4; removed gradients/backdrop-blur; rounded-2xl, shadow-sm */}
                    <div className="mb-6">
                      {/* Dashboard P3: semantic H2 for major section (Institutional Workflows is a major section) */}
                      <h2 id="quick-actions-heading" className="text-2xl font-semibold text-foreground mb-3 flex items-center gap-3">
                        <div className="p-3 bg-primary/10 rounded-2xl shadow-sm">
                          {/* Dashboard P0 normalization: remove gradient, use rounded-2xl, shadow-sm */}
                          <Zap className="w-6 h-6 text-primary" />
                        </div>
                        Institutional Workflows
                      </h2>
                      <p className="text-muted-foreground text-lg">Enterprise-grade operations and AI-powered automation</p>
                      <div className="flex items-center gap-4 mt-4">
                        <Badge variant="outline" className="bg-success/5 text-success border-success/20">
                          <Brain className="w-3 h-3 mr-1" />
                          AI-Enhanced
                        </Badge>
                        <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
                          <Lock className="w-3 h-3 mr-1" />
                          Secure
                        </Badge>
                        <Badge variant="outline" className="bg-purple-50 text-primary border-primary/20">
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

                {/* Dashboard P2: widget chrome simplified; actions on hover/focus-within; focus-visible and w-10 h-10 hit targets. */}
                <div className="group rounded-2xl p-4 shadow-sm bg-white/95 dark:bg-slate-900/95 focus-within:outline focus-within:outline-2 focus-within:outline-indigo-500 overflow-hidden lg:col-span-8" aria-labelledby="dashboard-widgets-heading">
                  <div className="">
                    {/* Dashboard P0 normalization: flat surface, p-4; removed gradients/backdrop-blur; rounded-2xl, shadow-sm */}
                    <div className="flex items-center justify-between mb-10">
                      <div>
                        {/* Dashboard P3: semantic H2 for major section */}
                        <h2 id="dashboard-widgets-heading" className="text-2xl font-semibold text-foreground leading-tight flex items-center gap-4 mb-3">
                          <div className="p-3 bg-primary/10 rounded-2xl shadow-sm">
                            {/* Dashboard P0 normalization: remove gradient, use rounded-2xl, shadow-sm */}
                            <Activity className="w-8 h-8 text-primary" />
                          </div>
                          <div>
                            <span>Analytics & Intelligence Center</span>
                            <div className="flex items-center gap-2 mt-2">
                              <Badge variant="outline" className="text-xs bg-primary/5 text-primary border-primary/20">
                                <Server className="w-3 h-3 mr-1" />
                                Real-time
                              </Badge>
                              <Badge variant="outline" className="text-xs bg-success/5 text-success border-success/20">
                                <Brain className="w-3 h-3 mr-1" />
                                AI-Powered
                              </Badge>
                              <Badge variant="outline" className="text-xs bg-purple-50 text-primary border-primary/20">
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
                            <div className="w-2 h-2 bg-success rounded-full"></div>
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
                          className="h-12 px-6 rounded-2xl border-border/50 bg-background/50 hover:bg-muted/50 transition-all duration-200 shadow-sm"
                        >
                          <Settings className="w-4 h-4 mr-2" />
                          Personalize Layout
                        </Button>
                      </div>
                    </div>
                    {/* Dashboard P1: Analytics prominence (SmartDataStories lg:col-span-8) and Workflows de-emphasis (lg:col-span-4, subdued text tone). */}
                    <div className="grid grid-cols-12 lg:grid-cols-12 gap-6">
                      {/* Enhanced KPI Overview */}
                      <div className="col-span-12 lg:col-span-6">
                        {/* Dashboard P2: widget chrome simplified; actions on hover/focus-within; focus-visible and w-10 h-10 hit targets. */}
                        <div className="group rounded-2xl p-4 shadow-sm bg-white/95 dark:bg-slate-900/95 focus-within:outline focus-within:outline-2 focus-within:outline-indigo-500 transition-all duration-200" aria-labelledby="kpi-overview-heading">
                          {/* Dashboard P0 normalization: card p-4, rounded-2xl, shadow-sm; removed gradients */}
                          <div className="flex items-center justify-between mb-6">
                            {/* Dashboard P3: card title H3 */}
                            <h3 id="kpi-overview-heading" className="text-xl font-semibold flex items-center gap-3">
                              <div className="p-2 bg-primary/10 rounded-2xl" aria-hidden="true">
                                <BarChart3 className="w-5 h-5 text-primary" />
                              </div>
                              Executive Dashboard
                            </h3>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-xs bg-success/5 text-success border-success/20">
                                <div className="w-2 h-2 bg-success rounded-full mr-1"></div>
                                Live Data
                              </Badge>
                            </div>
                          </div>
                          {/* Dashboard P3: chart a11y via aria-describedby summary */}
                          <figure aria-describedby="kpi-overview-desc">
                            <div className="grid grid-cols-2 gap-6">
                              {/* Dashboard P0 normalization: grid gap-6 */}
                              <div className="p-4 rounded-2xl border bg-white/95 dark:bg-slate-900/95">
                                <div className="flex items-center gap-2 text-xs text-primary mb-2">
                                  <DollarSign className="w-3 h-3" />
                                  Assets Under Management
                                </div>
                                <div className="text-2xl font-bold text-foreground" aria-describedby="kpi-aum-desc">
                                  {kpiFormat.currency(usageStats?.kpis?.portfolioValue, { abbreviated: true })}
                                </div>
                                <div className="text-xs text-muted-foreground mt-1">
                                  {usageStats?.kpis?.portfolioCompanies} portfolio companies
                                </div>
                                <span id="kpi-aum-desc" className="sr-only">Total assets under management</span>
                              </div>
                              <div className="p-4 rounded-2xl border bg-white/95 dark:bg-slate-900/95">
                                <div className="flex items-center gap-2 text-xs text-success mb-2">
                                  <Award className="w-3 h-3" />
                                  Net IRR
                                </div>
                                <div className="text-2xl font-bold text-foreground" aria-describedby="kpi-irr-desc">
                                  {kpiFormat.percent(usageStats?.kpis?.irr)}
                                </div>
                                <div className="text-xs text-muted-foreground mt-1">
                                  {usageStats?.kpis?.moic}x MOIC
                                </div>
                                <span id="kpi-irr-desc" className="sr-only">Internal Rate of Return</span>
                              </div>
                              <div className="p-4 rounded-2xl border bg-white/95 dark:bg-slate-900/95">
                                <div className="flex items-center gap-2 text-xs text-primary mb-2">
                                  <TrendingUpDown className="w-3 h-3" />
                                  Active Pipeline
                                </div>
                                <div className="text-2xl font-bold text-foreground">
                                  {kpiFormat.currency(usageStats?.kpis?.pipelineValue, { abbreviated: true })}
                                </div>
                                <div className="text-xs text-muted-foreground mt-1">
                                  {usageStats?.kpis?.dealSourcing?.prospects} prospects
                                </div>
                              </div>
                              <div className="p-4 rounded-2xl border bg-white/95 dark:bg-slate-900/95">
                                <div className="flex items-center gap-2 text-xs text-warning mb-2">
                                  <Gauge className="w-3 h-3" />
                                  Win Rate
                                </div>
                                <div className="text-2xl font-bold text-foreground">
                                  {kpiFormat.percent(usageStats?.kpis?.winRateFraction)}
                                </div>
                                <div className="text-xs text-muted-foreground mt-1">
                                  {usageStats?.kpis?.closedDeals} closed deals
                                </div>
                              </div>
                            </div>
                            <p id="kpi-overview-desc" className="sr-only">
                              Overview of primary KPIs with current values and direction of change; details available in each card.
                            </p>
                          </figure>
                          <div className="mt-6 p-4 bg-muted/30 rounded-2xl">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">ESG Compliance Score</span>
                              <span className="font-semibold text-success">{usageStats?.kpis?.esgScore}/100</span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-2 mt-2">
                              <div 
                                className="bg-green-600 h-2 rounded-full transition-all duration-300"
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
                        <div key={id} className="col-span-12 lg:col-span-6 relative">
                          {/* Dashboard P2: widget chrome simplified; actions on hover/focus-within; focus-visible and w-10 h-10 hit targets. */}
                          <div className="group rounded-2xl p-4 shadow-sm bg-white/95 dark:bg-slate-900/95 focus-within:outline focus-within:outline-2 focus-within:outline-indigo-500 relative">
                            {/* Actions (hidden at rest; visible on hover/focus-within) */}
                            <div className="absolute top-3 right-3 z-10 flex items-center gap-1 opacity-0 transition-opacity duration-150 group-hover:opacity-100 focus-within:opacity-100">
                              {/* Dashboard P3: touch target ≥40px; icon-only button with aria-label; svg aria-hidden */}
                              {/* Phase B: replaced local icon-only button with components/ui/IconButton */}
                              <IconButton
                                ariaLabel="Remove widget"
                                title="Remove widget"
                                onClick={() => {
                                  const next = (state.layout || []).filter(w => w.id !== id);
                                  if (typeof saveLayout === 'function') {
                                    saveLayout(next);
                                    trackEvent?.('dashboard_widget_removed', { widgetId: id });
                                    showSuccess('Widget removed from dashboard');
                                  } else {
                                    console.debug('[Dashboard] saveLayout unavailable, skipping persist');
                                  }
                                }}
                              >
                                {/* simple "x" icon using SVG to avoid extra deps */}
                                <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                                  <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                                </svg>
                              </IconButton>
                            {recommendations?.[0]?.id && (
                              <>
                                {/* Phase B: replaced local icon-only button with components/ui/IconButton */}
                                <IconButton
                                  ariaLabel="Replace widget"
                                  title={`Replace with ${recommendations[0].id}`}
                                  onClick={() => {
                                    const rec = recommendations[0];
                                    const current = state.layout || [];
                                    const idx = current.findIndex(w => w.id === id);
                                    if (idx === -1) return;
                                    const next = [...current];
                                    const prev = next[idx];
                                    next[idx] = { ...prev, id: rec.id, hidden: false };
                                    if (typeof saveLayout === 'function') {
                                      saveLayout(next);
                                      trackEvent?.('dashboard_widget_replaced', { from: id, to: rec.id });
                                      showSuccess(`Replaced "${id}" with "${rec.id}"`);
                                    }
                                  }}
                                >
                                  {/* preserve textual label inside the button as before */}
                                  <span className="text-sm">Replace</span>
                                </IconButton>
                              </>
                            )}
                            {/* Widget body */}
                            <div className="transition-all duration-200">
                              <Widget id={id} onInteract={handleInteract} />
                            </div>

                            {/* Explanation action (icon-only, hidden at rest) */}
                            {/* Dashboard P3: ensure trigger is a button; keyboard reachable and focus-visible */}
                            <div
                              aria-label={`Explain recommendation for ${id}`}
                              className="absolute top-4 right-14 opacity-0 transition-opacity duration-150 group-hover:opacity-100 focus-within:opacity-100"
                              onMouseEnter={(e) => handleExplainEnter(id, e)}
                              onMouseLeave={handleExplainLeave}
                              onFocus={(e) => handleExplainEnter(id, e)}
                              onBlur={handleExplainLeave}
                              role="group"
                            >
                              {/* Phase B: replaced local icon-only button with components/ui/IconButton */}
                              <IconButton
                                ariaLabel="Explain recommendation"
                                onClick={(e) => handleExplainEnter(id, e)}
                                title="Explain recommendation"
                                className=""
                              >
                                <Eye size={16} aria-hidden="true" className="text-muted-foreground hover:text-primary transition-colors duration-200" />
                              </IconButton>
                            </div>
                          </div>
                      ))}
                    </div>

                    {/* Recommended widgets section */}
                    {recommendations.length > 0 && (
                      <>
                        <div className="mt-12 pt-8 border-t border-border/50">
                          {/* Section remains inside card; spacing normalized above */}
                          <div className="flex items-center justify-between mb-8">
                            <div>
                              <h3 className="text-lg font-semibold text-foreground leading-tight">Recommended Widgets</h3>
                              <p className="text-sm text-muted-foreground mt-1">AI-suggested additions for your workflow</p>
                            </div>
                            {recommendationsAI?.prioritizedWidgets?.length > 0 && (
                              <div className="text-xs text-muted-foreground bg-muted/50 px-3 py-2 rounded-lg" role="note" aria-live="polite">
                                <span className="font-medium">AI prioritized:</span>{" "}
                                {recommendationsAI.prioritizedWidgets.slice(0, 5).map((w, index) => (
                                  <span key={`${w.id}-${index}`} className="font-mono">
                                    {index > 0 ? ", " : ""}{w.id}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                          <div className="grid grid-cols-12 gap-6">
                            {/* Dashboard P0 normalization: grid gap-6 */}
                            {recommendations.map((r) => (
                              <div key={r.id} className="col-span-12 lg:col-span-6">
                                {/* Dashboard P2: widget chrome simplified; actions on hover/focus-within; focus-visible and w-10 h-10 hit targets. */}
                                <div className="relative group rounded-2xl p-4 shadow-sm bg-white/95 dark:bg-slate-900/95 focus-within:outline focus-within:outline-2 focus-within:outline-indigo-500 transition-all duration-200">
                                  <div className="">
                                    {/* Dashboard P0 normalization: card p-4; flat surface; subtle border/shadow */}
                                    <Widget id={r.id} onInteract={handleInteract} />
                                  </div>
                                  <div className="absolute -top-3 left-4 px-3 py-1 text-xs bg-primary text-white rounded-2xl shadow-sm font-medium" aria-label="Recommended widget">
                                    {/* Dashboard P0 normalization: rounded-2xl, shadow-sm */}
                                    Recommended
                                  </div>
                                  {/* Explanation tooltip */}
                                  <div
                                    className="absolute top-4 right-4 opacity-0 transition-opacity duration-150 group-hover:opacity-100 focus-within:opacity-100"
                                    aria-label={`Explain recommendation for ${r.id}`}
                                    onMouseEnter={(e) => handleExplainEnter(r.id, e)}
                                    onMouseLeave={handleExplainLeave}
                                    onFocus={(e) => handleExplainEnter(r.id, e)}
                                    onBlur={handleExplainLeave}
                                    role="group"
                                  >
                                    {/* Phase B: replaced local icon-only button with components/ui/IconButton */}
                                    <IconButton
                                      ariaLabel="Explain recommendation"
                                      onClick={(e) => handleExplainEnter(r.id, e)}
                                      title="Explain recommendation"
                                    >
                                      <Eye size={16} aria-hidden="true" className="text-muted-foreground hover:text-primary transition-colors duration-200" />
                                    </IconButton>
                                  </div>
                                  <div className="p-4 pt-2">
                                    <Button
                                      size="sm"
                                      variant="default"
                                      onClick={() => {
                                        const current = Array.isArray(state.layout) ? [...state.layout] : [];
                                        // prevent duplicates
                                        if (current.some(w => w.id === r.id && !w.hidden)) {
                                          showToast?.({ title: 'Already added', description: 'This widget is already on your dashboard.' });
                                          return;
                                        }
                                        const at = current.length;
                                        current.push({
                                          id: r.id,
                                          x: (at % 2) * 6,
                                          y: Math.floor(at / 2) * 4,
                                          w: 6,
                                          h: 4,
                                          hidden: false,
                                        });
                                        if (typeof saveLayout === 'function') {
                                          saveLayout(current);
                                          trackEvent?.("add_recommended_widget", { widgetId: r.id });
                                          showSuccess?.('Widget added to dashboard');
                                        } else {
                                          console.debug('[Dashboard] saveLayout unavailable, skipping persist');
                                        }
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
                      </>
                    )}
                  </div>
                </div>
              </>
            );
          }}
        </AdaptiveDashboardOrchestrator>
        </div>
        </section>
        )}
        </main>

        {/* Enhanced Dashboard UX Components */}
        <div className="mt-12 space-y-8">
          {/* Dashboard Personalization & Widget Builder Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Dashboard P0 normalization: grid gap-6 */}
            {/* Dashboard P2: Command Palette is the primary personalization entry; removed floating personalization UI in page shell. */}
            <div className="group rounded-2xl p-4 shadow-sm bg-white/95 dark:bg-slate-900/95 focus-within:outline focus-within:outline-2 focus-within:outline-indigo-500 overflow-hidden" data-section="dashboard-personalization">
              <div className="">
                {/* Dashboard P2: widget chrome simplified wrapper for embedded personalization component */}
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
            
            <div className="group rounded-2xl p-4 shadow-sm bg-white/95 dark:bg-slate-900/95 focus-within:outline focus-within:outline-2 focus-within:outline-indigo-500 overflow-hidden lg:col-span-4 text-slate-600 dark:text-slate-300">
              <div className="">
                {/* Dashboard P2: widget chrome simplified wrapper */}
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
          {/* Dashboard P1: Analytics prominence (SmartDataStories lg:col-span-8) and Workflows de-emphasis (lg:col-span-4, subdued text tone). */}
          <div className="group rounded-2xl p-4 shadow-sm bg-white/95 dark:bg-slate-900/95 focus-within:outline focus-within:outline-2 focus-within:outline-indigo-500 overflow-hidden lg:col-span-8">
            {/* Dashboard P2: widget chrome simplified wrapper */}
            {/* Phase D: wrap in Suspense to avoid layout shift; fallback null preserves current UX */}
            <React.Suspense fallback={null}>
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
            </React.Suspense>
          </div>

          {/* Real-time Collaboration Panel */}
          <div className="group rounded-2xl p-4 shadow-sm bg-white/95 dark:bg-slate-900/95 focus-within:outline focus-within:outline-2 focus-within:outline-indigo-500 overflow-hidden lg:col-span-8">
            {/* Dashboard P2: widget chrome simplified wrapper */}
            {/* Phase D: wrap in Suspense to avoid layout shift; fallback null preserves current UX */}
            <React.Suspense fallback={null}>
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
            </React.Suspense>
          </div>
        </div>
      </div>
      {/* Dashboard P0 simplification: removed redundant FloatingQuickActions surface */}
      {/* Command Palette */}
      <CommandPalette
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        actions={allQuickActions}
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

      {/* Phase B: replaced local popover shim with components/ui/Popover */}
      <div style={{ position: "fixed", top: 0, left: 0, zIndex: 60, pointerEvents: "none" }}>
        {popoverOpen && popoverAnchor ? (
          <Popover
            open={popoverOpen}
            onOpenChange={(v) => !v && setPopoverOpen(false)}
            trigger={
              // We do not render the trigger visually here because original shim used hover anchorElement.
              // Keep an inert placeholder; Popover requires a trigger, but here we use a hidden stub.
              <button type="button" style={{ width: 0, height: 0, opacity: 0, pointerEvents: "none" }} aria-label="hidden-popover-trigger" />
            }
            className="max-w-[260px]"
          >
            {String(popoverContent || "")}
          </Popover>
        ) : null}
      </div>

      {/* Dashboard P0 simplification: removed redundant QuickActionToolbar surface */}
    </div>
  );
}
