import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  Send,
  Calendar,
  Users,
  CheckCircle,
  Clock,
  AlertTriangle,
  Plus,
  Eye,
  Edit,
  Trash2
} from 'lucide-react';
import Button from '../../../components/ui/Button';

/**
 * Quarterly Reporting Component
 * Generate and manage quarterly investor reports
 */

const QuarterlyReporting = ({ reports, investors }) => {
  const [selectedReport, setSelectedReport] = useState(null);
  const [isCreating, setIsCreating] = useState(false);

  const getStatusColor = (status) => {
    switch (status) {
      case 'sent':
        return 'bg-success/10 text-green-800';
      case 'draft':
        return 'bg-warning/10 text-yellow-800';
      case 'in_progress':
        return 'bg-primary/10 text-blue-800';
      default:
        return 'bg-muted text-foreground';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'sent':
        return <CheckCircle size={16} className="text-success" />;
      case 'draft':
        return <Clock size={16} className="text-warning" />;
      case 'in_progress':
        return <Clock size={16} className="text-primary" />;
      default:
        return <AlertTriangle size={16} className="text-muted-foreground" />;
    }
  };

  const renderCreateReportModal = () => {
    if (!isCreating) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-border">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-foreground">Create New Report</h2>
              <Button
                variant="ghost"
                iconName="X"
                onClick={() => setIsCreating(false)}
              />
            </div>
          </div>

          <div className="p-6">
            <form className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Report Period
                </label>
                <select className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent">
                  <option value="Q1_2025">Q1 2025</option>
                  <option value="Q2_2025">Q2 2025</option>
                  <option value="Q3_2025">Q3 2025</option>
                  <option value="Q4_2025">Q4 2025</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Report Type
                </label>
                <select className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent">
                  <option value="quarterly">Quarterly Report</option>
                  <option value="annual">Annual Report</option>
                  <option value="special">Special Update</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Template
                </label>
                <select className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent">
                  <option value="standard">Standard Quarterly Template</option>
                  <option value="detailed">Detailed Performance Template</option>
                  <option value="summary">Executive Summary Template</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Recipients
                </label>
                <div className="space-y-2 max-h-32 overflow-y-auto border border-border rounded-lg p-3">
                  {investors.map(investor => (
                    <label key={investor.id} className="flex items-center space-x-2">
                      <input 
                        type="checkbox" 
                        defaultChecked 
                        className="rounded border-border text-primary focus:ring-primary"
                      />
                      <span className="text-sm text-foreground">{investor.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-border">
                <Button 
                  variant="outline" 
                  onClick={() => setIsCreating(false)}
                >
                  Cancel
                </Button>
                <Button>
                  Create Report
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Quarterly Reports</h2>
            <p className="text-muted-foreground mt-1">Generate and manage investor reporting</p>
          </div>
          <div className="flex items-center space-x-3 mt-4 lg:mt-0">
            <Button variant="outline" iconName="Download">
              Export All
            </Button>
            <Button 
              iconName="Plus"
              onClick={() => setIsCreating(true)}
            >
              New Report
            </Button>
          </div>
        </div>
      </div>

      {/* Report Templates */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Quick Start Templates</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 border border-border rounded-lg hover:border-primary transition-colors cursor-pointer">
            <FileText className="text-primary mb-3" size={24} />
            <h4 className="font-medium text-foreground mb-2">Standard Quarterly</h4>
            <p className="text-sm text-muted-foreground mb-3">Comprehensive quarterly performance report with all standard metrics</p>
            <Button size="sm" variant="outline" className="w-full">
              Use Template
            </Button>
          </div>
          <div className="p-4 border border-border rounded-lg hover:border-primary transition-colors cursor-pointer">
            <FileText className="text-success mb-3" size={24} />
            <h4 className="font-medium text-foreground mb-2">Annual Summary</h4>
            <p className="text-sm text-muted-foreground mb-3">Year-end comprehensive report with full portfolio analysis</p>
            <Button size="sm" variant="outline" className="w-full">
              Use Template
            </Button>
          </div>
          <div className="p-4 border border-border rounded-lg hover:border-primary transition-colors cursor-pointer">
            <FileText className="text-primary mb-3" size={24} />
            <h4 className="font-medium text-foreground mb-2">Executive Brief</h4>
            <p className="text-sm text-muted-foreground mb-3">Concise executive summary for board and key stakeholders</p>
            <Button size="sm" variant="outline" className="w-full">
              Use Template
            </Button>
          </div>
        </div>
      </div>

      {/* Reports List */}
      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="p-6 border-b border-border">
          <h3 className="text-lg font-semibold text-foreground">Recent Reports</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {reports.map((report) => (
            <div key={report.id} className="p-6 hover:bg-muted/50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <FileText className="text-primary" size={20} />
                    <div>
                      <h4 className="text-lg font-medium text-foreground">{report.quarter} Report</h4>
                      <div className="flex items-center space-x-4 mt-1">
                        <span className="text-sm text-muted-foreground">Type: {report.type}</span>
                        <span className="text-sm text-muted-foreground">Size: {report.size}</span>
                        <span className="text-sm text-muted-foreground">Recipients: {report.recipients}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(report.status)}
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                      {report.status}
                    </span>
                  </div>
                  
                  <div className="text-sm text-muted-foreground">
                    {report.status === 'sent' ? (
                      <div>
                        <div>Sent: {report.date_sent}</div>
                      </div>
                    ) : (
                      <div>Generated: {report.date_sent || 'Not sent'}</div>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    <Button size="sm" variant="outline" iconName="Eye">
                      Preview
                    </Button>
                    <Button size="sm" variant="outline" iconName="Download">
                      Download
                    </Button>
                    {report.status === 'draft' && (
                      <Button size="sm" iconName="Send">
                        Send
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Reporting Calendar */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Reporting Calendar</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-primary/5 rounded-lg">
            <Calendar className="text-primary mb-2" size={24} />
            <h4 className="font-medium text-blue-900">Q1 2025</h4>
            <p className="text-sm text-primary">Due: April 15, 2025</p>
            <p className="text-xs text-primary mt-1">45 days remaining</p>
          </div>
          <div className="p-4 bg-success/5 rounded-lg">
            <Calendar className="text-success mb-2" size={24} />
            <h4 className="font-medium text-green-900">Q2 2025</h4>
            <p className="text-sm text-success">Due: July 15, 2025</p>
            <p className="text-xs text-success mt-1">135 days remaining</p>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg">
            <Calendar className="text-primary mb-2" size={24} />
            <h4 className="font-medium text-purple-900">Q3 2025</h4>
            <p className="text-sm text-purple-700">Due: October 15, 2025</p>
            <p className="text-xs text-primary mt-1">225 days remaining</p>
          </div>
          <div className="p-4 bg-orange-50 rounded-lg">
            <Calendar className="text-warning mb-2" size={24} />
            <h4 className="font-medium text-orange-900">Annual 2025</h4>
            <p className="text-sm text-orange-700">Due: March 31, 2026</p>
            <p className="text-xs text-warning mt-1">365 days remaining</p>
          </div>
        </div>
      </div>

      {/* Create Report Modal */}
      {renderCreateReportModal()}

      {/* Empty State */}
      {reports.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-border p-12 text-center">
          <FileText size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No reports yet</h3>
          <p className="text-muted-foreground mb-6">
            Create your first quarterly report to get started with investor communications.
          </p>
          <Button 
            iconName="Plus"
            onClick={() => setIsCreating(true)}
          >
            Create First Report
          </Button>
        </div>
      )}
    </div>
  );
};

export default QuarterlyReporting;
