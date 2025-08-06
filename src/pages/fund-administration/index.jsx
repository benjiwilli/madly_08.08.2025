/**
 * Fund Administration Hub
 * Comprehensive fund administration center for operational fund management
 * Core features: Capital accounts, NAV calculations, LP reporting, cash flow management
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calculator,
  DollarSign,
  Users,
  TrendingUp,
  FileText,
  PieChart,
  BarChart3,
  Download,
  Upload,
  Settings,
  CheckCircle,
  Clock,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import PropTypes from 'prop-types';

import { Breadcrumb, QuickActionToolbar } from '../../components/ui';
import PageToolbar from '../../components/layout/PageToolbar';
// Layout Components
import PageScaffold from '../../components/layout/PageScaffold';

// Institutional-Grade Feature Components
import AdvancedNAVEngine from './components/AdvancedNAVEngine';
import RealtimePricingHub from './components/RealtimePricingHub';
import WaterfallCalculator from './components/WaterfallCalculator';
import AutomatedReportingEngine from './components/AutomatedReportingEngine';
import LPCommunicationCenter from './components/LPCommunicationCenter';
import CapitalAccountManager from './components/CapitalAccountManager';
import RegulatoryComplianceHub from './components/RegulatoryComplianceHub';
import AuditManagementCenter from './components/AuditManagementCenter';
import TaxAdministrationEngine from './components/TaxAdministrationEngine';
import OperationalRiskMonitor from './components/OperationalRiskMonitor';

// Legacy Components (for backward compatibility)
import NAVCalculator from './components/NAVCalculator';
import LPReporting from './components/LPReporting';
import CashFlowManager from './components/CashFlowManager';
import ComplianceTracker from './components/ComplianceTracker';
import WaterfallDistributor from './components/WaterfallDistributor';

import { 
  AlertTriangle, 
  Calendar
} from 'lucide-react';

function FundAdministrationHub() {
  const [activeTab, setActiveTab] = useState('overview');
  const [fundData] = useState({
    totalCommitments: 500000000,
    totalCalled: 325000000,
    totalDistributed: 180000000,
    netAssetValue: 475000000,
    currentQuarter: 'Q4 2024',
    lpCount: 24,
    portfolioCompanies: 18
  });
  const [showCapitalCall, setShowCapitalCall] = useState(false);
  const [showDistribution, setShowDistribution] = useState(false);
  const [showNavCalc, setShowNavCalc] = useState(false);
  const [navResult, setNavResult] = useState(null);
  const [showLpReport, setShowLpReport] = useState(false);
  const [showCompliance, setShowCompliance] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: PieChart },
    { id: 'advanced-nav', label: 'Advanced NAV Engine', icon: Calculator },
    { id: 'real-time-pricing', label: 'Real-time Pricing', icon: TrendingUp },
    { id: 'waterfall-calc', label: 'Waterfall Calculator', icon: BarChart3 },
    { id: 'automated-reporting', label: 'Automated Reporting', icon: FileText },
    { id: 'lp-communication', label: 'LP Communication', icon: Users },
    { id: 'capital-accounts', label: 'Capital Accounts', icon: DollarSign },
    { id: 'regulatory-compliance', label: 'Regulatory Compliance', icon: CheckCircle },
    { id: 'audit-management', label: 'Audit Management', icon: Settings },
    { id: 'tax-administration', label: 'Tax Administration', icon: Calculator },
    { id: 'operational-risk', label: 'Operational Risk', icon: AlertTriangle }
  ];

  const quickStats = [
    {
      title: 'Total NAV',
      value: `$${(fundData.netAssetValue / 1000000).toFixed(0)}M`,
      change: '+5.2%',
      trend: 'up',
      icon: TrendingUp,
      color: 'green'
    },
    {
      title: 'Capital Called',
      value: `$${(fundData.totalCalled / 1000000).toFixed(0)}M`,
      change: '65%',
      trend: 'neutral',
      icon: DollarSign,
      color: 'blue'
    },
    {
      title: 'Distributions',
      value: `$${(fundData.totalDistributed / 1000000).toFixed(0)}M`,
      change: '+12.3%',
      trend: 'up',
      icon: ArrowUpRight,
      color: 'green'
    },
    {
      title: 'LP Count',
      value: fundData.lpCount.toString(),
      change: '+2',
      trend: 'up',
      icon: Users,
      color: 'purple'
    }
  ];

  const recentActivity = [
    {
      id: 1,
      type: 'capital_call',
      description: 'Capital Call #8 issued to all LPs',
      amount: '$15M',
      date: '2024-12-15',
      status: 'completed'
    },
    {
      id: 2,
      type: 'distribution',
      description: 'Q4 2024 Distribution processed',
      amount: '$22M',
      date: '2024-12-10',
      status: 'completed'
    },
    {
      id: 3,
      type: 'nav_calculation',
      description: 'Q4 2024 NAV calculation completed',
      amount: '$475M',
      date: '2024-12-31',
      status: 'completed'
    },
    {
      id: 4,
      type: 'lp_report',
      description: 'Q4 2024 LP Reports generated',
      amount: '24 Reports',
      date: '2025-01-15',
      status: 'in_progress'
    }
  ];

  const upcomingTasks = [
    {
      id: 1,
      task: 'Q1 2025 Capital Call preparation',
      dueDate: '2025-02-01',
      priority: 'high',
      assignee: 'Fund Operations'
    },
    {
      id: 2,
      task: 'Annual K-1 preparation',
      dueDate: '2025-03-15',
      priority: 'high',
      assignee: 'Tax Team'
    },
    {
      id: 3,
      task: 'ILPA compliance review',
      dueDate: '2025-02-15',
      priority: 'medium',
      assignee: 'Compliance'
    },
    {
      id: 4,
      task: 'Audit preparation - PwC',
      dueDate: '2025-03-01',
      priority: 'high',
      assignee: 'Finance Team'
    }
  ];

  const downloadCSV = (filename, rows) => {
    if (!rows?.length) return;
    const headers = Object.keys(rows[0]);
    const csv = [headers.join(',')].concat(rows.map(r=> headers.map(h=> JSON.stringify(r[h] ?? '')).join(','))).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  };

  const handleGenerateLPReport = () => {
    // mock LP report
    const rows = Array.from({ length: fundData.lpCount }).map((_, i) => ({
      lp_id: `LP-${String(i+1).padStart(3,'0')}`,
      capital_called: (Math.random()*5+1).toFixed(2)+"M",
      distributed: (Math.random()*4).toFixed(2)+"M",
      nav: (Math.random()*30+5).toFixed(2)+"M",
      irr: (Math.random()*20).toFixed(1)+"%",
    }));
    downloadCSV(`lp_report_${new Date().toISOString().slice(0,10)}.csv`, rows);
    setShowLpReport(false);
  };

  const handleCalculateNAV = () => {
    // simple mock calc
    const base = fundData.totalCalled - fundData.totalDistributed;
    const marketMove = (Math.random()*0.06 - 0.02); // -2% to +4%
    const calc = Math.round((base * (1 + marketMove)) / 1_000_000);
    setNavResult({ base, marketMove, navMillions: calc });
  };

  // Modal primitive
  const Modal = ({ title, onClose, children, width = 'max-w-2xl' }) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div
        className="absolute inset-0 bg-black/50"
        role="button"
        tabIndex={0}
        onClick={onClose}
        onKeyDown={(e) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') onClose(); }}
        aria-label="Close"
      />
      <div className={`relative bg-white rounded-xl shadow-xl w-full ${width}`}>
        <div className="px-6 py-4 border-b flex items-center justify-between">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-muted-foreground" aria-label="Close modal">×</button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
  Modal.propTypes = {
    title: PropTypes.string.isRequired,
    onClose: PropTypes.func.isRequired,
    children: PropTypes.node,
    width: PropTypes.string,
  };

  // Helper fns to avoid nested ternaries
  const statColorClass = (color) => {
    switch (color) {
      case 'green': return 'bg-success/10 text-success';
      case 'blue': return 'bg-primary/10 text-primary';
      case 'purple': return 'bg-purple-100 text-primary';
      default: return 'bg-muted text-muted-foreground';
    }
  };
  const activityColorClass = (type) => {
    switch (type) {
      case 'capital_call': return 'bg-primary/10 text-primary';
      case 'distribution': return 'bg-success/10 text-success';
      case 'nav_calculation': return 'bg-purple-100 text-primary';
      default: return 'bg-orange-100 text-warning';
    }
  };
  const taskPriorityClass = (priority) => {
    switch (priority) {
      case 'high': return 'bg-destructive/10 text-red-800';
      case 'medium': return 'bg-warning/10 text-yellow-800';
      default: return 'bg-success/10 text-green-800';
    }
  };

  // Extracted OverviewDashboard to top-level to satisfy lint rule about inner components
  const OverviewDashboard = ({ quickStats, recentActivity, upcomingTasks, setShowCapitalCall, setShowDistribution, setShowNavCalc, handleCalculateNAV, setShowLpReport, setShowCompliance, setShowSettings }) => (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {quickStats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-xl shadow-sm border border-border p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                <p className="text-2xl font-bold text-foreground mt-1">{stat.value}</p>
                <div className={`flex items-center mt-2 text-sm ${stat.trend === 'up' ? 'text-success' : stat.trend === 'down' ? 'text-destructive' : 'text-muted-foreground'}`}>
                  {stat.trend === 'up' && <ArrowUpRight size={16} className="mr-1" />}
                  {stat.trend === 'down' && <ArrowDownRight size={16} className="mr-1" />}
                  <span>{stat.change}</span>
                </div>
              </div>
              <div className={`p-3 rounded-lg ${statColorClass(stat.color)}`}>
                <stat.icon size={24} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-border">
          <div className="p-6 border-b border-border">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-foreground">Recent Activity</h3>
              <button className="text-primary hover:text-primary text-sm font-medium">
                View All
              </button>
            </div>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${activityColorClass(activity.type)}`}>
                      {activity.type === 'capital_call' && <Upload size={20} />}
                      {activity.type === 'distribution' && <Download size={20} />}
                      {activity.type === 'nav_calculation' && <Calculator size={20} />}
                      {activity.type === 'lp_report' && <FileText size={20} />}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{activity.description}</p>
                      <p className="text-sm text-muted-foreground">{activity.date}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-foreground">{activity.amount}</p>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${activity.status === 'completed' ? 'bg-success/10 text-green-800' : activity.status === 'in_progress' ? 'bg-warning/10 text-yellow-800' : 'bg-muted text-foreground'}`}>
                      {activity.status === 'completed' && <CheckCircle size={12} className="mr-1" />}
                      {activity.status === 'in_progress' && <Clock size={12} className="mr-1" />}
                      {activity.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Upcoming Tasks */}
        <div className="bg-white rounded-xl shadow-sm border border-border">
          <div className="p-6 border-b border-border">
            <h3 className="text-lg font-semibold text-foreground">Upcoming Tasks</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {upcomingTasks.map((task) => (
                <div key={task.id} className="p-3 border border-border rounded-lg">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-foreground text-sm">{task.task}</p>
                      <p className="text-xs text-muted-foreground mt-1">Due: {task.dueDate}</p>
                      <p className="text-xs text-muted-foreground">Assigned: {task.assignee}</p>
                    </div>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${taskPriorityClass(task.priority)}`}>
                      {task.priority}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {[
            { label: 'New Capital Call', icon: Upload, color: 'blue', onClick: ()=> setShowCapitalCall(true) },
            { label: 'Process Distribution', icon: Download, color: 'green', onClick: ()=> setShowDistribution(true) },
            { label: 'Calculate NAV', icon: Calculator, color: 'purple', onClick: ()=> { setShowNavCalc(true); handleCalculateNAV(); } },
            { label: 'Generate LP Report', icon: FileText, color: 'orange', onClick: ()=> setShowLpReport(true) },
            { label: 'Compliance Check', icon: CheckCircle, color: 'teal', onClick: ()=> setShowCompliance(true) },
            { label: 'Fund Settings', icon: Settings, color: 'gray', onClick: ()=> setShowSettings(true) }
          ].map((action) => (
            <button
              key={action.label}
              onClick={action.onClick}
              className={`p-4 rounded-lg border-2 border-dashed border-border hover:border-${action.color}-400 hover:bg-${action.color}-50 transition-colors group`}
            >
              <action.icon size={24} className={`mx-auto mb-2 text-gray-400 group-hover:text-${action.color}-600`} />
              <p className="text-sm font-medium text-muted-foreground group-hover:text-foreground">{action.label}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <OverviewDashboard 
            quickStats={quickStats}
            recentActivity={recentActivity}
            upcomingTasks={upcomingTasks}
            setShowCapitalCall={setShowCapitalCall}
            setShowDistribution={setShowDistribution}
            setShowNavCalc={setShowNavCalc}
            handleCalculateNAV={handleCalculateNAV}
            setShowLpReport={setShowLpReport}
            setShowCompliance={setShowCompliance}
            setShowSettings={setShowSettings}
          />
        );
      // Institutional-Grade Components
      case 'advanced-nav':
        return <AdvancedNAVEngine />;
      case 'real-time-pricing':
        return <RealtimePricingHub />;
      case 'waterfall-calc':
        return <WaterfallCalculator />;
      case 'automated-reporting':
        return <AutomatedReportingEngine />;
      case 'lp-communication':
        return <LPCommunicationCenter />;
      case 'capital-accounts':
        return <CapitalAccountManager />;
      case 'regulatory-compliance':
        return <RegulatoryComplianceHub />;
      case 'audit-management':
        return <AuditManagementCenter />;
      case 'tax-administration':
        return <TaxAdministrationEngine />;
      case 'operational-risk':
        return <OperationalRiskMonitor />;
      
      // Legacy Components (for backward compatibility)
      case 'nav-calculation':
        return <NAVCalculator />;
      case 'lp-reporting':
        return <LPReporting />;
      case 'cash-flow':
        return <CashFlowManager />;
      case 'waterfall':
        return <WaterfallDistributor />;
      case 'compliance':
        return <ComplianceTracker />;
      
      default:
        return (
          <OverviewDashboard 
            quickStats={quickStats}
            recentActivity={recentActivity}
            upcomingTasks={upcomingTasks}
            setShowCapitalCall={setShowCapitalCall}
            setShowDistribution={setShowDistribution}
            setShowNavCalc={setShowNavCalc}
            handleCalculateNAV={handleCalculateNAV}
            setShowLpReport={setShowLpReport}
            setShowCompliance={setShowCompliance}
            setShowSettings={setShowSettings}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="max-w-7xl mx-auto padding-rhythm-lg">
        {/* Page Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4">
            <DollarSign className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-3">Fund Administration Hub</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Institutional-grade fund administration platform with advanced NAV calculations, LP reporting, and regulatory compliance</p>
        </div>
        
        <PageScaffold
          header={
            <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl shadow-subtle mb-8">
              <PageToolbar
                title=""
                subtitle=""
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            primaryActions={[
              { key: 'new-transaction', label: 'New Transaction', icon: 'Plus', onClick: () => {} },
            ]}
            secondaryActions={[]}
            rightNode={<QuickActionToolbar context={`institutional-fund-admin:${activeTab}`} />}
          />
              <div className="px-6 py-2">
                <Breadcrumb
                  items={[
                    { label: 'Dashboard', path: '/dashboard', icon: 'Home' },
                    { label: 'Fund Administration', path: '/fund-administration', active: true }
                  ]}
                />
              </div>
            </div>
          }
    >
          {/* Quiet summary band */}
          <div className="mb-8">
            <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl shadow-subtle">
              <div className="p-8">
                <div className="grid grid-cols-12 gap-8">
                <div className="col-span-12 md:col-span-3">
                  <div className="p-4 bg-muted/30 rounded-lg">
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Total NAV</div>
                    <div className="text-2xl font-bold text-foreground">{`$${(fundData.netAssetValue / 1_000_000).toFixed(0)}M`}</div>
                  </div>
                </div>
                <div className="col-span-12 md:col-span-3">
                  <div className="p-4 bg-muted/30 rounded-lg">
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Capital Called</div>
                    <div className="text-2xl font-bold text-foreground">{`$${(fundData.totalCalled / 1_000_000).toFixed(0)}M`}</div>
                  </div>
                </div>
                <div className="col-span-12 md:col-span-3">
                  <div className="p-4 bg-muted/30 rounded-lg">
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Distributions</div>
                    <div className="text-2xl font-bold text-foreground">{`$${(fundData.totalDistributed / 1_000_000).toFixed(0)}M`}</div>
                  </div>
                </div>
                <div className="col-span-12 md:col-span-3">
                  <div className="p-4 bg-muted/30 rounded-lg">
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">LPs</div>
                    <div className="text-2xl font-bold text-foreground">{fundData.lpCount}</div>
                  </div>
                </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content area */}
      <div className="px-4 md:px-6 mt-6">
        <div className="surface">
          <div className="rhythm-card">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
              >
                {renderActiveTab()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Modals for Quick Actions */}
      {showCapitalCall && (
        <Modal title="New Capital Call" onClose={()=> setShowCapitalCall(false)}>
          <form className="space-y-4" onSubmit={(e)=>{ e.preventDefault(); setShowCapitalCall(false); }}>
            <div>
              <label className="block text-sm font-medium mb-1">Call Amount (USD)</label>
              <input type="number" className="w-full border rounded px-3 py-2" required min={0} step={100000} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Due Date</label>
              <input type="date" className="w-full border rounded px-3 py-2" required />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" className="px-4 py-2 border rounded" onClick={()=> setShowCapitalCall(false)}>Cancel</button>
              <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Create</button>
            </div>
          </form>
        </Modal>
      )}

      {showDistribution && (
        <Modal title="Process Distribution" onClose={()=> setShowDistribution(false)}>
          <form className="space-y-4" onSubmit={(e)=>{ e.preventDefault(); setShowDistribution(false); }}>
            <div>
              <label className="block text-sm font-medium mb-1">Distribution Amount (USD)</label>
              <input type="number" className="w-full border rounded px-3 py-2" required min={0} step={100000} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Distribution Date</label>
              <input type="date" className="w-full border rounded px-3 py-2" required />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" className="px-4 py-2 border rounded" onClick={()=> setShowDistribution(false)}>Cancel</button>
              <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded">Process</button>
            </div>
          </form>
        </Modal>
      )}

      {showNavCalc && (
        <Modal title="NAV Calculation" onClose={()=> setShowNavCalc(false)}>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between"><span>Base (Called - Distributed)</span><span className="font-semibold">${((navResult?.base||0)/1_000_000).toFixed(0)}M</span></div>
            <div className="flex items-center justify-between"><span>Market Move</span><span className="font-semibold">{Math.round((navResult?.marketMove||0)*1000)/10}%</span></div>
            <div className="flex items-center justify-between border-t pt-2"><span>Estimated NAV</span><span className="text-lg font-bold">${navResult?.navMillions || 0}M</span></div>
            <div className="flex justify-end">
              <button onClick={()=> { handleCalculateNAV(); }} className="px-3 py-2 bg-purple-600 text-white rounded">Recalculate</button>
            </div>
          </div>
        </Modal>
      )}

      {showLpReport && (
        <Modal title="Generate LP Report" onClose={()=> setShowLpReport(false)}>
          <div className="space-y-4 text-sm">
            <p>Generate a CSV summary for all LPs for quick review.</p>
            <div className="flex justify-end gap-2">
              <button className="px-4 py-2 border rounded" onClick={()=> setShowLpReport(false)}>Cancel</button>
              <button className="px-4 py-2 bg-orange-600 text-white rounded" onClick={handleGenerateLPReport}>Generate CSV</button>
            </div>
          </div>
        </Modal>
      )}

      {showCompliance && (
        <Modal title="Compliance Check" onClose={()=> setShowCompliance(false)}>
          <div className="space-y-3 text-sm">
            {[{name:'Position Limits',status:'Pass'},{name:'Sector Concentration',status:'Warn'},{name:'Leverage Ratio',status:'Pass'}].map((r)=> (
              <div key={r.name} className="flex items-center justify-between p-2 border rounded">
                <span>{r.name}</span>
                <span className={`text-xs px-2 py-1 rounded-full ${r.status==='Pass'?'bg-success/10 text-success': 'bg-warning/10 text-warning'}`}>{r.status}</span>
              </div>
            ))}
            <div className="flex justify-end">
              <button className="px-4 py-2 bg-teal-600 text-white rounded" onClick={()=> setShowCompliance(false)}>Done</button>
            </div>
          </div>
        </Modal>
      )}

      {showSettings && (
        <Modal title="Fund Settings" onClose={()=> setShowSettings(false)}>
          <div className="space-y-4 text-sm">
            <div>
              <label className="block text-sm font-medium mb-1">Fund Name</label>
              <input className="w-full border rounded px-3 py-2" defaultValue="CPP Fund I" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Reporting Currency</label>
              <select className="w-full border rounded px-3 py-2" defaultValue="USD">
                <option>USD</option><option>EUR</option><option>GBP</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button className="px-4 py-2 border rounded" onClick={()=> setShowSettings(false)}>Close</button>
              <button className="px-4 py-2 bg-gray-900 text-white rounded" onClick={()=> setShowSettings(false)}>Save</button>
            </div>
          </div>
        </Modal>
      )}
        </PageScaffold>
      </div>
    </div>
  );
};

export default FundAdministrationHub;
