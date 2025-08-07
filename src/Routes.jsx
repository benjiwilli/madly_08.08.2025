import React, { lazy } from "react";
import { Routes as RouterRoutes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./contexts/AuthContext";
import ErrorBoundary from "./components/ErrorBoundary";
import ScrollToTop from "./components/ScrollToTop";
import { TopNav } from "./components/ui/TopNav";
import { Sidebar } from "./components/ui/Sidebar";
import LazyLoader from "./components/LazyLoader";
import { useUserPrefs } from "./contexts/UserPrefsContext.jsx";
import DashboardSkeleton from "./components/skeletons/DashboardSkeleton";
import WizardSkeleton from "./components/skeletons/WizardSkeleton";
import AITestPanel from './components/ai/AITestPanel.jsx';

// Direct imports for critical components to avoid loading issues
import AuthPage from "./pages/auth/index.jsx";
/* Using Portfolio Operations Hub as dashboard landing */
import PortfolioOperationsHub from "./pages/portfolio-operations-hub.jsx";

// Lazy loaded page components (non-critical)
const DealIntakeWizard = lazy(() => import("./pages/deal-intake-wizard"));
const DealValuationWorkbench = lazy(() => import("./pages/deal-valuation-workbench"));
const DealComparisonAnalysis = lazy(() => import("./pages/deal-comparison-analysis"));
const FinancialModelBuilder = lazy(() => import("./pages/financial-model-builder"));
const IntegrationMilestoneTracker = lazy(() => import("./pages/integration-milestone-tracker"));
const ReportingAnalyticsHub = lazy(() => import("./pages/reporting-analytics-hub"));
const AuditTrailVersionControl = lazy(() => import("./pages/audit-trail-version-control"));
const DiligenceHub = lazy(() => import("./pages/diligence-hub/index.jsx"));
const ICPackPage = lazy(() => import("./pages/ic-pack"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Styleguide = lazy(() => import("./pages/styleguide"));
const WorkflowDesigner = lazy(() => import("./pages/workflow-designer"));
const TasksPage = lazy(() => import("./pages/tasks"));
const SettingsPage = lazy(() => import("./pages/settings"));
const ProfilePage = lazy(() => import("./pages/profile"));
const HelpPage = lazy(() => import("./pages/help"));
const PipelineSourcingHub = lazy(() => import("./pages/pipeline-sourcing-hub"));
const ExitReadinessPack = lazy(() => import("./pages/exit-readiness-pack.jsx"));
// NOTE: PortfolioOperationsHub is directly imported above to avoid duplication
const FundAdministrationHub = lazy(() => import("./pages/fund-administration"));
const InvestorRelationsCenter = lazy(() => import("./pages/investor-relations/index.jsx"));
const MarketIntelligenceCenter = lazy(() => import("./pages/market-intelligence/index.jsx"));
const RiskManagement = lazy(() => import("./pages/risk-management"));
const FundFormationLegalHub = lazy(() => import("./pages/fund-formation"));
const DataRoomAutomation = lazy(() => import("./pages/data-room-automation"));
const ScenarioPlanning = lazy(() => import("./pages/scenario-planning"));
const ServiceProviderManagement = lazy(() => import("./pages/service-provider-management"));
const EnhancedFeaturesHub = lazy(() => import("./pages/enhanced-features-hub"));

// Mobile/PWA components
const PWAControls = lazy(() => import("./components/mobile/PWAControls"));
const MobileTouchDemo = lazy(() => import("./components/mobile/MobileTouchDemo"));
const MobileDataTable = lazy(() => import("./components/mobile/MobileDataTable"));

function AppLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Skip to main content link for accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 z-50 bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium shadow-lg focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
      >
        Skip to main content
      </a>
      
      {/* Header as top-level banner */}
      <TopNav />
      <div className="flex">
        <Sidebar />
        {/* Single top-level main landmark */}
        <main
          id="main-content"
          role="main"
          className="app-main flex-1 overflow-auto bg-gray-50 dark:bg-gray-900 transition-all duration-200 pb-20"
          tabIndex={-1}
          aria-labelledby="app-main-heading"
        >
          {/* Hidden heading to provide an accessible name for the main landmark */}
          <h1 id="app-main-heading" className="sr-only">Application main content</h1>
          <div className="app-main-inner p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex items-center space-x-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="text-gray-600">Loading...</span>
        </div>
      </div>
    );
  }

  // DEMO MODE: Always allow access, even without user
  if (!user) {
    console.log('🚀 DEMO MODE: Bypassing authentication check');
    return <AppLayout>{children}</AppLayout>;
  }

  return <AppLayout>{children}</AppLayout>;
}

