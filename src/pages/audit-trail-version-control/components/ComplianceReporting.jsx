import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';


const ComplianceReporting = ({ onGenerateReport }) => {
  const [reportConfig, setReportConfig] = useState({
    type: 'soc2',
    dateRange: '30days',
    includeUserActivity: true,
    includeDataChanges: true,
    includeAccessLogs: true,
    format: 'pdf'
  });

  const reportTypeOptions = [
    { value: 'soc2', label: 'SOC 2 Compliance Report' },
    { value: 'audit', label: 'Internal Audit Report' },
    { value: 'regulatory', label: 'Regulatory Compliance' },
    { value: 'security', label: 'Security Assessment' },
    { value: 'custom', label: 'Custom Report' }
  ];

  const dateRangeOptions = [
    { value: '7days', label: 'Last 7 Days' },
    { value: '30days', label: 'Last 30 Days' },
    { value: '90days', label: 'Last 90 Days' },
    { value: '1year', label: 'Last Year' },
    { value: 'custom', label: 'Custom Range' }
  ];

  const formatOptions = [
    { value: 'pdf', label: 'PDF Document' },
    { value: 'excel', label: 'Excel Spreadsheet' },
    { value: 'csv', label: 'CSV Export' },
    { value: 'json', label: 'JSON Data' }
  ];

  const mockReportStats = {
    totalAuditEntries: 2847,
    uniqueUsers: 12,
    dataModifications: 1523,
    accessEvents: 3891,
    securityIncidents: 0,
    complianceScore: 98.5
  };

  const mockRecentReports = [
    {
      id: 'rpt-001',
      name: 'SOC 2 Q1 2024 Report',
      type: 'SOC 2 Compliance',
      generatedBy: 'John Partner',
      generatedAt: '2024-03-31T23:59:00Z',
      status: 'completed',
      downloadUrl: '#'
    },
    {
      id: 'rpt-002',
      name: 'Internal Audit - March',
      type: 'Internal Audit',
      generatedBy: 'Sarah VP',
      generatedAt: '2024-03-15T14:30:00Z',
      status: 'completed',
      downloadUrl: '#'
    },
    {
      id: 'rpt-003',
      name: 'Security Assessment Q1',
      type: 'Security Assessment',
      generatedBy: 'Lisa Director',
      generatedAt: '2024-02-28T16:45:00Z',
      status: 'completed',
      downloadUrl: '#'
    }
  ];

  const handleConfigChange = (field, value) => {
    setReportConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleGenerateReport = () => {
    console.log('Generating report with config:', reportConfig);
    if (onGenerateReport) {
      onGenerateReport(reportConfig);
    }
  };

  const getStatusColor = (status) => {
    const colorMap = {
      completed: 'text-success bg-success/10',
      processing: 'text-primary bg-primary/10',
      failed: 'text-destructive bg-destructive/10'
    };
    return colorMap?.[status] || 'text-muted-foreground bg-muted';
  };

  return (
    <div className="space-y-6">
      {/* Report Configuration */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Generate Compliance Report</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <Select
            label="Report Type"
            options={reportTypeOptions}
            value={reportConfig?.type}
            onChange={(value) => handleConfigChange('type', value)}
          />
          
          <Select
            label="Date Range"
            options={dateRangeOptions}
            value={reportConfig?.dateRange}
            onChange={(value) => handleConfigChange('dateRange', value)}
          />
          
          <Select
            label="Export Format"
            options={formatOptions}
            value={reportConfig?.format}
            onChange={(value) => handleConfigChange('format', value)}
          />
          
          <div className="space-y-3">
            <label className="text-sm font-medium text-foreground">Include Sections</label>
            <div className="space-y-2">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={reportConfig?.includeUserActivity}
                  onChange={(e) => handleConfigChange('includeUserActivity', e?.target?.checked)}
                  className="rounded border-border"
                />
                <span className="text-sm text-foreground">User Activity Logs</span>
              </label>
              
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={reportConfig?.includeDataChanges}
                  onChange={(e) => handleConfigChange('includeDataChanges', e?.target?.checked)}
                  className="rounded border-border"
                />
                <span className="text-sm text-foreground">Data Modifications</span>
              </label>
              
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={reportConfig?.includeAccessLogs}
                  onChange={(e) => handleConfigChange('includeAccessLogs', e?.target?.checked)}
                  className="rounded border-border"
                />
                <span className="text-sm text-foreground">Access Control Logs</span>
              </label>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Report will include {mockReportStats?.totalAuditEntries?.toLocaleString()} audit entries
          </div>
          
          <Button
            variant="default"
            onClick={handleGenerateReport}
            iconName="FileText"
            iconPosition="left"
          >
            Generate Report
          </Button>
        </div>
      </div>
      {/* Compliance Overview */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Compliance Overview</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          <div className="text-center p-4 bg-muted/50 rounded-lg">
            <div className="text-2xl font-bold text-foreground">{mockReportStats?.totalAuditEntries?.toLocaleString()}</div>
            <div className="text-sm text-muted-foreground">Total Audit Entries</div>
          </div>
          
          <div className="text-center p-4 bg-muted/50 rounded-lg">
            <div className="text-2xl font-bold text-foreground">{mockReportStats?.uniqueUsers}</div>
            <div className="text-sm text-muted-foreground">Active Users</div>
          </div>
          
          <div className="text-center p-4 bg-muted/50 rounded-lg">
            <div className="text-2xl font-bold text-foreground">{mockReportStats?.securityIncidents}</div>
            <div className="text-sm text-muted-foreground">Security Incidents</div>
          </div>
          
          <div className="text-center p-4 bg-muted/50 rounded-lg">
            <div className="text-2xl font-bold text-foreground">{mockReportStats?.dataModifications?.toLocaleString()}</div>
            <div className="text-sm text-muted-foreground">Data Modifications</div>
          </div>
          
          <div className="text-center p-4 bg-muted/50 rounded-lg">
            <div className="text-2xl font-bold text-foreground">{mockReportStats?.accessEvents?.toLocaleString()}</div>
            <div className="text-sm text-muted-foreground">Access Events</div>
          </div>
          
          <div className="text-center p-4 bg-success/5 border border-success/20 rounded-lg">
            <div className="text-2xl font-bold text-success">{mockReportStats?.complianceScore}%</div>
            <div className="text-sm text-success">Compliance Score</div>
          </div>
        </div>

        <div className="flex items-center space-x-2 text-sm">
          <Icon name="Shield" size={16} className="text-success" />
          <span className="text-success font-medium">SOC 2 Compliant</span>
          <span className="text-muted-foreground">• Last assessment: March 2024</span>
        </div>
      </div>
      {/* Recent Reports */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">Recent Reports</h3>
          <Button variant="outline" size="sm" iconName="Archive">
            View All
          </Button>
        </div>
        
        <div className="space-y-3">
          {mockRecentReports?.map((report) => (
            <div key={report?.id} className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-primary/10 rounded">
                  <Icon name="FileText" size={16} className="text-primary" />
                </div>
                
                <div>
                  <div className="font-medium text-foreground">{report?.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {report?.type} • Generated by {report?.generatedBy}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(report.generatedAt)?.toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-1 text-xs font-medium rounded ${getStatusColor(report?.status)}`}>
                  {report?.status}
                </span>
                
                <Button variant="ghost" size="sm" iconName="Download" iconSize={14} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ComplianceReporting;