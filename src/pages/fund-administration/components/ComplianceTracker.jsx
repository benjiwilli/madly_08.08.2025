/**
 * Compliance Tracker Component
 * Comprehensive regulatory compliance monitoring and management system
 * Features: ILPA/SEC frameworks, alerts, reviews, checklists, evidence management
 */

import React, { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { motion, AnimatePresence } from 'framer-motion';
import { secureStorage, auditLog } from '../../../utils/security';
import {
  CheckCircle,
  AlertTriangle,
  FileText,
  Calendar,
  Shield,
  Clock,
  TrendingUp,
  Download,
  Upload,
  Eye,
  Edit3,
  Plus,
  Search,
  Filter,
  Bell,
  ExternalLink,
  CheckSquare,
  X
} from 'lucide-react';

// Extracted AlertCard component for better performance
const AlertCard = React.memo(function AlertCard({ alert, onDismiss }) {
  return (
    <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
      <div className={`w-2 h-2 rounded-full mt-2 ${
        alert.severity === 'high' ? 'bg-destructive/50' :
        alert.severity === 'medium' ? 'bg-warning/50' :
        'bg-primary/50'
      }`} />
      <div className="flex-1">
        <h4 className="font-medium text-foreground">{alert.title}</h4>
        <p className="text-sm text-muted-foreground mt-1">{alert.description}</p>
        <p className="text-xs text-muted-foreground mt-2">Due: {alert.dueDate}</p>
      </div>
      <button
        onClick={() => onDismiss(alert.id)}
        className="p-1 text-gray-400 hover:text-muted-foreground"
        aria-label={`Dismiss alert: ${alert.title}`}
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  );
});

AlertCard.propTypes = {
  alert: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    dueDate: PropTypes.string.isRequired,
    severity: PropTypes.oneOf(['high', 'medium', 'low']).isRequired
  }).isRequired,
  onDismiss: PropTypes.func.isRequired
};

