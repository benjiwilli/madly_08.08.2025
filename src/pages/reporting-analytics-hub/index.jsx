import React, { useState, useCallback, Suspense, lazy } from 'react';
import Breadcrumb from '../../components/ui/Breadcrumb';
import QuickActionToolbar from '../../components/ui/QuickActionToolbar';
import ReportTemplateLibrary from './components/ReportTemplateLibrary';
import ReportCanvas from './components/ReportCanvas';
import DataSourcePanel from './components/DataSourcePanel';
import SavedReportsLibrary from './components/SavedReportsLibrary';
import ReportExportDialog from './components/ReportExportDialog';

// Defer heavy analytics modules until the relevant tab is active
const AdvancedAnalytics = lazy(() => import('../../components/analytics/AdvancedAnalytics'));
const InteractiveAnalyticsDashboard = lazy(() => import('../../components/analytics/InteractiveAnalyticsDashboard'));
const InteractiveDashboardBuilder = lazy(() => import('../../components/analytics/InteractiveDashboardBuilder'));
const DataConnectivityHub = lazy(() => import('../../components/analytics/DataConnectivityHub'));
const AdvancedFilterDrillDown = lazy(() => import('../../components/analytics/AdvancedFilterDrillDown'));

import Button from '../../components/ui/Button';
import PageScaffold from '../../components/layout/PageScaffold';
import PageToolbar from '../../components/layout/PageToolbar';
import { Badge } from '../../components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';