function FeatureFlagGate({ flag, children }) {
  const { state } = useUserPrefs();
  const enabled = state?.featureFlags?.[flag];
  if (!enabled) {
    return (
      <div className="p-6">
        <div className="text-lg font-semibold mb-2">Feature not enabled</div>
        <div className="text-gray-600">This route is gated by the feature flag: {flag}</div>
      </div>
    );
  }
  return children;
}

function Routes() {
  return (
    <ErrorBoundary>
      <ScrollToTop />
      <RouterRoutes>
          {/* Public Routes */}
          <Route path="/auth" element={<AuthPage />} />

          {/* Protected Routes */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <React.Suspense fallback={<DashboardSkeleton />}>
                  <PortfolioOperationsHub />
                </React.Suspense>
              </ProtectedRoute>
            }
          />
          <Route
            path="/deal-intake-wizard"
            element={
              <ProtectedRoute>
                <React.Suspense fallback={<WizardSkeleton />}>
                  <DealIntakeWizard />
                </React.Suspense>
              </ProtectedRoute>
            }
          />
          <Route
            path="/deal-valuation-workbench"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <DealValuationWorkbench />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          <Route
            path="/deal-comparison-analysis"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <DealComparisonAnalysis />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          <Route
            path="/diligence-hub"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <DiligenceHub />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          <Route
            path="/ic-pack"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <ICPackPage />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          <Route
            path="/financial-model-builder"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <FinancialModelBuilder />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          <Route
            path="/integration-milestone-tracker"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <IntegrationMilestoneTracker />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          <Route
            path="/reporting-analytics-hub"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <ReportingAnalyticsHub />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          <Route
            path="/pipeline-sourcing-hub"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <PipelineSourcingHub />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          <Route
            path="/exit-readiness-pack"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <ExitReadinessPack />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          <Route
            path="/portfolio-operations-hub"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <PortfolioOperationsHub />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          <Route
            path="/fund-administration"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <FundAdministrationHub />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          <Route
            path="/investor-relations"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <InvestorRelationsCenter />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          <Route
            path="/market-intelligence"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <MarketIntelligenceCenter />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          <Route
            path="/risk-management"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <RiskManagement />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          <Route
            path="/fund-formation"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <FundFormationLegalHub />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          <Route
            path="/data-room-automation"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <DataRoomAutomation />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          <Route
            path="/scenario-planning"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <ScenarioPlanning />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          <Route
            path="/service-provider-management"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <ServiceProviderManagement />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          <Route
            path="/enhanced-features-hub"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <EnhancedFeaturesHub />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          <Route
            path="/styleguide"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <Styleguide />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          <Route
            path="/audit-trail-version-control"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <AuditTrailVersionControl />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          {/* Settings */}
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <SettingsPage />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          {/* Profile */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <ProfilePage />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          {/* Help */}
          <Route
            path="/help"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <HelpPage />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          {/* Feature-gated: Workflow Designer */}
          <Route
            path="/tasks"
            element={
              <ProtectedRoute>
                <FeatureFlagGate flag="enableSmartTasks">
                  <LazyLoader>
                    <TasksPage />
                  </LazyLoader>
                </FeatureFlagGate>
              </ProtectedRoute>
            }
          />
          <Route
            path="/workflow-designer"
            element={
              <ProtectedRoute>
                <FeatureFlagGate flag="enableWorkflowDesigner">
                  <LazyLoader>
                    <WorkflowDesigner />
                  </LazyLoader>
                </FeatureFlagGate>
              </ProtectedRoute>
            }
          />

          {/* AI Test Route */}
          <Route path="/ai-test" element={<AITestPanel />} />

          {/* Mobile & PWA Routes */}
          <Route
            path="/mobile/pwa-controls"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <PWAControls />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          <Route
            path="/mobile/touch-demo"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <MobileTouchDemo />
                </LazyLoader>
              </ProtectedRoute>
            }
          />
          <Route
            path="/mobile/data-table"
            element={
              <ProtectedRoute>
                <LazyLoader>
                  <MobileDataTable />
                </LazyLoader>
              </ProtectedRoute>
            }
          />

          {/* 404 */}
          <Route path="*" element={
            <LazyLoader>
              <NotFound />
            </LazyLoader>
          } />
        </RouterRoutes>
      </ErrorBoundary>
  );
}

export default Routes;
