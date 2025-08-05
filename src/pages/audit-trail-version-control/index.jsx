import React, { useState, useEffect } from 'react';
import Breadcrumb from '../../components/ui/Breadcrumb';
import QuickActionToolbar from '../../components/ui/QuickActionToolbar';
import AuditLogPanel from './components/AuditLogPanel';
import DiffViewer from './components/DiffViewer';
import TimelineVisualization from './components/TimelineVisualization';
import ComplianceReporting from './components/ComplianceReporting';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import PageScaffold from '../../components/layout/PageScaffold';
import Toolbar from '../../components/layout/Toolbar';


const AuditTrailVersionControl = () => {
  const [activeTab, setActiveTab] = useState('audit-log');
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [comparisonMode, setComparisonMode] = useState('field-level');
  const [filters, setFilters] = useState({
    actionType: 'all',
    user: 'all',
    deal: 'all',
    dateRange: '30days'
  });

  // Mock audit entries data
  const mockAuditEntries = [
    {
      id: 'audit-001',
      user: 'John Partner',
      userId: 'john.partner',
      actionType: 'update',
      description: 'Updated revenue multiple from 2.5x to 2.8x in Radiance MedSpa valuation model',
      timestamp: new Date('2024-07-31T14:30:00Z'),
      dealId: 'deal-001',
      dealName: 'Radiance MedSpa',
      sessionId: 'sess_abc123',
      ipAddress: '192.168.1.100',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      affectedFields: ['Revenue Multiple', 'Enterprise Value', 'IRR Calculation']
    },
    {
      id: 'audit-002',
      user: 'Sarah VP',
      userId: 'sarah.vp',
      actionType: 'create',
      description: 'Created new financial model for Elite Wellness acquisition',
      timestamp: new Date('2024-07-31T11:15:00Z'),
      dealId: 'deal-002',
      dealName: 'Elite Wellness',
      sessionId: 'sess_def456',
      ipAddress: '192.168.1.101',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      affectedFields: ['Base Model', 'Assumptions', 'Projections']
    },
    {
      id: 'audit-003',
      user: 'Mike Analyst',
      userId: 'mike.analyst',
      actionType: 'export',
      description: 'Exported deal comparison analysis for IC presentation',
      timestamp: new Date('2024-07-31T09:45:00Z'),
      dealId: 'deal-003',
      dealName: 'Glow Aesthetics',
      sessionId: 'sess_ghi789',
      ipAddress: '192.168.1.102',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      affectedFields: []
    },
    {
      id: 'audit-004',
      user: 'Lisa Director',
      userId: 'lisa.director',
      actionType: 'approve',
      description: 'Approved final valuation model for Luxe Dermatology',
      timestamp: new Date('2024-07-30T16:20:00Z'),
      dealId: 'deal-004',
      dealName: 'Luxe Dermatology',
      sessionId: 'sess_jkl012',
      ipAddress: '192.168.1.103',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      affectedFields: ['Model Status', 'Approval Timestamp']
    },
    {
      id: 'audit-005',
      user: 'John Partner',
      userId: 'john.partner',
      actionType: 'share',
      description: 'Shared portfolio dashboard with external advisors',
      timestamp: new Date('2024-07-30T13:10:00Z'),
      dealId: null,
      dealName: null,
      sessionId: 'sess_mno345',
      ipAddress: '192.168.1.100',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      affectedFields: ['Share Permissions', 'Access Log']
    }
  ];

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/', icon: 'Home' },
    { label: 'System Controls', path: '/system-controls' },
    { label: 'Audit Trail & Version Control', path: '/audit-trail-version-control', active: true }
  ];

  const tabOptions = [
    { value: 'audit-log', label: 'Audit Log', icon: 'FileText' },
    { value: 'timeline', label: 'Timeline View', icon: 'GitBranch' },
    { value: 'compliance', label: 'Compliance Reports', icon: 'Shield' }
  ];

  const handleEntrySelect = (entry) => {
    setSelectedEntry(entry);
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleComparisonModeChange = (mode) => {
    setComparisonMode(mode);
  };

  const handleGenerateReport = (reportConfig) => {
    console.log('Generating compliance report:', reportConfig);
    // Implementation for report generation
  };

  const handleMilestoneSelect = (milestone) => {
    console.log('Selected milestone:', milestone);
    // Implementation for milestone selection
  };

  const handleExportAuditLog = () => {
    console.log('Exporting audit log with filters:', filters);
    // Implementation for audit log export
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'audit-log':
        return (
          <div className="grid grid-cols-5 gap-6 h-full">
            <div className="col-span-2">
              <AuditLogPanel
                auditEntries={mockAuditEntries}
                onEntrySelect={handleEntrySelect}
                selectedEntry={selectedEntry}
                onFilterChange={handleFilterChange}
                filters={filters}
              />
            </div>
            <div className="col-span-3">
              <DiffViewer
                selectedEntry={selectedEntry}
                comparisonMode={comparisonMode}
                onComparisonModeChange={handleComparisonModeChange}
              />
            </div>
          </div>
        );
      
      case 'timeline':
        return (
          <div className="space-y-6">
            <TimelineVisualization
              selectedDeal={filters?.deal !== 'all' ? filters?.deal : null}
              onMilestoneSelect={handleMilestoneSelect}
            />
          </div>
        );
      
      case 'compliance':
        return (
          <ComplianceReporting
            onGenerateReport={handleGenerateReport}
          />
        );
      
      default:
        return null;
    }
  };

  return (
    <PageScaffold
      header={
        <Toolbar className="z-30">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="h2">Audit Trail & Version Control</h2>
              <p className="text-sm text-muted-foreground">
                Comprehensive change tracking with immutable audit history and compliance reporting
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={handleExportAuditLog}
                iconName="Download"
                iconPosition="left"
              >
                Export Log
              </Button>
              <Button
                variant="outline"
                iconName="Settings"
                iconPosition="left"
              >
                Configure
              </Button>
              <QuickActionToolbar context="audit-trail" />
            </div>
          </div>
          <div className="mt-2">
            <Breadcrumb items={breadcrumbItems} />
          </div>
        </Toolbar>
      }
    >
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div className="bg-card border border-border rounded-xl shadow-sm">
          <div className="rhythm-card">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-foreground">2,847</div>
                <div className="text-sm text-muted-foreground">Total Audit Entries</div>
              </div>
              <div className="p-2 rounded bg-card border border-border">
                <Icon name="FileText" size={20} className="text-primary" />
              </div>
            </div>
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl shadow-sm">
          <div className="rhythm-card">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-foreground">12</div>
                <div className="text-sm text-muted-foreground">Active Users</div>
              </div>
              <div className="p-2 rounded bg-card border border-border">
                <Icon name="Users" size={20} className="text-green-600" />
              </div>
            </div>
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl shadow-sm">
          <div className="rhythm-card">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-foreground">1,523</div>
                <div className="text-sm text-muted-foreground">Data Modifications</div>
              </div>
              <div className="p-2 rounded bg-card border border-border">
                <Icon name="Edit" size={20} className="text-orange-600" />
              </div>
            </div>
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl shadow-sm">
          <div className="rhythm-card">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-green-600">98.5%</div>
                <div className="text-sm text-muted-foreground">Compliance Score</div>
              </div>
              <div className="p-2 rounded bg-card border border-border">
                <Icon name="Shield" size={20} className="text-green-600" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-card border border-border rounded-xl shadow-sm">
        <div className="rhythm-card">
          <nav className="flex gap-6">
            {tabOptions?.map((tab) => (
              <button
                key={tab?.value}
                onClick={() => setActiveTab(tab?.value)}
                className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab?.value
                    ? 'border-primary text-primary' :'border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground'
                }`}
              >
                <Icon name={tab?.icon} size={16} />
                <span>{tab?.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div className="h-[calc(100vh-420px)] mt-6">
        {renderTabContent()}
      </div>
    </PageScaffold>
  );
};

export default AuditTrailVersionControl;