const ReportingAnalyticsHub = () => {
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [activeFilters, setActiveFilters] = useState({});
  const [leftPanelView, setLeftPanelView] = useState('templates'); // 'templates' or 'saved'
  // Start collapsed by default so canvas dominates (can be toggled open)
  const [isLeftPanelCollapsed, setIsLeftPanelCollapsed] = useState(true);
  const [isRightPanelCollapsed, setIsRightPanelCollapsed] = useState(true);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [currentReport, setCurrentReport] = useState(null);
  
  // Enhanced Analytics State
  const [activeView, setActiveView] = useState('reports'); // 'reports', 'analytics', 'dashboards', 'connectivity', 'builder'
  const [filteredData, setFilteredData] = useState([]);
  const [sampleData, setSampleData] = useState([]);

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/', icon: 'Home' },
    { label: 'Portfolio Management', path: '/portfolio-management' },
    { label: 'Reporting & Analytics Hub', path: '/reporting-analytics-hub', active: true }
  ];

  const handleSelectTemplate = useCallback((template) => {
    setSelectedTemplate(template);
    setSelectedReport(null);
    setCurrentReport({
      id: `report-${Date.now()}`,
      name: template.name,
      description: template.description,
      template: template,
      charts: template.charts || [],
      createdAt: new Date().toISOString(),
      lastModified: new Date().toISOString()
    });
  }, []);

  const handleSelectReport = useCallback((report) => {
    setSelectedReport(report);
    setSelectedTemplate(null);
    setCurrentReport(report);
  }, []);

  const handleApplyFilters = useCallback((filters) => {
    setActiveFilters(filters);
    console.log('Applied filters:', filters);
  }, []);

  const handleAddChart = useCallback((chart) => {
    console.log('Adding chart:', chart);
  }, []);

  const handleRemoveChart = useCallback((chartId) => {
    console.log('Removing chart:', chartId);
  }, []);

  const handleSaveReport = useCallback(() => {
    if (currentReport) {
      // Here you would typically save to backend
      console.log('Saving report:', currentReport);
      // Show success notification
      alert('Report saved successfully!');
    }
  }, [currentReport]);

  const handleExportReport = useCallback((exportConfig) => {
    console.log('Exporting report with config:', exportConfig);
    // Here you would typically trigger the export process
    alert(`Exporting report as ${exportConfig.format.toUpperCase()}...`);
  }, []);

  const handleOpenExportDialog = useCallback(() => {
    if (currentReport) {
      setExportDialogOpen(true);
    } else {
      alert('Please create or select a report to export');
    }
  }, [currentReport]);

  const handleCloseExportDialog = useCallback(() => {
    setExportDialogOpen(false);
  }, []);

  // Enhanced Analytics Handlers
  const handleDataFiltered = useCallback((data) => {
    setFilteredData(data);
  }, []);

  const handleDrillDown = useCallback((field, value, label) => {
    console.log(`Drilling down: ${field} = ${value} (${label})`);
  }, []);

  // Initialize sample data
  React.useEffect(() => {
    const generateSampleData = () => {
      const deals = [
        { id: 1, deal_name: 'MedSpa Alpha', deal_status: 'active', deal_value: 12, irr: 24.5, ebitda_multiple: 8.2, industry: 'healthcare', region: 'northeast', created_date: '2024-01-15', is_active: true },
        { id: 2, deal_name: 'Wellness Beta', deal_status: 'integration', deal_value: 8.5, irr: 28.1, ebitda_multiple: 7.8, industry: 'healthcare', region: 'southeast', created_date: '2024-02-20', is_active: true },
        { id: 3, deal_name: 'Tech Gamma', deal_status: 'diligence', deal_value: 15, irr: 22.3, ebitda_multiple: 9.1, industry: 'technology', region: 'west', created_date: '2024-03-10', is_active: true },
        { id: 4, deal_name: 'Services Delta', deal_status: 'closed', deal_value: 6.2, irr: 26.7, ebitda_multiple: 6.9, industry: 'services', region: 'midwest', created_date: '2023-11-05', is_active: false },
        { id: 5, deal_name: 'Retail Epsilon', deal_status: 'negotiation', deal_value: 18.3, irr: 21.8, ebitda_multiple: 8.7, industry: 'retail', region: 'northeast', created_date: '2024-04-02', is_active: true }
      ];
      setSampleData(deals);
      setFilteredData(deals);
    };
    
    generateSampleData();
  }, []);

  return (
    <PageScaffold
      header={
        <div>
          <PageToolbar
            title="Reporting & Analytics Hub"
            tabs={[
              { id: 'reports', label: 'Reports', icon: 'FileText' },
              { id: 'analytics', label: 'Advanced Analytics', icon: 'TrendingUp' },
              { id: 'dashboards', label: 'Interactive Dashboards', icon: 'Layout' },
              { id: 'builder', label: 'Dashboard Builder', icon: 'Grid3X3' },
              { id: 'connectivity', label: 'Data Sources', icon: 'Database' },
            ]}
            activeTab={activeView}
            onTabChange={setActiveView}
            primaryActions={[
              { key: 'new', label: 'New Report', icon: 'Plus', onClick: () => alert('Create new report') },
              { key: 'export', label: 'Export', icon: 'Download', onClick: handleOpenExportDialog },
            ]}
            secondaryActions={[
              { key: 'add-chart', label: 'Add Chart', icon: 'BarChart3', onClick: () => handleAddChart({ type: 'line' }) },
              { key: 'share', label: 'Share', icon: 'Share2', onClick: () => alert('Share link copied') },
              { key: 'filters', label: 'Filters', icon: 'Filter', onClick: () => alert('Open global filters') },
            ]}
            overflowItems={[
              { key: 'schedule', label: 'Schedule', icon: 'Calendar', onClick: () => alert('Open scheduler') },
              { key: 'manage-datasources', label: 'Manage Data Sources', icon: 'Database', onClick: () => alert('Manage data sources') },
            ]}
            rightNode={<QuickActionToolbar context="reporting" />}
          />
          <div className="px-4 md:px-6 mt-1">
            <Breadcrumb items={breadcrumbItems} />
          </div>
        </div>
      }
    >
      {/* Main Content Area - Enhanced with Multiple Views */}
      {activeView === 'reports' && (
        <div className="grid grid-cols-12 gap-6">
          {/* Left Panel - Templates/Saved Reports */}
          <div className={`col-span-12 md:col-span-4 lg:col-span-3 transition-all duration-200`}>
            <div className="surface h-full overflow-hidden">
              <div className="flex items-center justify-between p-4 border-b border-border">
                <div className="flex items-center gap-2">
                  <Button
                    variant={leftPanelView === 'templates' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setLeftPanelView('templates')}
                    iconName="Layout"
                    iconPosition="left"
                    iconSize={16}
                  >
                    Templates
                  </Button>
                  <Button
                    variant={leftPanelView === 'saved' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setLeftPanelView('saved')}
                    iconName="BookOpen"
                    iconPosition="left"
                    iconSize={16}
                  >
                    Saved
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsLeftPanelCollapsed(!isLeftPanelCollapsed)}
                    iconName={isLeftPanelCollapsed ? "ChevronRight" : "ChevronLeft"}
                    iconSize={16}
                  />
                </div>
              </div>
              <div className="rhythm-card p-0">
                {!isLeftPanelCollapsed && (
                  <>
                    <div className="h-[600px] md:h-[calc(100vh-300px)] overflow-auto">
                      {leftPanelView === 'templates' ? (
                        <ReportTemplateLibrary
                          onSelectTemplate={handleSelectTemplate}
                          selectedTemplate={selectedTemplate}
                        />
                      ) : (
                        <SavedReportsLibrary
                          onSelectReport={handleSelectReport}
                          selectedReport={selectedReport}
                        />
                      )}
                    </div>
                  </>
                )}
                {isLeftPanelCollapsed && (
                  <div className="flex items-center justify-center py-8 text-muted-foreground">
                    <span className="text-xs uppercase tracking-wide">Collapsed</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Center Panel - Report Canvas */}
          <div className="col-span-12 md:col-span-8 lg:col-span-6">
            <div className="surface h-full">
              <div className="rhythm-card p-0">
                <ReportCanvas
                  selectedTemplate={selectedTemplate}
                  onAddChart={handleAddChart}
                  onRemoveChart={handleRemoveChart}
                  activeFilters={activeFilters}
                />
              </div>
            </div>
          </div>

          {/* Right Panel - Data Sources & Filters */}
          <div className="col-span-12 md:col-span-12 lg:col-span-3">
            <div className="surface h-full overflow-hidden">
              <div className="flex items-center justify-between p-4 border-b border-border">
                <h3 className="section-label">Data & Filters</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsRightPanelCollapsed(!isRightPanelCollapsed)}
                  iconName={isRightPanelCollapsed ? "ChevronLeft" : "ChevronRight"}
                  iconSize={16}
                />
              </div>
              <div className="rhythm-card p-0">
                {!isRightPanelCollapsed ? (
                  <div className="h-[600px] md:h-[calc(100vh-300px)] overflow-auto">
                    <DataSourcePanel
                      onApplyFilters={handleApplyFilters}
                      activeFilters={activeFilters}
                    />
                  </div>
                ) : (
                  <div className="flex items-center justify-center py-8 text-muted-foreground">
                    <span className="text-xs uppercase tracking-wide">Collapsed</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Analytics View */}
      {activeView === 'analytics' && (
        <Suspense fallback={<div className="text-xs text-muted-foreground p-4">Loading analytics…</div>}>
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <span>Advanced Filtering & Analysis</span>
                  <Badge variant="secondary">
                    {filteredData.length} records
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <AdvancedFilterDrillDown
                  data={sampleData}
                  onDataFiltered={handleDataFiltered}
                  onDrillDown={handleDrillDown}
                />
              </CardContent>
            </Card>
            <AdvancedAnalytics />
          </div>
        </Suspense>
      )}

      {/* Interactive Dashboards View */}
      {activeView === 'dashboards' && (
        <Suspense fallback={<div className="text-xs text-muted-foreground p-4">Loading dashboard…</div>}>
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Real-Time Analytics Dashboard</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <InteractiveAnalyticsDashboard 
                  dealId={null}
                  userId="demo-user"
                  embedded={true}
                />
              </CardContent>
            </Card>
          </div>
        </Suspense>
      )}

      {/* Dashboard Builder View */}
      {activeView === 'builder' && (
        <Suspense fallback={<div className="text-xs text-muted-foreground p-4">Loading builder…</div>}>
          <div className="h-[calc(100vh-200px)]">
            <InteractiveDashboardBuilder />
          </div>
        </Suspense>
      )}

      {/* Data Connectivity View */}
      {activeView === 'connectivity' && (
        <Suspense fallback={<div className="text-xs text-muted-foreground p-4">Loading data sources…</div>}>
          <DataConnectivityHub />
        </Suspense>
      )}

      {/* Export Dialog */}
      <ReportExportDialog
        report={currentReport}
        onExport={handleExportReport}
        onClose={handleCloseExportDialog}
        isOpen={exportDialogOpen}
      />
    </PageScaffold>
  );
};

export default ReportingAnalyticsHub;
