/**
 * LP Reporting Component
 * Generate and manage limited partner reports
 */

import React, { useState } from 'react';
import {
  FileText,
  Download,
  Send,
  Eye,
  Plus,
  Search
} from 'lucide-react';

const LPReporting = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPeriod, setFilterPeriod] = useState('all');

  const reports = [
    {
      id: 'rpt_001',
      name: 'Q4 2024 Quarterly Report',
      type: 'Quarterly',
      period: 'Q4 2024',
      status: 'sent',
      date_generated: '2025-01-15',
      date_sent: '2025-01-16',
      lp_count: 24,
      file_size: '2.3 MB'
    },
    {
      id: 'rpt_002',
      name: 'Annual Report 2024',
      type: 'Annual',
      period: '2024',
      status: 'draft',
      date_generated: '2025-01-20',
      date_sent: null,
      lp_count: 24,
      file_size: '5.8 MB'
    },
    {
      id: 'rpt_003',
      name: 'Q3 2024 Quarterly Report',
      type: 'Quarterly',
      period: 'Q3 2024',
      status: 'sent',
      date_generated: '2024-10-15',
      date_sent: '2024-10-16',
      lp_count: 24,
      file_size: '2.1 MB'
    }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'sent': return 'bg-success/10 text-green-800';
      case 'draft': return 'bg-warning/10 text-yellow-800';
      case 'scheduled': return 'bg-primary/10 text-blue-800';
      default: return 'bg-muted text-foreground';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search reports..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <select
              value={filterPeriod}
              onChange={(e) => setFilterPeriod(e.target.value)}
              className="px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Periods</option>
              <option value="quarterly">Quarterly</option>
              <option value="annual">Annual</option>
            </select>
          </div>
          <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <Plus size={20} className="mr-2" />
            Generate Report
          </button>
        </div>
      </div>

      {/* Reports List */}
      <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h3 className="text-lg font-semibold text-foreground">LP Reports</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {reports.map((report) => (
            <div key={report.id} className="p-6 hover:bg-muted/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <FileText size={24} className="text-primary" />
                  </div>
                  <div>
                    <h4 className="text-lg font-medium text-foreground">{report.name}</h4>
                    <div className="flex items-center space-x-4 mt-1">
                      <span className="text-sm text-muted-foreground">{report.period}</span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                        {report.status}
                      </span>
                      <span className="text-sm text-muted-foreground">{report.lp_count} LPs</span>
                      <span className="text-sm text-muted-foreground">{report.file_size}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      Generated: {report.date_generated}
                      {report.date_sent && ` • Sent: ${report.date_sent}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="p-2 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted">
                    <Eye size={20} />
                  </button>
                  <button className="p-2 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted">
                    <Download size={20} />
                  </button>
                  {report.status === 'draft' && (
                    <button className="p-2 text-primary hover:text-blue-900 rounded-lg hover:bg-primary/10">
                      <Send size={20} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Coming Soon */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-8 text-center">
        <FileText size={48} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold text-foreground mb-2">Advanced LP Reporting</h3>
        <p className="text-muted-foreground">Automated K-1 generation, performance attribution, and custom report builder coming soon.</p>
      </div>
    </div>
  );
};

export default LPReporting;
