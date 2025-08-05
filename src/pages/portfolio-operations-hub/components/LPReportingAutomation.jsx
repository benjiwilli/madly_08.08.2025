/**
 * LP Reporting Automation Suite
 * Part of Portfolio Operations Hub Institutional Upgrade
 * 
 * Institutional-grade investor communication platform
 */

import React, { useState, useMemo } from 'react';
import { 
  FileText, Download, Calendar, Users, 
  ArrowUpRight, CheckCircle, Clock, Award,
  BarChart3, TrendingUp, Eye, Settings
} from 'lucide-react';

const LPReportingAutomation = ({ portfolioData, companies, formatCurrency, formatPercentage }) => {
  const [selectedReport, setSelectedReport] = useState('quarterly');
  const [selectedPeriod, setSelectedPeriod] = useState('Q3_2024');

  // Report templates and configurations
  const reportTemplates = {
    quarterly: {
      name: 'Quarterly LP Report',
      frequency: 'Quarterly',
      nextDue: '2024-10-15',
      sections: [
        'Executive Summary',
        'Portfolio Performance',
        'Investment Activity',
        'Value Creation Updates',
        'ESG Impact Report',
        'Market Commentary',
        'Financial Statements'
      ],
      recipients: 47,
      lastGenerated: '2024-07-15'
    },
    annual: {
      name: 'Annual Report',
      frequency: 'Annual',
      nextDue: '2025-03-31',
      sections: [
        'Year in Review',
        'Investment Portfolio Analysis',
        'Value Creation Case Studies',
        'ESG Impact Assessment',
        'Team & Strategy Update',
        'Audited Financial Statements',
        'Fund Performance Attribution'
      ],
      recipients: 47,
      lastGenerated: '2024-03-31'
    },
    monthly: {
      name: 'Monthly Update',
      frequency: 'Monthly',
      nextDue: '2024-09-30',
      sections: [
        'Portfolio Snapshot',
        'Recent Developments',
        'Key Metrics Dashboard',
        'Investment Pipeline',
        'Risk Monitoring'
      ],
      recipients: 23,
      lastGenerated: '2024-08-31'
    },
    adhoc: {
      name: 'Special Reports',
      frequency: 'As Needed',
      nextDue: null,
      sections: [
        'Investment Memorandum',
        'Exit Analysis',
        'Crisis Communication',
        'ESG Special Report',
        'Regulatory Filing'
      ],
      recipients: 'Variable',
      lastGenerated: '2024-08-20'
    }
  };

  // Performance metrics for reporting
  const reportingMetrics = useMemo(() => ({
    fund: {
      grossIRR: 26.8,
      netIRR: 21.4,
      grossMOIC: 3.2,
      netMOIC: 2.6,
      dpi: 1.4,
      rvpi: 1.8,
      tvpi: 3.2
    },
    benchmark: {
      peerAverage: 18.2,
      topQuartile: 23.1,
      median: 16.8,
      bottomQuartile: 12.4
    },
    distributions: {
      ytdDistributions: 285000000,
      totalDistributions: 1420000000,
      upcomingDistributions: 167000000
    }
  }), []);

  // Generated report status
  const recentReports = [
    {
      id: 'q3_2024_quarterly',
      type: 'Quarterly LP Report',
      period: 'Q3 2024',
      status: 'In Progress',
      progress: 78,
      dueDate: '2024-10-15',
      assignee: 'IR Team',
      sections: 7,
      completedSections: 5
    },
    {
      id: 'sept_2024_monthly',
      type: 'Monthly Update',
      period: 'September 2024',
      status: 'Draft Ready',
      progress: 95,
      dueDate: '2024-09-30',
      assignee: 'Portfolio Team',
      sections: 5,
      completedSections: 5
    },
    {
      id: 'esg_special_2024',
      type: 'ESG Impact Report',
      period: 'YTD 2024',
      status: 'Under Review',
      progress: 90,
      dueDate: '2024-10-01',
      assignee: 'ESG Partner',
      sections: 4,
      completedSections: 4
    }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Complete': return 'text-green-600 bg-green-100';
      case 'Draft Ready': return 'text-blue-600 bg-blue-100';
      case 'In Progress': return 'text-yellow-600 bg-yellow-100';
      case 'Under Review': return 'text-purple-600 bg-purple-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="space-y-8">
      {/* LP Reporting Overview */}
      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-8 border border-blue-200">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-blue-900">LP Reporting Automation</h2>
            <p className="text-blue-700">Institutional-grade investor communication platform</p>
          </div>
          <div className="flex items-center space-x-4">
            <select 
              value={selectedReport} 
              onChange={(e) => setSelectedReport(e.target.value)}
              className="px-4 py-2 border border-blue-300 rounded-lg bg-white text-blue-900"
            >
              <option value="quarterly">Quarterly Reports</option>
              <option value="annual">Annual Reports</option>
              <option value="monthly">Monthly Updates</option>
              <option value="adhoc">Special Reports</option>
            </select>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2">
              <FileText className="h-4 w-4" />
              <span>Generate Report</span>
            </button>
          </div>
        </div>

        {/* Report Template Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium text-gray-600">Active Reports</div>
              <FileText className="h-5 w-5 text-blue-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900">3</div>
            <div className="text-sm text-blue-600 mt-2">In production</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium text-gray-600">LP Recipients</div>
              <Users className="h-5 w-5 text-green-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900">47</div>
            <div className="text-sm text-green-600 mt-2">Institutional investors</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium text-gray-600">Automation Rate</div>
              <BarChart3 className="h-5 w-5 text-purple-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900">87%</div>
            <div className="text-sm text-purple-600 mt-2">Automated generation</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium text-gray-600">Time Saved</div>
              <Clock className="h-5 w-5 text-orange-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900">120</div>
            <div className="text-sm text-orange-600 mt-2">Hours per quarter</div>
          </div>
        </div>
      </div>

      {/* Current Report Template Details */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-900">
            {reportTemplates[selectedReport].name}
          </h3>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">
              {reportTemplates[selectedReport].frequency} • {reportTemplates[selectedReport].recipients} recipients
            </span>
            <button className="px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200">
              <Settings className="h-4 w-4 mr-1 inline" />
              Configure
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Template Sections */}
          <div className="lg:col-span-2">
            <h4 className="font-semibold text-gray-900 mb-4">Report Sections</h4>
            <div className="space-y-3">
              {reportTemplates[selectedReport].sections.map((section, index) => (
                <div key={section} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium text-blue-600">{index + 1}</span>
                    </div>
                    <span className="font-medium text-gray-900">{section}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-gray-600">Auto-generated</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Key Metrics Preview */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-4">Key Metrics Preview</h4>
            <div className="space-y-4">
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="text-sm text-green-700 mb-1">Net IRR</div>
                <div className="text-2xl font-bold text-green-900">
                  {formatPercentage(reportingMetrics.fund.netIRR / 100)}
                </div>
                <div className="text-sm text-green-600 flex items-center">
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                  +320bps vs peers
                </div>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="text-sm text-blue-700 mb-1">Net MOIC</div>
                <div className="text-2xl font-bold text-blue-900">
                  {reportingMetrics.fund.netMOIC.toFixed(1)}x
                </div>
                <div className="text-sm text-blue-600">Top quartile performance</div>
              </div>

              <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                <div className="text-sm text-purple-700 mb-1">YTD Distributions</div>
                <div className="text-2xl font-bold text-purple-900">
                  {formatCurrency(reportingMetrics.distributions.ytdDistributions)}
                </div>
                <div className="text-sm text-purple-600">To LP investors</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Report Production Status */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-900">Report Production Status</h3>
          <div className="flex items-center space-x-4">
            <select 
              value={selectedPeriod} 
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option value="Q3_2024">Q3 2024</option>
              <option value="Q2_2024">Q2 2024</option>
              <option value="Q1_2024">Q1 2024</option>
              <option value="Q4_2023">Q4 2023</option>
            </select>
          </div>
        </div>

        <div className="space-y-4">
          {recentReports.map((report) => (
            <div key={report.id} className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h4 className="text-lg font-semibold text-gray-900">{report.type}</h4>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(report.status)}`}>
                      {report.status}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm mb-2">
                    Period: {report.period} • Due: {report.dueDate} • Assignee: {report.assignee}
                  </p>
                </div>
                
                <div className="text-right">
                  <div className="text-lg font-bold text-gray-900">{report.progress}%</div>
                  <div className="text-sm text-gray-600">Complete</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <div className="text-sm text-gray-600">Progress</div>
                  <div className="flex items-center space-x-2 mt-1">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full" 
                        style={{ width: `${report.progress}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-sm text-gray-600">Sections Complete</div>
                  <div className="font-semibold text-gray-900 mt-1">
                    {report.completedSections} of {report.sections}
                  </div>
                </div>

                <div>
                  <div className="text-sm text-gray-600">Actions</div>
                  <div className="flex space-x-2 mt-1">
                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                      <Eye className="h-4 w-4 mr-1 inline" />
                      Preview
                    </button>
                    <button className="text-green-600 hover:text-green-800 text-sm font-medium">
                      <Download className="h-4 w-4 mr-1 inline" />
                      Export
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Distribution & Communication Hub */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Distribution Channels</h3>
          
          <div className="space-y-4">
            {[
              { channel: 'Secure LP Portal', status: 'Active', recipients: 47, lastUpdate: '2024-08-31' },
              { channel: 'Email Distribution', status: 'Active', recipients: 23, lastUpdate: '2024-08-31' },
              { channel: 'Data Room Access', status: 'Active', recipients: 12, lastUpdate: '2024-08-15' },
              { channel: 'API Integration', status: 'Beta', recipients: 3, lastUpdate: '2024-08-20' }
            ].map((channel, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    channel.status === 'Active' ? 'bg-green-500' : 'bg-yellow-500'
                  }`}></div>
                  <span className="font-medium text-gray-900">{channel.channel}</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900">{channel.recipients} recipients</div>
                  <div className="text-xs text-gray-600">Last: {channel.lastUpdate}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Communication Analytics</h3>
          
          <div className="space-y-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600">Report Open Rate</span>
                <span className="text-xl font-bold text-gray-900">94%</span>
              </div>
              <div className="text-sm text-gray-500">Average across all report types</div>
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600">Download Rate</span>
                <span className="text-xl font-bold text-blue-600">87%</span>
              </div>
              <div className="text-sm text-gray-500">LPs downloading full reports</div>
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600">Time to Delivery</span>
                <span className="text-xl font-bold text-green-600">2.1 days</span>
              </div>
              <div className="text-sm text-gray-500">Average from period end</div>
            </div>

            <div className="pt-4 border-t border-gray-200">
              <div className="text-sm text-gray-600 mb-2">LP Satisfaction Score</div>
              <div className="flex items-center space-x-2">
                <Award className="h-5 w-5 text-yellow-500" />
                <span className="text-2xl font-bold text-gray-900">4.8</span>
                <span className="text-gray-600">/ 5.0</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LPReportingAutomation;
