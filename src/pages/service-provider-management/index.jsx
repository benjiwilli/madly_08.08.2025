/**
 * Service Provider Management Hub
 * Operational efficiency improvement through vendor database and performance tracking
 * Core features: Vendor database, onboarding, cost analysis, contract management, quality assessment
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2,
  Users,
  TrendingUp,
  FileText,
  Star,
  DollarSign,
  BarChart3,
  Download,
  Upload,
  Settings,
  Plus,
  AlertTriangle
} from 'lucide-react';

// Layout Components
import PageScaffold from '../../components/layout/PageScaffold';
import Toolbar from '../../components/layout/Toolbar';

 // Feature Components
import VendorDatabase from './components/VendorDatabase';
import ServiceProviderOnboarding from './components/ServiceProviderOnboarding';
import CostAnalytics from './components/CostAnalytics';
import ContractManager from './components/ContractManager';
import QualityAssessment from './components/QualityAssessment';
import PerformanceTracker from './components/PerformanceTracker';

// Institutional-grade components
import AdvancedVendorIntelligence from './components/AdvancedVendorIntelligence';
import AIVendorMatcher from './components/AIVendorMatcher';
import PerformanceAnalyticsEngine from './components/PerformanceAnalyticsEngine';
import VendorRiskAssessment from './components/VendorRiskAssessment';
import CostOptimizationEngine from './components/CostOptimizationEngine';
import BenchmarkPricingAnalyzer from './components/BenchmarkPricingAnalyzer';
import ROITrackingCenter from './components/ROITrackingCenter';
import ContractOptimizer from './components/ContractOptimizer';
import QualityAssuranceHub from './components/QualityAssuranceHub';
import ComplianceMonitor from './components/ComplianceMonitor';

const ServiceProviderManagementHub = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [providerData] = useState({
    totalProviders: 156,
    activeContracts: 89,
    totalSpend: 12400000,
    averageRating: 4.2,
    contractsExpiring: 12,
    newProviders: 8,
    categories: ['Legal', 'Consulting', 'IT Services', 'Facilities', 'Finance', 'HR']
  });

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'vendor-intelligence', label: 'Vendor Intelligence', icon: BarChart3 },
    { id: 'ai-matcher', label: 'AI Vendor Matcher', icon: Users },
    { id: 'performance-analytics', label: 'Performance Analytics', icon: TrendingUp },
    { id: 'risk', label: 'Risk Assessment', icon: AlertTriangle },
    { id: 'cost-optimization', label: 'Cost Optimization', icon: DollarSign },
    { id: 'benchmark-pricing', label: 'Benchmark Pricing', icon: BarChart3 },
    { id: 'roi', label: 'ROI Tracking', icon: TrendingUp },
    { id: 'contracts-optimizer', label: 'Contract Optimizer', icon: FileText },
    { id: 'quality-assurance', label: 'Quality Assurance', icon: Star },
    { id: 'compliance', label: 'Compliance Monitor', icon: FileText },
    { id: 'vendor-database', label: 'Vendor Database', icon: Building2 },
    { id: 'onboarding', label: 'Onboarding', icon: Users },
    { id: 'cost-analytics', label: 'Cost Analytics', icon: DollarSign },
    { id: 'contracts', label: 'Contract Management', icon: FileText },
    { id: 'quality', label: 'Quality Assessment', icon: Star },
    { id: 'performance', label: 'Performance Tracking', icon: TrendingUp }
  ];

  const quickActions = [
    { icon: Plus, label: 'Add Provider', action: () => setActiveTab('onboarding') },
    { icon: Upload, label: 'Import Data', action: () => console.log('Import data') },
    { icon: Download, label: 'Export Report', action: () => console.log('Export report') },
    { icon: Settings, label: 'Settings', action: () => console.log('Settings') }
  ];

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-lg shadow-sm border border-border"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Providers</p>
              <p className="text-2xl font-bold text-foreground">{providerData.totalProviders}</p>
            </div>
            <Building2 className="h-8 w-8 text-primary" />
          </div>
          <div className="mt-2 flex items-center">
            <span className="text-success text-sm">+{providerData.newProviders} new this month</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-6 rounded-lg shadow-sm border border-border"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Active Contracts</p>
              <p className="text-2xl font-bold text-foreground">{providerData.activeContracts}</p>
            </div>
            <FileText className="h-8 w-8 text-success" />
          </div>
          <div className="mt-2 flex items-center">
            <span className="text-warning text-sm">{providerData.contractsExpiring} expiring soon</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-6 rounded-lg shadow-sm border border-border"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Annual Spend</p>
              <p className="text-2xl font-bold text-foreground">${(providerData.totalSpend / 1000000).toFixed(1)}M</p>
            </div>
            <DollarSign className="h-8 w-8 text-primary" />
          </div>
          <div className="mt-2 flex items-center">
            <span className="text-success text-sm">-5.2% vs last year</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white p-6 rounded-lg shadow-sm border border-border"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Average Rating</p>
              <p className="text-2xl font-bold text-foreground">{providerData.averageRating}</p>
            </div>
            <Star className="h-8 w-8 text-warning" />
          </div>
          <div className="mt-2 flex items-center">
            <span className="text-success text-sm">+0.3 improvement</span>
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map((action, index) => (
            <motion.button
              key={index}
              onClick={action.action}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex flex-col items-center p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
            >
              <action.icon className="h-6 w-6 text-primary mb-2" />
              <span className="text-sm font-medium text-foreground">{action.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">Recent Activity</h3>
          <button className="text-primary hover:text-primary text-sm font-medium">View All</button>
        </div>
        <div className="space-y-3">
          {[
            { type: 'contract', message: 'Contract renewal approved for Legal Services Inc.', time: '2 hours ago', status: 'success' },
            { type: 'rating', message: 'Quality assessment completed for IT Solutions Pro', time: '4 hours ago', status: 'info' },
            { type: 'alert', message: 'Contract expiring in 30 days: Consulting Partners LLC', time: '1 day ago', status: 'warning' },
            { type: 'new', message: 'New service provider onboarded: Financial Advisory Group', time: '2 days ago', status: 'success' }
          ].map((activity, index) => (
            <div key={index} className="flex items-start space-x-3 p-3 bg-muted/50 rounded-lg">
              <div className={`flex-shrink-0 w-2 h-2 rounded-full mt-2 ${
                activity.status === 'success' ? 'bg-green-400' :
                activity.status === 'warning' ? 'bg-yellow-400' : 'bg-blue-400'
              }`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-foreground">{activity.message}</p>
                <p className="text-xs text-muted-foreground mt-1">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Category Distribution */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <h3 className="text-lg font-semibold text-foreground mb-4">Provider Categories</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {providerData.categories.map((category, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <span className="text-sm font-medium text-foreground">{category}</span>
              <span className="text-sm text-muted-foreground">{Math.floor(Math.random() * 25) + 5}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      // Institutional-grade additions
      case 'vendor-intelligence':
        return <AdvancedVendorIntelligence />;
      case 'ai-matcher':
        return <AIVendorMatcher />;
      case 'performance-analytics':
        return <PerformanceAnalyticsEngine />;
      case 'risk':
        return <VendorRiskAssessment />;
      case 'cost-optimization':
        return <CostOptimizationEngine />;
      case 'benchmark-pricing':
        return <BenchmarkPricingAnalyzer />;
      case 'roi':
        return <ROITrackingCenter />;
      case 'contracts-optimizer':
        return <ContractOptimizer />;
      case 'quality-assurance':
        return <QualityAssuranceHub />;
      case 'compliance':
        return <ComplianceMonitor />;
      // Existing baseline
      case 'vendor-database':
        return <VendorDatabase />;
      case 'onboarding':
        return <ServiceProviderOnboarding />;
      case 'cost-analytics':
        return <CostAnalytics />;
      case 'contracts':
        return <ContractManager />;
      case 'quality':
        return <QualityAssessment />;
      case 'performance':
        return <PerformanceTracker />;
      default:
        return renderOverview();
    }
  };

  return (
    <PageScaffold>
      <Toolbar
        title="Service Provider Management"
        subtitle="Vendor database, performance tracking, and operational efficiency"
        actions={[
          {
            icon: Plus,
            label: "Add Provider",
            variant: "primary",
            onClick: () => setActiveTab('onboarding')
          },
          {
            icon: Download,
            label: "Export",
            variant: "secondary"
          }
        ]}
      />

      <div className="px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="mb-8">
          <div className="border-b border-border">
            <nav className="-mb-px flex space-x-8 overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                  }`}
                >
                  <tab.icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
          >
            {renderTabContent()}
          </motion.div>
        </AnimatePresence>
      </div>
    </PageScaffold>
  );
};

export default ServiceProviderManagementHub;
