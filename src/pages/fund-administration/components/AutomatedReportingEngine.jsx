/**
 * Automated Reporting Engine
 * AI-powered report creation and customization for LP reporting
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Download,
  Send,
  Settings,
  Calendar,
  Users,
  BarChart3,
  PieChart,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  Zap,
  Filter,
  Eye,
  Edit,
  Copy,
  Trash2
} from 'lucide-react';

const AutomatedReportingEngine = () => {
  const [activeView, setActiveView] = useState('reports');
  const [selectedReport, setSelectedReport] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const [reportTemplates] = useState([
    {
      id: 1,
      name: 'Quarterly LP Report',
      type: 'quarterly',
      frequency: 'Quarterly',
      format: ['PDF', 'Excel'],
      recipients: 24,
      lastGenerated: '2024-12-31',
      status: 'Active',
      description: 'Comprehensive quarterly performance and portfolio update for all LPs'
    },
    {
      id: 2,
      name: 'Monthly NAV Report',
      type: 'monthly',
      frequency: 'Monthly',
      format: ['PDF'],
      recipients: 24,
      lastGenerated: '2024-12-31',
      status: 'Active',
      description: 'Monthly NAV calculation and performance summary'
    },
    {
      id: 3,
      name: 'Annual K-1 Package',
      type: 'annual',
      frequency: 'Annual',
      format: ['PDF', 'Excel'],
      recipients: 24,
      lastGenerated: '2023-12-31',
      status: 'Scheduled',
      description: 'Annual tax reporting package for all limited partners'
    },
    {
      id: 4,
      name: 'Capital Call Notice',
      type: 'ad-hoc',
      frequency: 'As Needed',
      format: ['PDF', 'Email'],
      recipients: 24,
      lastGenerated: '2024-12-15',
      status: 'Active',
      description: 'Capital call notifications and instructions'
    },
    {
      id: 5,
      name: 'Distribution Notice',
      type: 'ad-hoc',
      frequency: 'As Needed',
      format: ['PDF', 'Email'],
      recipients: 24,
      lastGenerated: '2024-12-10',
      status: 'Active',
      description: 'Distribution notifications and waterfall details'
    }
  ]);

  const [recentReports] = useState([
    {
      id: 1,
      name: 'Q4 2024 Quarterly Report',
      template: 'Quarterly LP Report',
      generatedBy: 'System',
      generatedAt: '2024-12-31 09:00:00',
      recipients: 24,
      status: 'Sent',
      format: 'PDF',
      size: '2.4 MB'
    },
    {
      id: 2,
      name: 'December 2024 NAV Report',
      template: 'Monthly NAV Report',
      generatedBy: 'John Smith',
      generatedAt: '2024-12-31 16:30:00',
      recipients: 24,
      status: 'Sent',
      format: 'PDF',
      size: '1.2 MB'
    },
    {
      id: 3,
      name: 'Capital Call #8',
      template: 'Capital Call Notice',
      generatedBy: 'System',
      generatedAt: '2024-12-15 10:15:00',
      recipients: 24,
      status: 'Sent',
      format: 'PDF',
      size: '0.8 MB'
    },
    {
      id: 4,
      name: 'Q4 2024 Distribution Notice',
      template: 'Distribution Notice',
      generatedBy: 'Sarah Johnson',
      generatedAt: '2024-12-10 14:20:00',
      recipients: 24,
      status: 'Sent',
      format: 'PDF',
      size: '1.5 MB'
    }
  ]);

  const [analyticsData] = useState({
    totalReports: 156,
    reportsThisMonth: 8,
    averageGenerationTime: '2.3 minutes',
    deliverySuccessRate: 99.2,
    totalRecipients: 24,
    automatedReports: 85
  });

  const views = [
    { id: 'reports', label: 'Report Templates', icon: FileText },
    { id: 'recent', label: 'Recent Reports', icon: Clock },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Scheduled': return 'bg-blue-100 text-blue-800';
      case 'Sent': return 'bg-green-100 text-green-800';
      case 'Draft': return 'bg-yellow-100 text-yellow-800';
      case 'Failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Active':
      case 'Sent': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'Scheduled': return <Clock className="w-4 h-4 text-blue-600" />;
      case 'Failed': return <AlertCircle className="w-4 h-4 text-red-600" />;
      default: return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const handleGenerateReport = async (template) => {
    setIsGenerating(true);
    setSelectedReport(template);
    
    // Simulate report generation
    setTimeout(() => {
      setIsGenerating(false);
      setSelectedReport(null);
      // Show success message or handle accordingly
    }, 3000);
  };

  const renderReportTemplates = () => (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Templates</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">5</p>
            </div>
            <div className="p-3 rounded-lg bg-blue-100 text-blue-600">
              <FileText size={24} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Recipients</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{analyticsData.totalRecipients}</p>
            </div>
            <div className="p-3 rounded-lg bg-green-100 text-green-600">
              <Users size={24} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Generation Time</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{analyticsData.averageGenerationTime}</p>
            </div>
            <div className="p-3 rounded-lg bg-purple-100 text-purple-600">
              <Zap size={24} />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Success Rate</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{analyticsData.deliverySuccessRate}%</p>
            </div>
            <div className="p-3 rounded-lg bg-orange-100 text-orange-600">
              <TrendingUp size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Report Templates */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Report Templates</h3>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Create New Template
            </button>
          </div>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reportTemplates.map((template) => (
              <motion.div
                key={template.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-lg bg-gray-100">
                      <FileText size={20} className="text-gray-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{template.name}</h4>
                      <p className="text-sm text-gray-600">{template.frequency}</p>
                    </div>
                  </div>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(template.status)}`}>
                    {getStatusIcon(template.status)}
                    <span className="ml-1">{template.status}</span>
                  </span>
                </div>
                
                <p className="text-sm text-gray-600 mb-4">{template.description}</p>
                
                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Recipients:</span>
                    <span className="font-medium">{template.recipients}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Formats:</span>
                    <span className="font-medium">{template.format.join(', ')}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Last Generated:</span>
                    <span className="font-medium">{template.lastGenerated}</span>
                  </div>
                </div>
                
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleGenerateReport(template)}
                    disabled={isGenerating && selectedReport?.id === template.id}
                    className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isGenerating && selectedReport?.id === template.id ? 'Generating...' : 'Generate'}
                  </button>
                  <button className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                    <Edit size={16} />
                  </button>
                  <button className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                    <Eye size={16} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderRecentReports = () => (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Recent Reports</h3>
          <div className="flex items-center space-x-4">
            <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
              <option>All Templates</option>
              <option>Quarterly Reports</option>
              <option>Monthly Reports</option>
              <option>Ad-hoc Reports</option>
            </select>
            <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
              <option>Last 30 days</option>
              <option>Last 7 days</option>
              <option>Last 90 days</option>
              <option>All time</option>
            </select>
            <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center">
              <Filter size={16} className="mr-2" />
              Filter
            </button>
          </div>
        </div>
      </div>

      {/* Reports Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Report Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Template</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Generated</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Recipients</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {recentReports.map((report) => (
                <tr key={report.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="font-medium text-gray-900">{report.name}</div>
                      <div className="text-sm text-gray-500">{report.format} • {report.size}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{report.template}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{formatDate(report.generatedAt)}</div>
                    <div className="text-sm text-gray-500">by {report.generatedBy}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{report.recipients}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                      {getStatusIcon(report.status)}
                      <span className="ml-1">{report.status}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button className="text-blue-600 hover:text-blue-900 p-1">
                        <Download size={16} />
                      </button>
                      <button className="text-green-600 hover:text-green-900 p-1">
                        <Send size={16} />
                      </button>
                      <button className="text-gray-600 hover:text-gray-900 p-1">
                        <Copy size={16} />
                      </button>
                      <button className="text-red-600 hover:text-red-900 p-1">
                        <Trash2 size={16} />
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
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Report Generation</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Total Reports</span>
              <span className="text-2xl font-bold text-gray-900">{analyticsData.totalReports}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">This Month</span>
              <span className="text-lg font-semibold text-green-600">+{analyticsData.reportsThisMonth}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Automated</span>
              <span className="text-lg font-semibold text-blue-600">{analyticsData.automatedReports}%</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Avg Generation Time</span>
              <span className="text-lg font-semibold text-gray-900">{analyticsData.averageGenerationTime}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Success Rate</span>
              <span className="text-lg font-semibold text-green-600">{analyticsData.deliverySuccessRate}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Failed Deliveries</span>
              <span className="text-lg font-semibold text-red-600">0.8%</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Distribution Channels</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Email</span>
              <span className="text-lg font-semibold text-blue-600">85%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Portal Download</span>
              <span className="text-lg font-semibold text-green-600">12%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Direct Mail</span>
              <span className="text-lg font-semibold text-purple-600">3%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Chart Placeholder */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Report Generation Trends</h3>
        <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
          <div className="text-center">
            <BarChart3 size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">Report generation analytics chart would be displayed here</p>
          </div>
        </div>
      </div>

      {/* Template Usage */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Template Usage Statistics</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Template</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usage Count</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Avg Generation Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Success Rate</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Used</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {[
                { name: 'Quarterly LP Report', usage: 48, avgTime: '3.2 min', successRate: '100%', lastUsed: '2024-12-31' },
                { name: 'Monthly NAV Report', usage: 36, avgTime: '1.8 min', successRate: '99.2%', lastUsed: '2024-12-31' },
                { name: 'Capital Call Notice', usage: 24, avgTime: '1.2 min', successRate: '100%', lastUsed: '2024-12-15' },
                { name: 'Distribution Notice', usage: 18, avgTime: '2.1 min', successRate: '98.8%', lastUsed: '2024-12-10' },
                { name: 'Annual K-1 Package', usage: 4, avgTime: '8.5 min', successRate: '100%', lastUsed: '2023-12-31' }
              ].map((template, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{template.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{template.usage}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{template.avgTime}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{template.successRate}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{template.lastUsed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-6">
      {/* General Settings */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">General Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Default Format</label>
            <select className="w-full border border-gray-300 rounded-lg px-3 py-2">
              <option>PDF</option>
              <option>Excel</option>
              <option>Both</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Default Language</label>
            <select className="w-full border border-gray-300 rounded-lg px-3 py-2">
              <option>English</option>
              <option>Spanish</option>
              <option>French</option>
              <option>German</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Time Zone</label>
            <select className="w-full border border-gray-300 rounded-lg px-3 py-2">
              <option>Eastern Time (ET)</option>
              <option>Central Time (CT)</option>
              <option>Mountain Time (MT)</option>
              <option>Pacific Time (PT)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Currency</label>
            <select className="w-full border border-gray-300 rounded-lg px-3 py-2">
              <option>USD</option>
              <option>EUR</option>
              <option>GBP</option>
              <option>CAD</option>
            </select>
          </div>
        </div>
      </div>

      {/* Automation Settings */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Automation Settings</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-gray-900">Auto-generate monthly reports</div>
              <div className="text-sm text-gray-600">Automatically generate monthly NAV reports on the last business day</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" defaultChecked />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-gray-900">Auto-send quarterly reports</div>
              <div className="text-sm text-gray-600">Automatically send quarterly reports to all LPs after generation</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" defaultChecked />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-gray-900">Delivery confirmations</div>
              <div className="text-sm text-gray-600">Send confirmation emails when reports are successfully delivered</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </div>
      </div>

      {/* Email Settings */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Email Settings</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">From Email</label>
            <input 
              type="email" 
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              defaultValue="reports@cppfund.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">From Name</label>
            <input 
              type="text" 
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              defaultValue="CPP Fund I - Investor Relations"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Reply-To Email</label>
            <input 
              type="email" 
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              defaultValue="ir@cppfund.com"
            />
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          Save Settings
        </button>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeView) {
      case 'reports': return renderReportTemplates();
      case 'recent': return renderRecentReports();
      case 'analytics': return renderAnalytics();
      case 'settings': return renderSettings();
      default: return renderReportTemplates();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 rounded-lg bg-orange-100 text-orange-600">
              <FileText size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Automated Reporting Engine</h2>
              <p className="text-gray-600">AI-powered report creation and customization</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              Schedule Report
            </button>
            <button className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors">
              Quick Generate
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
                  ? 'bg-blue-100 text-blue-700'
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

      {/* Generation Progress Modal */}
      {isGenerating && selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/50" />
          <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                <Zap className="w-8 h-8 text-blue-600 animate-pulse" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Generating Report</h3>
              <p className="text-gray-600 mb-4">Creating {selectedReport.name}...</p>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
              </div>
              <p className="text-sm text-gray-500 mt-2">This usually takes 2-3 minutes</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AutomatedReportingEngine;