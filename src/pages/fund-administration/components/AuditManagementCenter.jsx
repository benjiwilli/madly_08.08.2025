/**
 * Audit Management Center
 * Institutional-grade audit preparation and documentation management system
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Search,
  Calendar,
  CheckCircle,
  AlertTriangle,
  Clock,
  Download,
  Upload,
  Eye,
  Edit,
  Plus,
  Shield,
  Users,
  TrendingUp,
  Database,
  Settings,
  Filter,
  Target,
  Bookmark
} from 'lucide-react';

const AuditManagementCenter = () => {
  const [activeView, setActiveView] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Mock audit data
  const auditPrograms = [
    {
      id: 'ap_001',
      name: '2024 Annual Financial Audit',
      auditor: 'PwC',
      type: 'Financial',
      status: 'in_progress',
      startDate: '2024-11-01',
      targetDate: '2025-03-31',
      completion: 65,
      leadPartner: 'Sarah Johnson',
      riskRating: 'Medium',
      priority: 'High',
      documentsRequired: 45,
      documentsSubmitted: 29
    },
    {
      id: 'ap_002',
      name: 'Regulatory Compliance Review',
      auditor: 'Deloitte',
      type: 'Compliance',
      status: 'planning',
      startDate: '2025-02-01',
      targetDate: '2025-05-15',
      completion: 15,
      leadPartner: 'Michael Chen',
      riskRating: 'High',
      priority: 'Critical',
      documentsRequired: 38,
      documentsSubmitted: 6
    },
    {
      id: 'ap_003',
      name: 'Fund Valuation Procedures',
      auditor: 'EY',
      type: 'Valuation',
      status: 'completed',
      startDate: '2024-06-01',
      targetDate: '2024-09-30',
      completion: 100,
      leadPartner: 'David Rodriguez',
      riskRating: 'Low',
      priority: 'Medium',
      documentsRequired: 32,
      documentsSubmitted: 32
    },
    {
      id: 'ap_004',
      name: 'SOC 1 Type II Examination',
      auditor: 'KPMG',
      type: 'Controls',
      status: 'scheduled',
      startDate: '2025-04-01',
      targetDate: '2025-07-31',
      completion: 0,
      leadPartner: 'Lisa Wang',
      riskRating: 'Medium',
      priority: 'High',
      documentsRequired: 28,
      documentsSubmitted: 0
    }
  ];

  const documentCategories = [
    {
      id: 'cat_001',
      name: 'Financial Statements',
      description: 'Audited and unaudited financial statements',
      documentsCount: 12,
      completionRate: 85,
      lastUpdated: '2024-12-30',
      subcategories: ['Balance Sheet', 'Income Statement', 'Cash Flow', 'Notes']
    },
    {
      id: 'cat_002',
      name: 'Investment Documentation',
      description: 'Portfolio company records and valuations',
      documentsCount: 28,
      completionRate: 72,
      lastUpdated: '2024-12-28',
      subcategories: ['Valuations', 'Investment Agreements', 'Board Materials', 'Exit Documents']
    },
    {
      id: 'cat_003',
      name: 'Legal & Compliance',
      description: 'Legal agreements and regulatory filings',
      documentsCount: 15,
      completionRate: 90,
      lastUpdated: '2024-12-29',
      subcategories: ['Fund Documents', 'Side Letters', 'Regulatory Filings', 'Legal Opinions']
    },
    {
      id: 'cat_004',
      name: 'Internal Controls',
      description: 'Policies, procedures, and control documentation',
      documentsCount: 22,
      completionRate: 95,
      lastUpdated: '2025-01-02',
      subcategories: ['Policies', 'Procedures', 'Testing Results', 'Risk Assessments']
    }
  ];

  const auditFindings = [
    {
      id: 'af_001',
      finding: 'Valuation documentation timing',
      severity: 'Medium',
      category: 'Valuation',
      description: 'Board resolution dates should precede quarter-end valuation dates by minimum 5 business days',
      status: 'open',
      assignee: 'Finance Team',
      dueDate: '2025-02-15',
      remediation: 'Update board meeting schedule and documentation timeline'
    },
    {
      id: 'af_002',
      finding: 'Cash reconciliation controls',
      severity: 'Low',
      category: 'Controls',
      description: 'Monthly cash reconciliations require secondary review documentation',
      status: 'in_progress',
      assignee: 'Operations',
      dueDate: '2025-01-31',
      remediation: 'Implement dual-signature cash reconciliation process'
    },
    {
      id: 'af_003',
      finding: 'LP capital call documentation',
      severity: 'High',
      category: 'Documentation',
      description: 'Capital call notices lack detailed fund expense breakdowns as required by LPA',
      status: 'resolved',
      assignee: 'Legal Team',
      dueDate: '2024-12-31',
      remediation: 'Enhanced capital call template with expense detail requirements'
    }
  ];

  const views = [
    { id: 'overview', label: 'Audit Overview', icon: Target },
    { id: 'programs', label: 'Audit Programs', icon: Calendar },
    { id: 'documentation', label: 'Documentation', icon: FileText },
    { id: 'findings', label: 'Findings & Issues', icon: AlertTriangle },
    { id: 'analytics', label: 'Audit Analytics', icon: TrendingUp }
  ];

  const formatPercent = (value) => `${value}%`;

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'planning': return 'bg-yellow-100 text-yellow-800';
      case 'scheduled': return 'bg-gray-100 text-gray-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'High': return 'bg-red-100 text-red-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return CheckCircle;
      case 'in_progress': return Clock;
      case 'planning': return Calendar;
      case 'scheduled': return Calendar;
      case 'overdue': return AlertTriangle;
      default: return Clock;
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Audits</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {auditPrograms.filter(a => a.status === 'in_progress').length}
              </p>
              <p className="text-sm text-blue-600 mt-2">2 in progress</p>
            </div>
            <div className="p-3 rounded-lg bg-blue-100 text-blue-600">
              <Calendar size={24} />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Documents Ready</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {documentCategories.reduce((sum, cat) => sum + cat.documentsCount, 0)}
              </p>
              <p className="text-sm text-green-600 mt-2">
                {Math.round(documentCategories.reduce((sum, cat) => sum + (cat.completionRate * cat.documentsCount), 0) / 
                documentCategories.reduce((sum, cat) => sum + cat.documentsCount, 0))}% complete
              </p>
            </div>
            <div className="p-3 rounded-lg bg-green-100 text-green-600">
              <FileText size={24} />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Open Findings</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {auditFindings.filter(f => f.status !== 'resolved').length}
              </p>
              <p className="text-sm text-red-600 mt-2">1 high priority</p>
            </div>
            <div className="p-3 rounded-lg bg-red-100 text-red-600">
              <AlertTriangle size={24} />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Auditors</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">4</p>
              <p className="text-sm text-purple-600 mt-2">Big 4 firms</p>
            </div>
            <div className="p-3 rounded-lg bg-purple-100 text-purple-600">
              <Users size={24} />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Upcoming Milestones */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Audit Milestones</h3>
        <div className="space-y-4">
          {[
            { date: '2025-01-15', title: 'PwC Interim Fieldwork Begins', type: 'start', auditor: 'PwC' },
            { date: '2025-01-31', title: 'Cash Reconciliation Controls Review', type: 'deadline', auditor: 'Internal' },
            { date: '2025-02-15', title: 'Valuation Documentation Review', type: 'deadline', auditor: 'PwC' },
            { date: '2025-03-01', title: 'Deloitte Planning Meeting', type: 'meeting', auditor: 'Deloitte' }
          ].map((milestone, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${
                  milestone.type === 'start' ? 'bg-blue-500' :
                  milestone.type === 'deadline' ? 'bg-red-500' :
                  'bg-green-500'
                }`} />
                <div>
                  <p className="font-medium text-gray-900">{milestone.title}</p>
                  <p className="text-sm text-gray-600">{milestone.auditor}</p>
                </div>
              </div>
              <div className="text-sm text-gray-600">{milestone.date}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <button className="p-6 bg-white border border-gray-200 rounded-xl hover:shadow-md transition-shadow text-left">
          <Upload className="text-blue-600 mb-3" size={24} />
          <h4 className="font-semibold text-gray-900 mb-2">Upload Documents</h4>
          <p className="text-sm text-gray-600">Submit audit documentation and evidence</p>
        </button>
        <button className="p-6 bg-white border border-gray-200 rounded-xl hover:shadow-md transition-shadow text-left">
          <Calendar className="text-green-600 mb-3" size={24} />
          <h4 className="font-semibold text-gray-900 mb-2">Schedule Review</h4>
          <p className="text-sm text-gray-600">Book audit meetings and reviews</p>
        </button>
        <button className="p-6 bg-white border border-gray-200 rounded-xl hover:shadow-md transition-shadow text-left">
          <CheckCircle className="text-purple-600 mb-3" size={24} />
          <h4 className="font-semibold text-gray-900 mb-2">Track Progress</h4>
          <p className="text-sm text-gray-600">Monitor audit completion status</p>
        </button>
        <button className="p-6 bg-white border border-gray-200 rounded-xl hover:shadow-md transition-shadow text-left">
          <Download className="text-orange-600 mb-3" size={24} />
          <h4 className="font-semibold text-gray-900 mb-2">Generate Reports</h4>
          <p className="text-sm text-gray-600">Create audit status and compliance reports</p>
        </button>
      </div>
    </div>
  );

  const renderPrograms = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Audit Programs</h3>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Plus size={16} className="mr-2" />
              New Audit
            </button>
          </div>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {auditPrograms.map((program) => {
              const StatusIcon = getStatusIcon(program.status);
              return (
                <div key={program.id} className="p-6 border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-3">
                        <h4 className="text-lg font-semibold text-gray-900">{program.name}</h4>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(program.status)}`}>
                          <StatusIcon size={12} className="mr-1" />
                          {program.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-600">Auditor</p>
                          <p className="font-medium text-gray-900">{program.auditor}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Lead Partner</p>
                          <p className="font-medium text-gray-900">{program.leadPartner}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Target Date</p>
                          <p className="font-medium text-gray-900">{program.targetDate}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Risk Rating</p>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getSeverityColor(program.riskRating)}`}>
                            {program.riskRating}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-6 mb-4">
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm text-gray-600">Overall Progress</span>
                            <span className="text-sm font-medium text-gray-900">{program.completion}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${program.completion}%` }}
                            />
                          </div>
                        </div>
                        <div className="text-sm text-gray-600">
                          Documents: {program.documentsSubmitted}/{program.documentsRequired}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 ml-4">
                      <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
                        <Eye size={16} />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
                        <Edit size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );

  const renderDocumentation = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Document Categories</h3>
          <div className="flex items-center space-x-3">
            <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
              <Upload size={16} className="mr-2" />
              Upload Documents
            </button>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Download size={16} className="mr-2" />
              Export List
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {documentCategories.map((category) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-semibold text-gray-900">{category.name}</h4>
                <span className="text-sm text-gray-600">{category.documentsCount} docs</span>
              </div>
              <p className="text-gray-600 mb-4">{category.description}</p>
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Completion Rate</span>
                  <span className="text-sm font-medium text-gray-900">{category.completionRate}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${category.completionRate}%` }}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-gray-600">Subcategories:</p>
                <div className="flex flex-wrap gap-2">
                  {category.subcategories.map((sub, index) => (
                    <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                      {sub}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-200 text-xs text-gray-500">
                Last updated: {category.lastUpdated}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderFindings = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Audit Findings & Recommendations</h3>
            <div className="flex items-center space-x-3">
              <select className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                <option value="all">All Findings</option>
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                <Plus size={16} className="mr-2" />
                New Finding
              </button>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Finding</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Severity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assignee</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {auditFindings.map((finding) => (
                <tr key={finding.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <div className="font-medium text-gray-900">{finding.finding}</div>
                      <div className="text-sm text-gray-500 mt-1">{finding.description}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getSeverityColor(finding.severity)}`}>
                      {finding.severity}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{finding.category}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{finding.assignee}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{finding.dueDate}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(finding.status)}`}>
                      {finding.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                    <div className="flex items-center justify-center space-x-2">
                      <button className="text-blue-600 hover:text-blue-900">
                        <Eye size={16} />
                      </button>
                      <button className="text-gray-600 hover:text-gray-900">
                        <Edit size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Audit Efficiency Metrics</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Avg. Completion Time</span>
              <span className="text-sm font-medium text-gray-900">4.2 months</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Document Response Rate</span>
              <span className="text-sm font-medium text-green-600">94%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">On-Time Delivery</span>
              <span className="text-sm font-medium text-green-600">89%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Finding Resolution Rate</span>
              <span className="text-sm font-medium text-blue-600">85%</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Cost Analysis</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Total Audit Fees (2024)</span>
              <span className="text-sm font-medium text-gray-900">$485,000</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Internal Hours</span>
              <span className="text-sm font-medium text-gray-900">1,240 hrs</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Cost per Finding</span>
              <span className="text-sm font-medium text-red-600">$8,500</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">ROI on Controls</span>
              <span className="text-sm font-medium text-green-600">3.2x</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quality Metrics</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Clean Opinions</span>
              <span className="text-sm font-medium text-green-600">100%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Material Weaknesses</span>
              <span className="text-sm font-medium text-green-600">0</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Significant Deficiencies</span>
              <span className="text-sm font-medium text-yellow-600">2</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Management Comments</span>
              <span className="text-sm font-medium text-gray-900">5</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeView) {
      case 'overview': return renderOverview();
      case 'programs': return renderPrograms();
      case 'documentation': return renderDocumentation();
      case 'findings': return renderFindings();
      case 'analytics': return renderAnalytics();
      default: return renderOverview();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 rounded-lg bg-purple-100 text-purple-600">
              <Shield size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Audit Management Center</h2>
              <p className="text-gray-600">Institutional-grade audit preparation and documentation management</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center">
              <Download size={16} className="mr-2" />
              Export Report
            </button>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center">
              <Settings size={16} className="mr-2" />
              Configure
            </button>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-2">
        <div className="flex space-x-1">
          {views.map((view) => (
            <button
              key={view.id}
              onClick={() => setActiveView(view.id)}
              className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeView === view.id
                  ? 'bg-purple-100 text-purple-700'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <view.icon size={16} className="mr-2" />
              {view.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <motion.div
        key={activeView}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {renderContent()}
      </motion.div>
    </div>
  );
};

export default AuditManagementCenter;