// Extracted ReviewCard component
const ReviewCard = React.memo(function ReviewCard({ review }) {
  const getReviewStatusBadge = (status) => {
    if (status === 'completed') return 'bg-success/10 text-green-800';
    if (status === 'in-progress') return 'bg-warning/10 text-yellow-800';
    return 'bg-muted text-foreground';
  };

  return (
    <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
      <div>
        <h4 className="font-medium text-foreground">{review.title}</h4>
        <p className="text-sm text-muted-foreground">Reviewer: {review.reviewer}</p>
        <p className="text-xs text-muted-foreground">Date: {review.date}</p>
      </div>
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getReviewStatusBadge(review.status)}`}>
        {review.status.replace('-', ' ')}
      </span>
    </div>
  );
});

ReviewCard.propTypes = {
  review: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    reviewer: PropTypes.string.isRequired,
    date: PropTypes.string.isRequired,
    status: PropTypes.string.isRequired
  }).isRequired
};

function ComplianceTracker() {
  const [activeView, setActiveView] = useState('overview');
  const [selectedFramework, setSelectedFramework] = useState('all');
  const [complianceData, setComplianceData] = useState({});

  // Initialize compliance data from secure storage
  useEffect(() => {
    const loadComplianceData = async () => {
      try {
        const saved = await secureStorage.getItem('complianceData');
        if (saved) {
          setComplianceData(saved);
          auditLog.logDataAccess('complianceData', 'load', { success: true });
        } else {
          // Initialize with default data
          const defaultData = initializeComplianceData();
          setComplianceData(defaultData);
          await secureStorage.setItem('complianceData', defaultData);
          auditLog.logDataAccess('complianceData', 'initialize', { success: true });
        }
      } catch (error) {
        console.error('Failed to load compliance data:', error);
        auditLog.logDataAccess('complianceData', 'load', { success: false, error: error.message });
        
        // Fallback to default data
        const defaultData = initializeComplianceData();
        setComplianceData(defaultData);
      }
    };

    loadComplianceData();
  }, []);

  // Save compliance data to secure storage whenever it changes
  useEffect(() => {
    const saveComplianceData = async () => {
      if (Object.keys(complianceData).length > 0) {
        try {
          await secureStorage.setItem('complianceData', complianceData);
          auditLog.logDataAccess('complianceData', 'save', { success: true });
        } catch (error) {
          console.error('Failed to save compliance data:', error);
          auditLog.logDataAccess('complianceData', 'save', { success: false, error: error.message });
          
          // Show user notification about save failure
          console.warn('Compliance data may not be properly saved');
        }
      }
    };

    // Debounce saves to avoid excessive encryption operations
    const timeoutId = setTimeout(saveComplianceData, 1000);
    return () => clearTimeout(timeoutId);
  }, [complianceData]);

  const initializeComplianceData = () => ({
    frameworks: {
      ilpa: {
        name: 'ILPA Guidelines',
        status: 'active',
        compliance: 87,
        lastReview: '2024-12-15',
        nextReview: '2025-03-15',
        requirements: 24,
        completed: 21,
        items: [
          { id: 'ilpa-1', category: 'Reporting', requirement: 'Quarterly LP Reports', status: 'compliant', dueDate: '2025-01-31' },
          { id: 'ilpa-2', category: 'Transparency', requirement: 'Annual Meeting Minutes', status: 'compliant', dueDate: '2025-03-01' },
          { id: 'ilpa-3', category: 'Governance', requirement: 'LPAC Meeting Schedule', status: 'at-risk', dueDate: '2025-02-15' },
          { id: 'ilpa-4', category: 'Reporting', requirement: 'ESG Reporting Template', status: 'non-compliant', dueDate: '2025-01-15' }
        ]
      },
      sec: {
        name: 'SEC Regulations',
        status: 'active',
        compliance: 92,
        lastReview: '2024-12-20',
        nextReview: '2025-06-20',
        requirements: 18,
        completed: 17,
        items: [
          { id: 'sec-1', category: 'Form ADV', requirement: 'Annual Form ADV Update', status: 'compliant', dueDate: '2025-03-31' },
          { id: 'sec-2', category: 'Form PF', requirement: 'Quarterly Form PF Filing', status: 'compliant', dueDate: '2025-02-14' },
          { id: 'sec-3', category: 'Custody', requirement: 'Custody Rule Compliance', status: 'compliant', dueDate: '2025-12-31' },
          { id: 'sec-4', category: 'Marketing', requirement: 'Marketing Rule Review', status: 'at-risk', dueDate: '2025-01-30' }
        ]
      },
      erisa: {
        name: 'ERISA Compliance',
        status: 'active',
        compliance: 95,
        lastReview: '2024-11-30',
        nextReview: '2025-05-30',
        requirements: 12,
        completed: 11,
        items: [
          { id: 'erisa-1', category: 'Fiduciary', requirement: 'Fiduciary Documentation', status: 'compliant', dueDate: '2025-12-31' },
          { id: 'erisa-2', category: 'Prohibited', requirement: 'Prohibited Transaction Review', status: 'compliant', dueDate: '2025-06-30' }
        ]
      }
    },
    alerts: [
      { id: 1, type: 'deadline', severity: 'high', title: 'ESG Reporting Due', description: 'ILPA ESG reporting template due in 12 days', dueDate: '2025-01-15', framework: 'ilpa' },
      { id: 2, type: 'review', severity: 'medium', title: 'Marketing Rule Review', description: 'SEC marketing rule compliance review due soon', dueDate: '2025-01-30', framework: 'sec' },
      { id: 3, type: 'risk', severity: 'low', title: 'LPAC Meeting Schedule', description: 'Upcoming LPAC meeting requires preparation', dueDate: '2025-02-15', framework: 'ilpa' }
    ],
    reviews: [
      { id: 1, title: 'Q4 2024 Compliance Review', status: 'completed', date: '2024-12-20', reviewer: 'Compliance Team', findings: 3, actions: 1 },
      { id: 2, title: 'Annual ILPA Assessment', status: 'in-progress', date: '2024-12-15', reviewer: 'External Counsel', findings: 0, actions: 0 },
      { id: 3, title: 'SEC Exam Preparation', status: 'scheduled', date: '2025-01-15', reviewer: 'Legal Team', findings: 0, actions: 0 }
    ],
    evidence: [
      { id: 1, title: 'Q4 2024 LP Reports', type: 'document', framework: 'ilpa', uploadDate: '2024-12-31', size: '2.4 MB' },
      { id: 2, title: 'Form ADV Annual Update', type: 'filing', framework: 'sec', uploadDate: '2024-12-20', size: '1.8 MB' },
      { id: 3, title: 'LPAC Meeting Minutes - Dec 2024', type: 'minutes', framework: 'ilpa', uploadDate: '2024-12-15', size: '0.9 MB' }
    ]
  });

  const views = [
    { id: 'overview', label: 'Overview', icon: Shield },
    { id: 'frameworks', label: 'Frameworks', icon: CheckCircle },
    { id: 'alerts', label: 'Alerts', icon: Bell },
    { id: 'reviews', label: 'Reviews', icon: Eye },
    { id: 'checklist', label: 'Checklist', icon: CheckSquare },
    { id: 'evidence', label: 'Evidence', icon: FileText }
  ];

  const updateComplianceItem = (frameworkId, itemId, updates) => {
    setComplianceData(prev => ({
      ...prev,
      frameworks: {
        ...prev.frameworks,
        [frameworkId]: {
          ...prev.frameworks[frameworkId],
          items: prev.frameworks[frameworkId].items.map(item =>
            item.id === itemId ? { ...item, ...updates } : item
          )
        }
      }
    }));
  };

  const dismissAlert = useCallback((alertId) => {
    setComplianceData(prev => ({
      ...prev,
      alerts: prev.alerts.filter(alert => alert.id !== alertId)
    }));
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'compliant': return 'text-success bg-success/10';
      case 'at-risk': return 'text-warning bg-warning/10';
      case 'non-compliant': return 'text-destructive bg-destructive/10';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const getFrameworkComplianceBadge = (compliance) => {
    if (compliance >= 90) return 'bg-success/10 text-green-800';
    if (compliance >= 70) return 'bg-warning/10 text-yellow-800';
    return 'bg-destructive/10 text-red-800';
  };

  const getReviewStatusBadge = (status) => {
    if (status === 'completed') return 'bg-success/10 text-green-800';
    if (status === 'in-progress') return 'bg-warning/10 text-yellow-800';
    return 'bg-muted text-foreground';
  };

  const getSeverityTextColor = (severity) => {
    if (severity === 'high') return 'text-destructive';
    if (severity === 'medium') return 'text-warning';
    return 'text-primary';
  };

  const getStatusDotColor = (status) => {
    if (status === 'compliant') return 'bg-success/50';
    if (status === 'at-risk') return 'bg-warning/50';
    return 'bg-destructive/50';
  };

  const getReviewDotColor = (status) => {
    if (status === 'completed') return 'bg-success/50';
    if (status === 'in-progress') return 'bg-warning/50';
    return 'bg-muted/500';
  };

  const OverviewDashboard = () => {
    const totalFrameworks = Object.keys(complianceData.frameworks || {}).length;
    const avgCompliance = totalFrameworks > 0 
      ? Math.round(Object.values(complianceData.frameworks).reduce((sum, fw) => sum + fw.compliance, 0) / totalFrameworks)
      : 0;
    const totalAlerts = (complianceData.alerts || []).length;
    const highRiskAlerts = (complianceData.alerts || []).filter(alert => alert.severity === 'high').length;

    return (
      <div className="space-y-6">
        {/* KPI Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-sm border border-border p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Overall Compliance</p>
                <p className="text-2xl font-bold text-foreground mt-1">{avgCompliance}%</p>
                <div className="flex items-center mt-2 text-sm text-success">
                  <TrendingUp size={16} className="mr-1" />
                  <span>+2.3% from last month</span>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-success/10 text-success">
                <Shield size={24} />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl shadow-sm border border-border p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Frameworks</p>
                <p className="text-2xl font-bold text-foreground mt-1">{totalFrameworks}</p>
                <div className="flex items-center mt-2 text-sm text-primary">
                  <CheckCircle size={16} className="mr-1" />
                  <span>All monitored</span>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-primary/10 text-primary">
                <FileText size={24} />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl shadow-sm border border-border p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Alerts</p>
                <p className="text-2xl font-bold text-foreground mt-1">{totalAlerts}</p>
                <div className="flex items-center mt-2 text-sm text-warning">
                  <AlertTriangle size={16} className="mr-1" />
                  <span>{highRiskAlerts} high priority</span>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-orange-100 text-warning">
                <Bell size={24} />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-xl shadow-sm border border-border p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Next Review</p>
                <p className="text-2xl font-bold text-foreground mt-1">12</p>
                <div className="flex items-center mt-2 text-sm text-primary">
                  <Calendar size={16} className="mr-1" />
                  <span>days remaining</span>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-purple-100 text-primary">
                <Clock size={24} />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Framework Status Cards */}
        <div className="bg-white rounded-xl shadow-sm border border-border">
          <div className="p-6 border-b border-border">
            <h3 className="text-lg font-semibold text-foreground">Framework Status</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {Object.entries(complianceData.frameworks || {}).map(([key, framework]) => (
                <motion.div
                  key={key}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-6 border border-border rounded-lg hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-medium text-foreground">{framework.name}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      framework.compliance >= 90 ? 'bg-success/10 text-green-800' :
                      framework.compliance >= 70 ? 'bg-warning/10 text-yellow-800' :
                      'bg-destructive/10 text-red-800'
                    }`}>
                      {framework.compliance}%
                    </span>
                  </div>
                  
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex justify-between">
                      <span>Requirements:</span>
                      <span>{framework.completed}/{framework.requirements}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Last Review:</span>
                      <span>{framework.lastReview}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Next Review:</span>
                      <span>{framework.nextReview}</span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          framework.compliance >= 90 ? 'bg-success/50' :
                          framework.compliance >= 70 ? 'bg-warning/50' :
                          'bg-destructive/50'
                        }`}
                        style={{ width: `${framework.compliance}%` }}
                      />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-border">
            <div className="p-6 border-b border-border">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-foreground">Recent Alerts</h3>
                <button 
                  onClick={() => setActiveView('alerts')}
                  className="text-primary hover:text-primary text-sm font-medium"
                >
                  View All
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {(complianceData.alerts || []).slice(0, 3).map((alert) => (
                  <AlertCard key={alert.id} alert={alert} onDismiss={dismissAlert} />
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-border">
            <div className="p-6 border-b border-border">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-foreground">Upcoming Reviews</h3>
                <button 
                  onClick={() => setActiveView('reviews')}
                  className="text-primary hover:text-primary text-sm font-medium"
                >
                  View All
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {(complianceData.reviews || []).slice(0, 3).map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const FrameworksView = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-foreground">Compliance Frameworks</h2>
        <div className="flex items-center gap-3">
          <label htmlFor="framework-select" className="sr-only">Select compliance framework</label>
          <select 
            id="framework-select"
            value={selectedFramework}
            onChange={(e) => setSelectedFramework(e.target.value)}
            className="px-3 py-2 border border-border rounded-md text-sm"
            aria-label="Filter by compliance framework"
          >
            <option value="all">All Frameworks</option>
            <option value="ilpa">ILPA Guidelines</option>
            <option value="sec">SEC Regulations</option>
            <option value="erisa">ERISA Compliance</option>
          </select>
          <button 
            className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm flex items-center gap-2"
            aria-label="Add new compliance framework"
          >
            <Plus size={16} aria-hidden="true" />
            Add Framework
          </button>
        </div>
      </div>

      {Object.entries(complianceData.frameworks || {})
        .filter(([key]) => selectedFramework === 'all' || key === selectedFramework)
        .map(([key, framework]) => (
        <div key={key} className="bg-white rounded-xl shadow-sm border border-border">
          <div className="p-6 border-b border-border">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-foreground">{framework.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {framework.completed} of {framework.requirements} requirements completed
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  framework.compliance >= 90 ? 'bg-success/10 text-green-800' :
                  framework.compliance >= 70 ? 'bg-warning/10 text-yellow-800' :
                  'bg-destructive/10 text-red-800'
                }`}>
                  {framework.compliance}% Compliant
                </span>
                <button className="p-2 text-gray-400 hover:text-muted-foreground">
                  <Edit3 size={16} />
                </button>
              </div>
            </div>
          </div>
          
          <div className="p-6">
            <div className="space-y-4">
              {framework.items?.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${
                      item.status === 'compliant' ? 'bg-success/50' :
                      item.status === 'at-risk' ? 'bg-warning/50' :
                      'bg-destructive/50'
                    }`} />
                    <div>
                      <h4 className="font-medium text-foreground">{item.requirement}</h4>
                      <p className="text-sm text-muted-foreground">Category: {item.category}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground">Due: {item.dueDate}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                      {item.status.replace('-', ' ')}
                    </span>
                    <button
                      onClick={() => {
                        const newStatus = item.status === 'compliant' ? 'at-risk' : 
                                        item.status === 'at-risk' ? 'non-compliant' : 'compliant';
                        updateComplianceItem(key, item.id, { status: newStatus });
                      }}
                      className="p-2 text-gray-400 hover:text-muted-foreground"
                    >
                      <Edit3 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const AlertsView = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-foreground">Compliance Alerts</h2>
        <div className="flex items-center gap-3">
          <button className="px-4 py-2 border border-border rounded-md text-sm flex items-center gap-2">
            <Filter size={16} />
            Filter
          </button>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm flex items-center gap-2">
            <Plus size={16} />
            New Alert
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {['high', 'medium', 'low'].map(severity => (
          <div key={severity} className="bg-white rounded-xl shadow-sm border border-border">
            <div className="p-4 border-b border-border">
              <h3 className={`font-medium ${
                severity === 'high' ? 'text-destructive' :
                severity === 'medium' ? 'text-warning' :
                'text-primary'
              }`}>
                {severity.charAt(0).toUpperCase() + severity.slice(1)} Priority
              </h3>
            </div>
            <div className="p-4">
              <div className="space-y-3">
                {(complianceData.alerts || [])
                  .filter(alert => alert.severity === severity)
                  .map((alert) => (
                  <div key={alert.id} className="p-3 border border-border rounded-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-foreground text-sm">{alert.title}</h4>
                        <p className="text-xs text-muted-foreground mt-1">{alert.description}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-xs text-muted-foreground">Due: {alert.dueDate}</span>
                          <span className="text-xs text-primary">#{alert.framework.toUpperCase()}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => dismissAlert(alert.id)}
                        className="p-1 text-gray-400 hover:text-muted-foreground"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const ReviewsView = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-foreground">Compliance Reviews</h2>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm flex items-center gap-2">
          <Plus size={16} />
          Schedule Review
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="p-6">
          <div className="space-y-4">
            {(complianceData.reviews || []).map((review) => (
              <div key={review.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full ${
                    review.status === 'completed' ? 'bg-success/50' :
                    review.status === 'in-progress' ? 'bg-warning/50' :
                    'bg-muted/500'
                  }`} />
                  <div>
                    <h3 className="font-medium text-foreground">{review.title}</h3>
                    <p className="text-sm text-muted-foreground">Reviewer: {review.reviewer}</p>
                    <p className="text-sm text-muted-foreground">Date: {review.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right text-sm">
                    <p className="text-foreground">{review.findings} findings</p>
                    <p className="text-muted-foreground">{review.actions} actions</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    review.status === 'completed' ? 'bg-success/10 text-green-800' :
                    review.status === 'in-progress' ? 'bg-warning/10 text-yellow-800' :
                    'bg-muted text-foreground'
                  }`}>
                    {review.status.replace('-', ' ')}
                  </span>
                  <button className="p-2 text-gray-400 hover:text-muted-foreground">
                    <Eye size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const ChecklistView = () => {
    const [checkedItems, setCheckedItems] = useState(new Set());

    const toggleItem = (itemId) => {
      const newSet = new Set(checkedItems);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      setCheckedItems(newSet);
    };

    const allItems = Object.values(complianceData.frameworks || {})
      .flatMap(framework => framework.items || []);

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-foreground">Compliance Checklist</h2>
          <div className="text-sm text-muted-foreground">
            {checkedItems.size} of {allItems.length} items reviewed
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border">
          <div className="p-6">
            <div className="space-y-4">
              {allItems.map((item) => (
                <div key={item.id} className="flex items-center gap-4 p-4 border border-border rounded-lg">
                  <button
                    onClick={() => toggleItem(item.id)}
                    className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                      checkedItems.has(item.id) 
                        ? 'bg-blue-600 border-blue-600 text-white' 
                        : 'border-border'
                    }`}
                  >
                    {checkedItems.has(item.id) && <CheckSquare size={14} />}
                  </button>
                  <div className="flex-1">
                    <h4 className="font-medium text-foreground">{item.requirement}</h4>
                    <p className="text-sm text-muted-foreground">Category: {item.category} • Due: {item.dueDate}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                    {item.status.replace('-', ' ')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const EvidenceView = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-foreground">Evidence Repository</h2>
        <div className="flex items-center gap-3">
          <button className="px-4 py-2 border border-border rounded-md text-sm flex items-center gap-2">
            <Search size={16} />
            Search
          </button>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm flex items-center gap-2">
            <Upload size={16} />
            Upload Evidence
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="p-6">
          <div className="space-y-4">
            {(complianceData.evidence || []).map((evidence) => (
              <div key={evidence.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-primary/10 text-primary rounded-lg">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">{evidence.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {evidence.type} • {evidence.framework.toUpperCase()} • {evidence.size}
                    </p>
                    <p className="text-xs text-muted-foreground">Uploaded: {evidence.uploadDate}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 text-gray-400 hover:text-muted-foreground">
                    <Eye size={16} />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-muted-foreground">
                    <Download size={16} />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-muted-foreground">
                    <ExternalLink size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderActiveView = () => {
    switch (activeView) {
      case 'overview':
        return <OverviewDashboard />;
      case 'frameworks':
        return <FrameworksView />;
      case 'alerts':
        return <AlertsView />;
      case 'reviews':
        return <ReviewsView />;
      case 'checklist':
        return <ChecklistView />;
      case 'evidence':
        return <EvidenceView />;
      default:
        return <OverviewDashboard />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Navigation Tabs */}
      <div className="border-b border-border">
        <nav className="flex space-x-8" role="tablist" aria-label="Compliance tracker navigation">
          {views.map((view) => (
            <button
              key={view.id}
              onClick={() => setActiveView(view.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
                activeView === view.id
                  ? 'border-blue-500 text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
              }`}
              role="tab"
              aria-selected={activeView === view.id}
              aria-controls={`${view.id}-panel`}
              id={`${view.id}-tab`}
            >
              <view.icon size={16} aria-hidden="true" />
              {view.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content Area */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeView}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.2 }}
          role="tabpanel"
          id={`${activeView}-panel`}
          aria-labelledby={`${activeView}-tab`}
        >
          {renderActiveView()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default React.memo(ComplianceTracker);
