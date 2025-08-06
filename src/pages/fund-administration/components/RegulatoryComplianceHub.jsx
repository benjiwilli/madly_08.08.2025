/**
 * Regulatory Compliance Hub
 * Multi-jurisdiction compliance tracking and reporting
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Shield,
  CheckCircle,
  AlertTriangle,
  Clock,
  FileText,
  Globe,
  Scale,
  Eye,
  Download,
  Upload,
  Bell,
  Calendar,
  Zap,
  Settings
} from 'lucide-react';

const RegulatoryComplianceHub = () => {
  const [activeView, setActiveView] = useState('overview');

  const [complianceStatus] = useState({
    overall: 'Compliant',
    score: 95,
    lastAudit: '2024-12-15',
    nextReview: '2025-03-15',
    openItems: 3,
    resolvedThisMonth: 12
  });

  const [jurisdictions] = useState([
    {
      id: 1,
      name: 'United States',
      regulator: 'SEC',
      status: 'Compliant',
      lastFiling: '2024-12-31',
      nextDue: '2025-03-31',
      requirements: 8,
      compliantRequirements: 8,
      regulations: ['Investment Advisers Act', 'Investment Company Act', 'Securities Act']
    },
    {
      id: 2,
      name: 'United Kingdom',
      regulator: 'FCA',
      status: 'Under Review',
      lastFiling: '2024-12-30',
      nextDue: '2025-01-30',
      requirements: 6,
      compliantRequirements: 5,
      regulations: ['AIFMD', 'MiFID II', 'GDPR']
    },
    {
      id: 3,
      name: 'European Union',
      regulator: 'ESMA',
      status: 'Compliant',
      lastFiling: '2024-12-28',
      nextDue: '2025-02-28',
      requirements: 10,
      compliantRequirements: 10,
      regulations: ['AIFMD', 'UCITS', 'SFDR', 'Taxonomy Regulation']
    },
    {
      id: 4,
      name: 'Canada',
      regulator: 'IIROC/CSA',
      status: 'Compliant',
      lastFiling: '2024-12-29',
      nextDue: '2025-03-29',
      requirements: 5,
      compliantRequirements: 5,
      regulations: ['National Instrument 31-103', 'OSC Rule 91-507']
    }
  ]);

  const [regulations] = useState([
    {
      id: 1,
      name: 'Investment Advisers Act',
      jurisdiction: 'United States',
      category: 'Registration',
      status: 'Compliant',
      lastReview: '2024-12-15',
      nextReview: '2025-06-15',
      description: 'Federal registration and regulation of investment advisers',
      keyRequirements: ['Form ADV filing', 'Custody compliance', 'Books and records']
    },
    {
      id: 2,
      name: 'AIFMD',
      jurisdiction: 'European Union',
      category: 'Fund Management',
      status: 'Compliant',
      lastReview: '2024-11-30',
      nextReview: '2025-05-30',
      description: 'Alternative Investment Fund Managers Directive',
      keyRequirements: ['Capital requirements', 'Risk management', 'Transparency']
    },
    {
      id: 3,
      name: 'GDPR',
      jurisdiction: 'European Union',
      category: 'Data Protection',
      status: 'Under Review',
      lastReview: '2024-12-01',
      nextReview: '2025-03-01',
      description: 'General Data Protection Regulation',
      keyRequirements: ['Privacy policy', 'Data processing agreements', 'Breach notification']
    }
  ]);

  const [upcomingDeadlines] = useState([
    {
      id: 1,
      title: 'UK FCA Annual Return',
      dueDate: '2025-01-30',
      jurisdiction: 'United Kingdom',
      priority: 'High',
      status: 'In Progress',
      assignee: 'Compliance Team'
    },
    {
      id: 2,
      title: 'EU AIFMD Quarterly Report',
      dueDate: '2025-02-28',
      jurisdiction: 'European Union',
      priority: 'Medium',
      status: 'Not Started',
      assignee: 'EU Legal Counsel'
    },
    {
      id: 3,
      title: 'SEC Form ADV Amendment',
      dueDate: '2025-03-31',
      jurisdiction: 'United States',
      priority: 'High',
      status: 'In Progress',
      assignee: 'Legal Department'
    }
  ]);

  const views = [
    { id: 'overview', label: 'Compliance Overview', icon: Shield },
    { id: 'jurisdictions', label: 'Jurisdictions', icon: Globe },
    { id: 'regulations', label: 'Regulations', icon: Scale },
    { id: 'deadlines', label: 'Deadlines', icon: Calendar },
    { id: 'monitoring', label: 'Monitoring', icon: Eye }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Compliant': return 'bg-success/10 text-green-800';
      case 'Under Review': return 'bg-warning/10 text-yellow-800';
      case 'Non-Compliant': return 'bg-destructive/10 text-red-800';
      case 'In Progress': return 'bg-primary/10 text-blue-800';
      case 'Not Started': return 'bg-muted text-foreground';
      default: return 'bg-muted text-foreground';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Compliant': return <CheckCircle className="w-4 h-4 text-success" />;
      case 'Under Review': return <Clock className="w-4 h-4 text-warning" />;
      case 'Non-Compliant': return <AlertTriangle className="w-4 h-4 text-destructive" />;
      case 'In Progress': return <Clock className="w-4 h-4 text-primary" />;
      default: return <AlertTriangle className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'bg-destructive/10 text-red-800';
      case 'Medium': return 'bg-warning/10 text-yellow-800';
      case 'Low': return 'bg-success/10 text-green-800';
      default: return 'bg-muted text-foreground';
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Compliance Score */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-foreground">Compliance Health Score</h3>
          <div className="flex items-center space-x-2">
            <div className={`w-4 h-4 rounded-full ${complianceStatus.overall === 'Compliant' ? 'bg-success/50' : 'bg-warning/50'}`}></div>
            <span className="text-sm font-medium text-foreground">{complianceStatus.overall}</span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-success mb-2">{complianceStatus.score}%</div>
            <div className="text-sm text-muted-foreground">Overall Score</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary mb-2">{jurisdictions.length}</div>
            <div className="text-sm text-muted-foreground">Jurisdictions</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-warning mb-2">{complianceStatus.openItems}</div>
            <div className="text-sm text-muted-foreground">Open Items</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary mb-2">{complianceStatus.resolvedThisMonth}</div>
            <div className="text-sm text-muted-foreground">Resolved This Month</div>
          </div>
        </div>
      </div>

      {/* Jurisdiction Status */}
      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="p-6 border-b border-border">
          <h3 className="text-lg font-semibold text-foreground">Jurisdiction Status</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {jurisdictions.map((jurisdiction) => (
              <motion.div
                key={jurisdiction.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="border border-border rounded-lg p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-foreground">{jurisdiction.name}</h4>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(jurisdiction.status)}`}>
                    {getStatusIcon(jurisdiction.status)}
                    <span className="ml-1">{jurisdiction.status}</span>
                  </span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Regulator:</span>
                    <span className="font-medium">{jurisdiction.regulator}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Requirements:</span>
                    <span className="font-medium">{jurisdiction.compliantRequirements}/{jurisdiction.requirements}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Next Due:</span>
                    <span className="font-medium">{jurisdiction.nextDue}</span>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full" 
                      style={{ width: `${(jurisdiction.compliantRequirements / jurisdiction.requirements) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Recent Compliance Activity</h3>
          <div className="space-y-4">
            {[
              { date: '2024-12-31', action: 'SEC Form ADV filed', status: 'Completed' },
              { date: '2024-12-30', action: 'UK FCA notification submitted', status: 'Under Review' },
              { date: '2024-12-28', action: 'EU AIFMD report filed', status: 'Completed' },
              { date: '2024-12-15', action: 'Annual compliance audit', status: 'Completed' }
            ].map((activity, index) => (
              <div key={index} className="flex items-center justify-between p-3 border border-border rounded-lg">
                <div>
                  <div className="font-medium text-foreground">{activity.action}</div>
                  <div className="text-sm text-muted-foreground">{activity.date}</div>
                </div>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(activity.status)}`}>
                  {activity.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Upcoming Deadlines</h3>
          <div className="space-y-4">
            {upcomingDeadlines.slice(0, 4).map((deadline) => (
              <div key={deadline.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
                <div>
                  <div className="font-medium text-foreground">{deadline.title}</div>
                  <div className="text-sm text-muted-foreground">{deadline.jurisdiction}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-foreground">{deadline.dueDate}</div>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(deadline.priority)}`}>
                    {deadline.priority}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderJurisdictions = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Jurisdiction</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Regulator</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Requirements</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Last Filing</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Next Due</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {jurisdictions.map((jurisdiction) => (
                <tr key={jurisdiction.id} className="hover:bg-muted/50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-foreground">{jurisdiction.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{jurisdiction.regulator}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(jurisdiction.status)}`}>
                      {getStatusIcon(jurisdiction.status)}
                      <span className="ml-1">{jurisdiction.status}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                    {jurisdiction.compliantRequirements}/{jurisdiction.requirements}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{jurisdiction.lastFiling}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{jurisdiction.nextDue}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button className="text-primary hover:text-blue-900">
                        <Eye size={16} />
                      </button>
                      <button className="text-success hover:text-green-900">
                        <FileText size={16} />
                      </button>
                      <button className="text-primary hover:text-purple-900">
                        <Upload size={16} />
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

  const renderRegulations = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {regulations.map((regulation) => (
          <motion.div
            key={regulation.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-sm border border-border p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-semibold text-foreground">{regulation.name}</h4>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(regulation.status)}`}>
                {getStatusIcon(regulation.status)}
                <span className="ml-1">{regulation.status}</span>
              </span>
            </div>
            
            <div className="space-y-3 mb-4">
              <div>
                <span className="text-sm text-muted-foreground">Jurisdiction: </span>
                <span className="text-sm font-medium text-foreground">{regulation.jurisdiction}</span>
              </div>
              <div>
                <span className="text-sm text-muted-foreground">Category: </span>
                <span className="text-sm font-medium text-foreground">{regulation.category}</span>
              </div>
              <div>
                <span className="text-sm text-muted-foreground">Next Review: </span>
                <span className="text-sm font-medium text-foreground">{regulation.nextReview}</span>
              </div>
            </div>
            
            <p className="text-sm text-muted-foreground mb-4">{regulation.description}</p>
            
            <div>
              <div className="text-sm font-medium text-foreground mb-2">Key Requirements:</div>
              <ul className="text-sm text-muted-foreground space-y-1">
                {regulation.keyRequirements.map((req, index) => (
                  <li key={index} className="flex items-center">
                    <CheckCircle size={12} className="mr-2 text-green-500" />
                    {req}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );

  const renderDeadlines = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">Upcoming Compliance Deadlines</h3>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Add Deadline
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Jurisdiction</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Due Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Priority</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Assignee</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {upcomingDeadlines.map((deadline) => (
                <tr key={deadline.id} className="hover:bg-muted/50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-foreground">{deadline.title}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{deadline.jurisdiction}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{deadline.dueDate}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(deadline.priority)}`}>
                      {deadline.priority}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(deadline.status)}`}>
                      {getStatusIcon(deadline.status)}
                      <span className="ml-1">{deadline.status}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{deadline.assignee}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button className="text-primary hover:text-blue-900">
                        <Eye size={16} />
                      </button>
                      <button className="text-success hover:text-green-900">
                        <Upload size={16} />
                      </button>
                      <button className="text-warning hover:text-orange-900">
                        <Bell size={16} />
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

  const renderContent = () => {
    switch (activeView) {
      case 'overview': return renderOverview();
      case 'jurisdictions': return renderJurisdictions();
      case 'regulations': return renderRegulations();
      case 'deadlines': return renderDeadlines();
      case 'monitoring': return <div className="text-center py-12 text-muted-foreground">Monitoring dashboard coming soon</div>;
      default: return renderOverview();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 rounded-lg bg-destructive/10 text-destructive">
              <Shield size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground">Regulatory Compliance Hub</h2>
              <p className="text-muted-foreground">Multi-jurisdiction compliance tracking and reporting</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              complianceStatus.overall === 'Compliant' ? 'bg-success/10 text-green-800' : 'bg-warning/10 text-yellow-800'
            }`}>
              {complianceStatus.overall}
            </div>
            <button className="px-4 py-2 border border-border rounded-lg hover:bg-muted/50 transition-colors">
              <Settings size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-2">
        <div className="flex space-x-1">
          {views.map((view) => (
            <button
              key={view.id}
              onClick={() => setActiveView(view.id)}
              className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeView === view.id
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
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

export default RegulatoryComplianceHub;