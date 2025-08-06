import React, { useState, useEffect } from 'react';
import { FileCheck, Folder, CheckCircle2, AlertTriangle, Clock, Users, Shield, Globe, Star, Download, Upload, Eye } from 'lucide-react';

/**
 * Due Diligence Preparation Component
 * Comprehensive data room and documentation preparation
 */
export default function DueDiligencePreparation({ 
  processTimeline, 
  complianceStatus,
  onPreparationUpdate, 
  intelligenceEnabled = true 
}) {
  const [activeCategory, setActiveCategory] = useState('financial');
  const [preparationPhase, setPreparationPhase] = useState('setup');
  const [selectedDocument, setSelectedDocument] = useState(null);

  // Mock due diligence data
  const dataRoomCategories = {
    financial: {
      name: 'Financial Information',
      icon: <FileCheck className="w-5 h-5" />,
      completion: 85,
      documents: 47,
      critical_items: 3,
      items: [
        { name: 'Audited Financial Statements (3 years)', status: 'completed', critical: true, last_updated: '2024-02-01' },
        { name: 'Monthly Financial Packages (24 months)', status: 'completed', critical: true, last_updated: '2024-02-10' },
        { name: 'Management Financial Model', status: 'completed', critical: true, last_updated: '2024-02-08' },
        { name: 'Budget vs Actual Analysis', status: 'in_progress', critical: false, last_updated: '2024-02-12' },
        { name: 'Working Capital Analysis', status: 'pending', critical: false, last_updated: null },
        { name: 'Tax Returns and Compliance', status: 'completed', critical: true, last_updated: '2024-01-30' }
      ]
    },
    legal: {
      name: 'Legal Documentation',
      icon: <Shield className="w-5 h-5" />,
      completion: 72,
      documents: 38,
      critical_items: 5,
      items: [
        { name: 'Corporate Structure Charts', status: 'completed', critical: true, last_updated: '2024-01-25' },
        { name: 'Material Contracts & Agreements', status: 'in_progress', critical: true, last_updated: '2024-02-05' },
        { name: 'Intellectual Property Portfolio', status: 'completed', critical: true, last_updated: '2024-01-20' },
        { name: 'Employment Agreements', status: 'completed', critical: false, last_updated: '2024-02-01' },
        { name: 'Litigation & Claims History', status: 'pending', critical: true, last_updated: null },
        { name: 'Regulatory Compliance Records', status: 'in_progress', critical: true, last_updated: '2024-02-08' }
      ]
    },
    operational: {
      name: 'Operations & Commercial',
      icon: <Globe className="w-5 h-5" />,
      completion: 68,
      documents: 42,
      critical_items: 4,
      items: [
        { name: 'Customer Analysis & Contracts', status: 'completed', critical: true, last_updated: '2024-02-03' },
        { name: 'Supplier & Vendor Agreements', status: 'in_progress', critical: true, last_updated: '2024-02-10' },
        { name: 'Operations Procedures Manual', status: 'pending', critical: false, last_updated: null },
        { name: 'Quality & Safety Certifications', status: 'completed', critical: true, last_updated: '2024-01-28' },
        { name: 'Market Analysis & Positioning', status: 'completed', critical: false, last_updated: '2024-02-05' },
        { name: 'Technology Systems Documentation', status: 'in_progress', critical: true, last_updated: '2024-02-11' }
      ]
    },
    hr: {
      name: 'Human Resources',
      icon: <Users className="w-5 h-5" />,
      completion: 91,
      documents: 28,
      critical_items: 1,
      items: [
        { name: 'Organization Charts', status: 'completed', critical: true, last_updated: '2024-02-01' },
        { name: 'Employee Handbook & Policies', status: 'completed', critical: false, last_updated: '2024-01-15' },
        { name: 'Compensation & Benefits Analysis', status: 'completed', critical: true, last_updated: '2024-02-08' },
        { name: 'Key Employee Retention Plans', status: 'completed', critical: true, last_updated: '2024-02-10' },
        { name: 'Training & Development Programs', status: 'in_progress', critical: false, last_updated: '2024-02-12' },
        { name: 'Performance Management System', status: 'completed', critical: false, last_updated: '2024-01-30' }
      ]
    }
  };

  // Data room access and activity tracking
  const accessLog = [
    { user: 'Strategic Alpha Corp', category: 'financial', documents_viewed: 32, last_access: '2024-02-12', time_spent: '4.2 hours', status: 'active' },
    { user: 'Growth Capital Partners', category: 'operational', documents_viewed: 28, last_access: '2024-02-11', time_spent: '3.8 hours', status: 'active' },
    { user: 'Industry Leader Beta', category: 'legal', documents_viewed: 15, last_access: '2024-02-08', time_spent: '2.1 hours', status: 'limited' },
    { user: 'Investment Bank - Goldman', category: 'financial', documents_viewed: 45, last_access: '2024-02-12', time_spent: '6.5 hours', status: 'admin' }
  ];

  // Preparation checklist
  const preparationTasks = [
    { task: 'Data room platform setup', status: 'completed', assignee: 'IT Team', due_date: '2024-01-15' },
    { task: 'Document digitization & upload', status: 'in_progress', assignee: 'Operations Team', due_date: '2024-02-20' },
    { task: 'Legal review & redaction', status: 'in_progress', assignee: 'Legal Counsel', due_date: '2024-02-25' },
    { task: 'Access permissions configuration', status: 'completed', assignee: 'IT Team', due_date: '2024-02-01' },
    { task: 'Quality assurance review', status: 'pending', assignee: 'Management Team', due_date: '2024-02-28' },
    { task: 'Buyer access credentials', status: 'pending', assignee: 'Investment Bank', due_date: '2024-03-05' }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-success/10 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'in_progress': return 'bg-primary/10 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'pending': return 'bg-muted text-foreground dark:bg-gray-900/20 dark:text-gray-400';
      case 'overdue': return 'bg-destructive/10 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default: return 'bg-muted text-foreground dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="w-4 h-4 text-success" />;
      case 'in_progress': return <Clock className="w-4 h-4 text-primary" />;
      case 'pending': return <AlertTriangle className="w-4 h-4 text-muted-foreground" />;
      case 'overdue': return <AlertTriangle className="w-4 h-4 text-destructive" />;
      default: return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getCompletionColor = (completion) => {
    if (completion >= 85) return 'text-success dark:text-green-400';
    if (completion >= 70) return 'text-warning dark:text-yellow-400';
    return 'text-destructive dark:text-red-400';
  };

  const getAccessStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-success/10 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'limited': return 'bg-warning/10 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'admin': return 'bg-primary/10 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      default: return 'bg-muted text-foreground dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const overallCompletion = Math.round(
    Object.values(dataRoomCategories).reduce((sum, cat) => sum + cat.completion, 0) / 
    Object.keys(dataRoomCategories).length
  );

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-foreground dark:text-white flex items-center gap-2">
            <FileCheck className="w-6 h-6 text-primary" />
            Due Diligence Preparation
          </h2>
          <p className="text-sm text-muted-foreground dark:text-gray-400 mt-1">
            Comprehensive data room and documentation preparation
          </p>
        </div>
        <div className="flex items-center gap-2">
          {intelligenceEnabled && (
            <div className="bg-indigo-50 dark:bg-indigo-900/20 px-2 py-1 rounded text-xs font-medium text-indigo-700 dark:text-indigo-300">
              Smart Preparation
            </div>
          )}
          <div className={`px-3 py-1 rounded text-sm font-medium ${getCompletionColor(overallCompletion)} bg-muted dark:bg-gray-700`}>
            {overallCompletion}% Complete
          </div>
        </div>
      </div>

      {/* Preparation Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-muted/50 dark:bg-gray-900/50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Folder className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium text-foreground dark:text-gray-300">Total Documents</span>
          </div>
          <div className="text-2xl font-bold text-foreground dark:text-white">
            {Object.values(dataRoomCategories).reduce((sum, cat) => sum + cat.documents, 0)}
          </div>
          <div className="text-sm text-muted-foreground dark:text-gray-400">Ready for review</div>
        </div>

        <div className="bg-muted/50 dark:bg-gray-900/50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-5 h-5 text-warning" />
            <span className="text-sm font-medium text-foreground dark:text-gray-300">Critical Items</span>
          </div>
          <div className="text-2xl font-bold text-foreground dark:text-white">
            {Object.values(dataRoomCategories).reduce((sum, cat) => sum + cat.critical_items, 0)}
          </div>
          <div className="text-sm text-muted-foreground dark:text-gray-400">Requiring attention</div>
        </div>

        <div className="bg-muted/50 dark:bg-gray-900/50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-5 h-5 text-success" />
            <span className="text-sm font-medium text-foreground dark:text-gray-300">Active Buyers</span>
          </div>
          <div className="text-2xl font-bold text-foreground dark:text-white">
            {accessLog.filter(log => log.status === 'active').length}
          </div>
          <div className="text-sm text-muted-foreground dark:text-gray-400">Accessing data room</div>
        </div>

        <div className="bg-muted/50 dark:bg-gray-900/50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium text-foreground dark:text-gray-300">Avg. Review Time</span>
          </div>
          <div className="text-2xl font-bold text-foreground dark:text-white">4.2h</div>
          <div className="text-sm text-muted-foreground dark:text-gray-400">Per buyer session</div>
        </div>
      </div>

      {/* Data Room Categories */}
      <div className="mb-6">
        <h3 className="text-lg font-medium text-foreground dark:text-white mb-4">Data Room Categories</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(dataRoomCategories).map(([key, category]) => (
            <div 
              key={key}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                activeCategory === key 
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' 
                  : 'border-border dark:border-gray-700 hover:border-border dark:hover:border-gray-600'
              }`}
              onClick={() => setActiveCategory(key)}
            >
              <div className="flex items-center gap-2 mb-3">
                {category.icon}
                <h4 className="font-semibold text-foreground dark:text-white text-sm">
                  {category.name}
                </h4>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground dark:text-gray-400">Documents</span>
                  <span className="font-medium text-foreground dark:text-white">{category.documents}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground dark:text-gray-400">Critical Items</span>
                  <span className="font-medium text-warning dark:text-orange-400">{category.critical_items}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground dark:text-gray-400">Completion</span>
                  <span className={`font-medium ${getCompletionColor(category.completion)}`}>
                    {category.completion}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="h-2 rounded-full bg-indigo-600 transition-all duration-500"
                    style={{ width: `${category.completion}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Category Details */}
      {activeCategory && (
        <div className="bg-muted/50 dark:bg-gray-900/50 rounded-lg p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            {dataRoomCategories[activeCategory].icon}
            <h3 className="text-lg font-semibold text-foreground dark:text-white">
              {dataRoomCategories[activeCategory].name}
            </h3>
          </div>

          <div className="space-y-3">
            {dataRoomCategories[activeCategory].items.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded border">
                <div className="flex items-center gap-3">
                  {getStatusIcon(item.status)}
                  <div>
                    <h4 className="font-medium text-foreground dark:text-white flex items-center gap-2">
                      {item.name}
                      {item.critical && (
                        <span className="bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400 px-2 py-1 rounded text-xs font-medium">
                          Critical
                        </span>
                      )}
                    </h4>
                    <p className="text-sm text-muted-foreground dark:text-gray-400">
                      {item.last_updated ? `Last updated: ${item.last_updated}` : 'Not started'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(item.status)}`}>
                    {item.status.replace('_', ' ')}
                  </div>
                  <button className="p-2 text-gray-400 hover:text-primary hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors">
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Preparation Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div>
          <h3 className="text-lg font-medium text-foreground dark:text-white mb-4">Preparation Tasks</h3>
          <div className="space-y-3">
            {preparationTasks.map((task, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 border border-border dark:border-gray-700 rounded-lg">
                <div className="flex items-center gap-3">
                  {getStatusIcon(task.status)}
                  <div>
                    <h4 className="font-medium text-foreground dark:text-white">{task.task}</h4>
                    <p className="text-sm text-muted-foreground dark:text-gray-400">
                      {task.assignee} • Due: {task.due_date}
                    </p>
                  </div>
                </div>
                <div className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(task.status)}`}>
                  {task.status.replace('_', ' ')}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Access Log */}
        <div>
          <h3 className="text-lg font-medium text-foreground dark:text-white mb-4">Data Room Access</h3>
          <div className="space-y-3">
            {accessLog.map((log, idx) => (
              <div key={idx} className="p-3 border border-border dark:border-gray-700 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-foreground dark:text-white">{log.user}</h4>
                  <div className={`px-2 py-1 rounded text-xs font-medium ${getAccessStatusColor(log.status)}`}>
                    {log.status}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground dark:text-gray-400">Documents Viewed:</span>
                    <span className="font-medium text-foreground dark:text-white ml-1">{log.documents_viewed}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground dark:text-gray-400">Time Spent:</span>
                    <span className="font-medium text-foreground dark:text-white ml-1">{log.time_spent}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-muted-foreground dark:text-gray-400">Last Access:</span>
                    <span className="font-medium text-foreground dark:text-white ml-1">{log.last_access}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {intelligenceEnabled && (
        <div className="mb-6 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-200 dark:border-indigo-800">
          <div className="flex items-center gap-2 mb-2">
            <Star className="w-5 h-5 text-primary" />
            <h4 className="font-medium text-indigo-900 dark:text-indigo-100">Preparation Intelligence</h4>
          </div>
          <p className="text-sm text-indigo-800 dark:text-indigo-200">
            Data room is 79% complete with strong buyer engagement. Strategic Alpha Corp shows highest activity (4.2 hours, 32 documents). 
            Recommend prioritizing legal documentation completion and addressing 5 remaining critical items before management presentations.
          </p>
        </div>
      )}

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2">
        <button className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm">
          <Upload className="w-4 h-4" />
          Upload Documents
        </button>
        <button className="flex items-center gap-2 px-3 py-2 bg-muted dark:bg-gray-700 text-foreground dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm">
          <Download className="w-4 h-4" />
          Export Checklist
        </button>
        <button className="flex items-center gap-2 px-3 py-2 bg-muted dark:bg-gray-700 text-foreground dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm">
          <Users className="w-4 h-4" />
          Manage Access
        </button>
      </div>
    </div>
  );
}
