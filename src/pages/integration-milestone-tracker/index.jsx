import React, { useState, useEffect, useMemo } from 'react';
import { MetricCard, AlertRow } from '../../components/ui';
import Breadcrumb from '../../components/ui/Breadcrumb';
import QuickActionToolbar from '../../components/ui/QuickActionToolbar';
import PageToolbar from '../../components/layout/PageToolbar';
import EnhancedPortfolioCompanyList from './components/EnhancedPortfolioCompanyList';
import AdvancedMilestoneTimeline from './components/AdvancedMilestoneTimeline';
import EnhancedTaskDetailsPanel from './components/EnhancedTaskDetailsPanel';
import IntegrationDashboard from './components/IntegrationDashboard';
import Icon from '../../components/AppIcon';
import { buildDashboardInsights } from '../../utils/integration/analytics';
import { applyFilters, defaultFilterState, persistView, loadView, toCSV } from '../../utils/integration/filters';

const IntegrationMilestoneTracker = () => {
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [selectedMilestone, setSelectedMilestone] = useState(null);
  const [viewMode, setViewMode] = useState('timeline'); // timeline, dashboard
  const [filters, setFilters] = useState(() => loadView('default', defaultFilterState));
  const [savedViewKey, setSavedViewKey] = useState('default');
  const [bulkSelection, setBulkSelection] = useState(new Set());

  // Memoize static mock data to prevent re-creation on renders
  const portfolioCompanies = React.useMemo(() => ([
    {
      id: '1',
      name: 'Radiance MedSpa',
      location: 'Austin, TX',
      acquisitionDate: 'Jan 2025',
      overallStatus: 'on-track',
      completionPercentage: 75,
      integrationPhases: [
        { id: '1', name: 'Pre-Integration', status: 'completed', completedTasks: 8, totalTasks: 8 },
        { id: '2', name: 'Day 1 Readiness', status: 'completed', completedTasks: 12, totalTasks: 12 },
        { id: '3', name: 'First 100 Days', status: 'in-progress', completedTasks: 15, totalTasks: 20 },
        { id: '4', name: 'Stabilization', status: 'not-started', completedTasks: 0, totalTasks: 10 },
        { id: '5', name: 'Optimization', status: 'not-started', completedTasks: 0, totalTasks: 8 }
      ]
    },
    {
      id: '2',
      name: 'Elite Aesthetics',
      location: 'Miami, FL',
      acquisitionDate: 'Dec 2024',
      overallStatus: 'at-risk',
      completionPercentage: 60,
      integrationPhases: [
        { id: '1', name: 'Pre-Integration', status: 'completed', completedTasks: 8, totalTasks: 8 },
        { id: '2', name: 'Day 1 Readiness', status: 'completed', completedTasks: 12, totalTasks: 12 },
        { id: '3', name: 'First 100 Days', status: 'at-risk', completedTasks: 10, totalTasks: 20 },
        { id: '4', name: 'Stabilization', status: 'not-started', completedTasks: 0, totalTasks: 10 },
        { id: '5', name: 'Optimization', status: 'not-started', completedTasks: 0, totalTasks: 8 }
      ]
    },
    {
      id: '3',
      name: 'Glow Wellness Center',
      location: 'Denver, CO',
      acquisitionDate: 'Nov 2024',
      overallStatus: 'delayed',
      completionPercentage: 45,
      integrationPhases: [
        { id: '1', name: 'Pre-Integration', status: 'completed', completedTasks: 8, totalTasks: 8 },
        { id: '2', name: 'Day 1 Readiness', status: 'delayed', completedTasks: 8, totalTasks: 12 },
        { id: '3', name: 'First 100 Days', status: 'not-started', completedTasks: 0, totalTasks: 20 },
        { id: '4', name: 'Stabilization', status: 'not-started', completedTasks: 0, totalTasks: 10 },
        { id: '5', name: 'Optimization', status: 'not-started', completedTasks: 0, totalTasks: 8 }
      ]
    }
  ]), []);

  const integrationMilestones = React.useMemo(() => ([
    {
      id: '1',
      title: 'IT Systems Integration',
      description: 'Integrate POS systems, EMR, and scheduling platforms with CPP infrastructure',
      phase: 'first-100-days',
      status: 'in-progress',
      priority: 'critical',
      owner: 'Sarah Chen',
      startDate: '2025-02-01',
      endDate: '2025-03-15',
      progress: 65,
      icon: 'Server',
      companyId: '1',
      dependencies: [
        { id: 'dep1', title: 'Network Infrastructure Setup', status: 'completed', endDate: '2025-01-30' }
      ],
      tasks: [
        { id: 't1', title: 'POS System Migration', completed: true, assignee: 'Mike Johnson', dueDate: '2025-02-15', priority: 'high', description: 'Migrate existing POS data to CPP systems' },
        { id: 't2', title: 'EMR Data Synchronization', completed: true, assignee: 'Lisa Wang', dueDate: '2025-02-20', priority: 'critical', description: 'Ensure patient data integrity during migration' },
        { id: 't3', title: 'Staff Training on New Systems', completed: false, assignee: 'Sarah Chen', dueDate: '2025-03-01', priority: 'medium', description: 'Train all staff on integrated systems' },
        { id: 't4', title: 'System Performance Testing', completed: false, assignee: 'David Kim', dueDate: '2025-03-10', priority: 'high', description: 'Comprehensive testing of all integrated systems' }
      ],
      commentHistory: [
        { id: 'c1', text: 'POS migration completed successfully. No data loss reported.', author: 'Mike Johnson', timestamp: '2025-01-28T10:30:00Z' },
        { id: 'c2', text: 'EMR sync is taking longer than expected due to data format differences.', author: 'Lisa Wang', timestamp: '2025-01-29T14:15:00Z' },
        { id: 'c3', text: 'Scheduling additional training sessions for complex workflows.', author: 'Sarah Chen', timestamp: '2025-01-30T09:45:00Z' }
      ],
      documents: [
        { id: 'd1', name: 'IT Integration Plan.pdf', size: '2.4 MB', uploadDate: '2025-01-25' },
        { id: 'd2', name: 'System Architecture Diagram.png', size: '1.8 MB', uploadDate: '2025-01-26' },
        { id: 'd3', name: 'Staff Training Materials.docx', size: '3.2 MB', uploadDate: '2025-01-27' }
      ]
    },
    {
      id: '2',
      title: 'Financial Systems Consolidation',
      description: 'Integrate accounting, payroll, and financial reporting systems',
      phase: 'first-100-days',
      status: 'at-risk',
      priority: 'high',
      owner: 'Robert Martinez',
      startDate: '2025-02-15',
      endDate: '2025-04-01',
      progress: 30,
      icon: 'DollarSign',
      companyId: '1',
      dependencies: [],
      tasks: [
        { id: 't5', title: 'Chart of Accounts Mapping', completed: true, assignee: 'Robert Martinez', dueDate: '2025-02-25', priority: 'high' },
        { id: 't6', title: 'Payroll System Integration', completed: false, assignee: 'Jennifer Lee', dueDate: '2025-03-10', priority: 'critical' },
        { id: 't7', title: 'Financial Reporting Setup', completed: false, assignee: 'Robert Martinez', dueDate: '2025-03-20', priority: 'medium' },
        { id: 't8', title: 'Audit Trail Configuration', completed: false, assignee: 'Alex Thompson', dueDate: '2025-03-30', priority: 'high' }
      ],
      commentHistory: [
        { id: 'c4', text: 'Chart mapping completed. Found some discrepancies that need resolution.', author: 'Robert Martinez', timestamp: '2025-01-29T11:20:00Z' }
      ],
      documents: [
        { id: 'd4', name: 'Financial Integration Checklist.xlsx', size: '1.2 MB', uploadDate: '2025-01-28' }
      ]
    },
    {
      id: '3',
      title: 'Staff Onboarding & Training',
      description: 'Complete onboarding of existing staff and training on CPP procedures',
      phase: 'first-100-days',
      status: 'completed',
      priority: 'medium',
      owner: 'Amanda Foster',
      startDate: '2025-01-15',
      endDate: '2025-02-28',
      progress: 100,
      icon: 'Users',
      companyId: '1',
      dependencies: [],
      tasks: [
        { id: 't9', title: 'HR Documentation Review', completed: true, assignee: 'Amanda Foster', dueDate: '2025-01-25', priority: 'medium' },
        { id: 't10', title: 'Benefits Enrollment', completed: true, assignee: 'Amanda Foster', dueDate: '2025-02-05', priority: 'high' },
        { id: 't11', title: 'CPP Procedures Training', completed: true, assignee: 'Training Team', dueDate: '2025-02-15', priority: 'high' },
        { id: 't12', title: 'Performance Review Setup', completed: true, assignee: 'Amanda Foster', dueDate: '2025-02-25', priority: 'low' }
      ],
      commentHistory: [
        { id: 'c5', text: 'All staff successfully onboarded. Excellent engagement in training sessions.', author: 'Amanda Foster', timestamp: '2025-01-30T16:00:00Z' }
      ],
      documents: [
        { id: 'd5', name: 'Staff Onboarding Checklist.pdf', size: '800 KB', uploadDate: '2025-01-20' }
      ]
    },
    {
      id: '4',
      title: 'Regulatory Compliance Audit',
      description: 'Ensure all regulatory requirements are met post-acquisition',
      phase: 'stabilization',
      status: 'not-started',
      priority: 'critical',
      owner: 'Legal Team',
      startDate: '2025-03-01',
      endDate: '2025-04-15',
      progress: 0,
      icon: 'Shield',
      companyId: '1',
      dependencies: [
        { id: 'dep2', title: 'Financial Systems Consolidation', status: 'at-risk', endDate: '2025-04-01' }
      ],
      tasks: [
        { id: 't13', title: 'License Verification', completed: false, assignee: 'Legal Team', dueDate: '2025-03-15', priority: 'critical' },
        { id: 't14', title: 'HIPAA Compliance Review', completed: false, assignee: 'Compliance Officer', dueDate: '2025-03-30', priority: 'critical' },
        { id: 't15', title: 'State Regulatory Filing', completed: false, assignee: 'Legal Team', dueDate: '2025-04-10', priority: 'high' }
      ],
      commentHistory: [],
      documents: []
    }
  ]), []);

  const dashboardData = React.useMemo(() => ({
    activeIntegrations: 3,
    completedMilestones: 24,
    atRiskMilestones: 5,
    avgCompletion: 68,
    phases: [
      { id: '1', name: 'Pre-Integration', progress: 100, status: 'completed', milestones: { completed: 8, total: 8 } },
      { id: '2', name: 'Day 1 Readiness', progress: 85, status: 'on-track', milestones: { completed: 17, total: 20 } },
      { id: '3', name: 'First 100 Days', progress: 45, status: 'at-risk', milestones: { completed: 18, total: 40 } },
      { id: '4', name: 'Stabilization', progress: 15, status: 'not-started', milestones: { completed: 3, total: 20 } }
    ],
    recentActivity: [
      { id: '1', title: 'IT Systems Integration', description: 'POS migration completed successfully', timestamp: '2 hours ago', company: 'Radiance MedSpa', type: 'completed', icon: 'CheckCircle' },
      { id: '2', title: 'Financial Systems', description: 'Payroll integration delayed due to vendor issues', timestamp: '4 hours ago', company: 'Elite Aesthetics', type: 'at-risk', icon: 'AlertTriangle' },
      { id: '3', title: 'Staff Training', description: 'New training module added for compliance procedures', timestamp: '1 day ago', company: 'Glow Wellness', type: 'on-track', icon: 'Users' },
      { id: '4', title: 'Regulatory Review', description: 'HIPAA compliance audit scheduled', timestamp: '2 days ago', company: 'Radiance MedSpa', type: 'on-track', icon: 'Shield' }
    ],
    criticalPath: [
      { id: '1', title: 'EMR Data Migration', company: 'Elite Aesthetics', owner: 'Lisa Wang', dueDate: 'Feb 28', status: 'delayed', daysOverdue: 3, icon: 'Database' },
      { id: '2', title: 'License Renewal', company: 'Glow Wellness', owner: 'Legal Team', dueDate: 'Mar 5', status: 'at-risk', daysOverdue: 0, icon: 'FileText' },
      { id: '3', title: 'System Performance Testing', company: 'Radiance MedSpa', owner: 'David Kim', dueDate: 'Mar 10', status: 'on-track', daysOverdue: 0, icon: 'TestTube' }
    ]
  }), []);

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/', icon: 'Home' },
    { label: 'Portfolio Management', path: '/portfolio-management' },
    { label: 'Integration Milestone Tracker', path: '/integration-milestone-tracker', active: true }
  ];

  const handleCompanySelect = (company) => {
    setSelectedCompany(company);
    setSelectedMilestone(null);
  };

  const handleMilestoneSelect = (milestone) => {
    setSelectedMilestone(milestone);
  };

  const handleMilestoneUpdate = (milestoneId, updates) => {
    console.log('Updating milestone:', milestoneId, updates);
    // In a real app, this would update the milestone data
    // For now, we'll update the local state
    const updatedMilestones = integrationMilestones.map(m => 
      m.id === milestoneId ? { ...m, ...updates } : m
    );
    // Update the milestone in the list
    const updatedMilestone = updatedMilestones.find(m => m.id === milestoneId);
    if (updatedMilestone && selectedMilestone?.id === milestoneId) {
      setSelectedMilestone(updatedMilestone);
    }
  };

  const handleTaskUpdate = (taskId, updates) => {
    console.log('Updating task:', taskId, updates);
    // In a real app, this would update the task data
  };

  const handleCommentAdd = (comment) => {
    console.log('Adding comment:', comment);
    // In a real app, this would add the comment to the milestone
  };

  // Derive computed insights for toolbar chip and dashboard with proper deps
  const computedInsights = useMemo(() => buildDashboardInsights({ companies: portfolioCompanies, milestones: integrationMilestones, dashboardData }), [portfolioCompanies, integrationMilestones, dashboardData]);

  // Persist filters when changed
  useEffect(() => { persistView(savedViewKey, filters); }, [filters, savedViewKey]);

  // Support filtering by company + advanced filters
  const companyMilestones = selectedCompany 
    ? integrationMilestones?.filter(m => m?.companyId === selectedCompany?.id)
    : integrationMilestones;

  const filteredMilestones = useMemo(() => applyFilters(companyMilestones, filters), [companyMilestones, filters]);

  const exportMilestonesCSV = () => {
    const rows = filteredMilestones.map(m => ({ id: m.id, title: m.title, companyId: m.companyId, phase: m.phase, status: m.status, priority: m.priority, owner: m.owner, startDate: m.startDate, endDate: m.endDate, progress: m.progress }));
    const csv = toCSV(rows, ['id','title','companyId','phase','status','priority','owner','startDate','endDate','progress']);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'integration_milestones.csv'; a.click(); URL.revokeObjectURL(url);
  };

  const toggleSelectAll = (checked) => {
    const next = new Set(checked ? filteredMilestones.map(m => m.id) : []);
    setBulkSelection(next);
  };
  const toggleSelect = (id) => {
    const next = new Set(bulkSelection);
    next.has(id) ? next.delete(id) : next.add(id);
    setBulkSelection(next);
  };

  const runBulkAction = (action) => {
    if (!bulkSelection.size) return;
    const ids = [...bulkSelection];
    switch (action) {
      case 'assign':
        console.log('Bulk assign placeholder for', ids);
        break;
      case 'status-completed':
        ids.forEach(id => handleMilestoneUpdate(id, { status: 'completed', progress: 100 }));
        break;
      case 'shift-1w': {
        ids.forEach(id => {
          const m = integrationMilestones.find(x => x.id === id);
          if (!m?.startDate || !m?.endDate) return;
          const addDays = (d, n) => new Date(new Date(d).getTime() + n*86400000).toISOString().slice(0,10);
          handleMilestoneUpdate(id, { startDate: addDays(m.startDate, 7), endDate: addDays(m.endDate, 7) });
        });
        break;
      }
      default:
        console.log('Unknown bulk action', action);
    }
  };

  // Saved views helpers
  const saveCurrentView = () => { persistView(savedViewKey, filters); };
  const loadSavedView = (key) => { setSavedViewKey(key); setFilters(loadView(key, defaultFilterState)); };

  // Auto-select first company on load and when list changes
  useEffect(() => {
    if (portfolioCompanies?.length > 0 && !selectedCompany) {
      setSelectedCompany(portfolioCompanies?.[0]);
    }
  }, [portfolioCompanies, selectedCompany]);

  return (
    <div className="min-h-screen bg-background">
      <div className="p-6">
        <div className="mb-4">
          <Breadcrumb items={breadcrumbItems} />
        </div>

        <PageToolbar
          title="Integration Milestone Tracker"
          primaryActions={[
            { key: 'add', label: 'Add Milestone', icon: 'Plus', onClick: () => console.log('Add Milestone') },
            { key: 'export', label: 'Export CSV', icon: 'Download', onClick: exportMilestonesCSV },
          ]}
          secondaryActions={[
            { key: 'bulk-assign', label: 'Bulk: Assign', icon: 'UserPlus', onClick: () => runBulkAction('assign'), disabled: !bulkSelection.size },
            { key: 'bulk-complete', label: 'Bulk: Mark Complete', icon: 'CheckCircle2', onClick: () => runBulkAction('status-completed'), disabled: !bulkSelection.size },
            { key: 'bulk-shift', label: 'Bulk: Shift +1w', icon: 'CalendarPlus', onClick: () => runBulkAction('shift-1w'), disabled: !bulkSelection.size },
            {
              key: 'status',
              label: viewMode === 'timeline' ? 'Status: Timeline' : 'Status: Dashboard',
              icon: viewMode === 'timeline' ? 'Calendar' : 'BarChart3',
              onClick: () => setViewMode((m) => (m === 'timeline' ? 'dashboard' : 'timeline')),
            },
          ]}
          overflowItems={[
            { key: 'filter-owner', label: 'Filter: Owner…', icon: 'User', onClick: () => console.log('Filter Owner') },
            { key: 'filter-dates', label: 'Filter: Date Range…', icon: 'CalendarRange', onClick: () => console.log('Filter Dates') },
            { key: 'save-view', label: `Save View (${savedViewKey})`, icon: 'Save', onClick: saveCurrentView },
            { key: 'load-default', label: 'Load View: default', icon: 'FolderOpen', onClick: () => loadSavedView('default') },
            { key: 'clear-filters', label: 'Clear Filters', icon: 'XCircle', onClick: () => setFilters(defaultFilterState) },
          ]}
          rightNode={
            <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-card border border-border rounded">
              <Icon name="Brain" size={14} className="text-primary" />
              <span className="text-sm text-foreground">
                {computedInsights?.riskLevel === 'high'
                  ? 'High Risk Detected'
                  : computedInsights?.riskLevel === 'medium'
                  ? 'Medium Risk Alert'
                  : 'All Systems Normal'}
              </span>
            </div>
          }
          className="rounded-md"
        />

        {viewMode === 'dashboard' ? (
          <div className="surface rounded-lg p-6">
            {/* KPI band */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <MetricCard label="Active Integrations" value={String(dashboardData.activeIntegrations)} />
              <MetricCard label="Completed Milestones" value={String(dashboardData.completedMilestones)} />
              <MetricCard label="At-Risk" value={String(dashboardData.atRiskMilestones)} />
              <MetricCard label="Avg Completion" value={`${dashboardData.avgCompletion}%`} />
            </div>
            {/* Recent Activity as AlertRow */}
            <div className="mb-6">
              <div className="text-sm font-semibold mb-2">Recent Activity</div>
              <div className="space-y-2">
                {dashboardData.recentActivity.map((a) => (
                  <AlertRow key={a.id} color={a.type === 'completed' ? 'success' : a.type === 'at-risk' ? 'warning' : 'info'} title={`${a.title} — ${a.company}`} meta={a.description} />
                ))}
              </div>
            </div>
            <IntegrationDashboard dashboardData={dashboardData} />
          </div>
        ) : (
          <div className="grid grid-cols-12 gap-6 h-[calc(100vh-200px)]">
            {/* Filters */}
            <div className="col-span-12 xl:col-span-2">
              <div className="surface h-full p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="font-medium">Filters</div>
                  <button className="text-xs text-primary" onClick={() => setFilters(defaultFilterState)}>Reset</button>
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">Search</label>
                  <input className="input" placeholder="Find milestones" value={filters.text}
                    onChange={(e)=> setFilters(f => ({...f, text: e.target.value}))} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">Status</label>
                  <div className="flex flex-wrap gap-2">
                    {['not-started','in-progress','at-risk','delayed','completed'].map(s => (
                      <button key={s} onClick={() => setFilters(f=> ({...f, status: f.status.includes(s) ? f.status.filter(x=>x!==s) : [...f.status, s]}))}
                        className={`badge ${filters.status.includes(s)?'badge-primary':''}`}>{s}</button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">Priority</label>
                  <div className="flex flex-wrap gap-2">
                    {['low','medium','high','critical'].map(p => (
                      <button key={p} onClick={() => setFilters(f=> ({...f, priority: f.priority.includes(p) ? f.priority.filter(x=>x!==p) : [...f.priority, p]}))}
                        className={`badge ${filters.priority.includes(p)?'badge-primary':''}`}>{p}</button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">Owner</label>
                  <input className="input" placeholder="Owner name" value={(filters.owner[0]||'')}
                    onChange={(e)=> setFilters(f => ({...f, owner: e.target.value ? [e.target.value] : []}))} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">Phase</label>
                  <div className="flex flex-wrap gap-2">
                    {['pre-integration','day-1','first-100-days','stabilization','optimization'].map(p => (
                      <button key={p} onClick={() => setFilters(f=> ({...f, phase: f.phase.includes(p) ? f.phase.filter(x=>x!==p) : [...f.phase, p]}))}
                        className={`badge ${filters.phase.includes(p)?'badge-primary':''}`}>{p}</button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">Tags</label>
                  <input className="input" placeholder="tag1, tag2" value={(filters.tags||[]).join(', ')}
                    onChange={(e)=> setFilters(f => ({...f, tags: e.target.value.split(',').map(s=>s.trim()).filter(Boolean)}))} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-muted-foreground">Due From</label>
                    <input type="date" className="input" value={filters.dateRange?.from || ''}
                      onChange={(e)=> setFilters(f => ({...f, dateRange: { ...(f.dateRange||{}), from: e.target.value || null }}))} />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground">Due To</label>
                    <input type="date" className="input" value={filters.dateRange?.to || ''}
                      onChange={(e)=> setFilters(f => ({...f, dateRange: { ...(f.dateRange||{}), to: e.target.value || null }}))} />
                  </div>
                </div>
              </div>
            </div>

            {/* Company List */}
            <div className="col-span-12 xl:col-span-3">
              <div className="surface h-full">
                <EnhancedPortfolioCompanyList
                  companies={portfolioCompanies}
                  selectedCompany={selectedCompany}
                  onCompanySelect={handleCompanySelect}
                />
              </div>
            </div>

            {/* Timeline */}
            <div className="col-span-12 xl:col-span-5">
              <div className="surface h-full">
                <AdvancedMilestoneTimeline
                  milestones={filteredMilestones}
                  selectedCompany={selectedCompany}
                  onMilestoneSelect={handleMilestoneSelect}
                  onMilestoneUpdate={handleMilestoneUpdate}
                  selectedMilestone={selectedMilestone}
                  selection={bulkSelection}
                  onToggleSelect={toggleSelect}
                  onToggleSelectAll={toggleSelectAll}
                />
              </div>
            </div>

            {/* Details */}
            <div className="col-span-12 xl:col-span-2">
              <div className="surface-elevated h-full">
                <EnhancedTaskDetailsPanel
                  selectedMilestone={selectedMilestone}
                  onTaskUpdate={handleTaskUpdate}
                  onCommentAdd={handleCommentAdd}
                  onMilestoneUpdate={handleMilestoneUpdate}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      <QuickActionToolbar context="integration" />
    </div>
  );
};

export default IntegrationMilestoneTracker;
