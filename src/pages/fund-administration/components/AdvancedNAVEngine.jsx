/**
 * Advanced NAV Calculation Engine
 * Institutional-grade multi-asset valuation platform with fair value methodology
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Calculator,
  TrendingUp,
  TrendingDown,
  DollarSign,
  PieChart,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  Clock,
  Zap,
  Target,
  Activity,
  Database,
  FileText,
  Settings
} from 'lucide-react';

const AdvancedNAVEngine = () => {
  const [activeView, setActiveView] = useState('overview');
  const [calculations, setCalculations] = useState({
    totalNAV: 485750000,
    lastCalculated: new Date().toISOString(),
    portfolioValue: 425000000,
    cashPosition: 35750000,
    otherAssets: 25000000,
    liabilities: 0,
    unrealizedGains: 42500000,
    realizedGains: 18250000
  });

  const [assetBreakdown] = useState([
    {
      id: 1,
      company: 'TechCorp Solutions',
      sector: 'Technology',
      fairValue: 85000000,
      costBasis: 65000000,
      unrealizedGain: 20000000,
      methodology: 'Market Multiple',
      lastValuation: '2024-12-31',
      confidence: 'High',
      riskRating: 'Medium'
    },
    {
      id: 2,
      company: 'Healthcare Innovations',
      sector: 'Healthcare',
      fairValue: 72000000,
      costBasis: 58000000,
      unrealizedGain: 14000000,
      methodology: 'DCF',
      lastValuation: '2024-12-31',
      confidence: 'Medium',
      riskRating: 'Low'
    },
    {
      id: 3,
      company: 'Industrial Dynamics',
      sector: 'Manufacturing',
      fairValue: 95000000,
      costBasis: 78000000,
      unrealizedGain: 17000000,
      methodology: 'Asset-Based',
      lastValuation: '2024-12-31',
      confidence: 'High',
      riskRating: 'Medium'
    },
    {
      id: 4,
      company: 'Consumer Brands Co',
      sector: 'Consumer',
      fairValue: 68000000,
      costBasis: 55000000,
      unrealizedGain: 13000000,
      methodology: 'Market Multiple',  
      lastValuation: '2024-12-31',
      confidence: 'Medium',
      riskRating: 'High'
    },
    {
      id: 5,
      company: 'Financial Services Group',
      sector: 'Financial Services',
      fairValue: 105000000,
      costBasis: 88000000,
      unrealizedGain: 17000000,
      methodology: 'Market Multiple',
      lastValuation: '2024-12-31',
      confidence: 'High',
      riskRating: 'Low'
    }
  ]);

  const [methodologies] = useState([
    {
      name: 'Market Multiple',
      description: 'Valuation based on comparable public company multiples',
      applicability: 'High liquidity, mature companies',
      confidence: 'High',
      usage: '45%'
    },
    {
      name: 'Discounted Cash Flow (DCF)',
      description: 'Present value of projected future cash flows',
      applicability: 'Stable, predictable cash flows',
      confidence: 'Medium',
      usage: '30%'
    },
    {
      name: 'Asset-Based',
      description: 'Valuation based on underlying asset values',
      applicability: 'Asset-heavy, tangible businesses',
      confidence: 'High',
      usage: '15%'
    },
    {
      name: 'Revenue Multiple',
      description: 'Valuation based on revenue multiples',
      applicability: 'Growth companies, SaaS businesses',
      confidence: 'Medium',
      usage: '10%'
    }
  ]);

  const [complianceStatus] = useState({
    gaap: { status: 'Compliant', lastCheck: '2024-12-31', items: ['ASC 820', 'ASC 946'] },
    ifrs: { status: 'Compliant', lastCheck: '2024-12-31', items: ['IFRS 13', 'IFRS 10'] },
    ilpa: { status: 'Compliant', lastCheck: '2024-12-31', items: ['Valuation Guidelines 3.0'] },
    sec: { status: 'Under Review', lastCheck: '2024-12-30', items: ['Investment Advisers Act'] }
  });

  const views = [
    { id: 'overview', label: 'NAV Overview', icon: PieChart },
    { id: 'assets', label: 'Asset Breakdown', icon: BarChart3 },
    { id: 'methodologies', label: 'Valuation Methods', icon: Target },
    { id: 'compliance', label: 'Compliance', icon: CheckCircle },
    { id: 'analytics', label: 'Performance Analytics', icon: Activity }
  ];

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatPercent = (value) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  const getConfidenceColor = (confidence) => {
    switch (confidence) {
      case 'High': return 'bg-success/10 text-green-800';
      case 'Medium': return 'bg-warning/10 text-yellow-800';
      case 'Low': return 'bg-destructive/10 text-red-800';
      default: return 'bg-muted text-foreground';
    }
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'Low': return 'bg-success/10 text-green-800';
      case 'Medium': return 'bg-warning/10 text-yellow-800';
      case 'High': return 'bg-destructive/10 text-red-800';
      default: return 'bg-muted text-foreground';
    }
  };

  const getComplianceIcon = (status) => {
    switch (status) {
      case 'Compliant': return <CheckCircle className="w-5 h-5 text-success" />;
      case 'Under Review': return <Clock className="w-5 h-5 text-warning" />;
      case 'Non-Compliant': return <AlertTriangle className="w-5 h-5 text-destructive" />;
      default: return <AlertTriangle className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* NAV Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-sm border border-border p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total NAV</p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {formatCurrency(calculations.totalNAV)}
              </p>
              <div className="flex items-center mt-2 text-sm text-success">
                <TrendingUp size={16} className="mr-1" />
                <span>+8.2% QoQ</span>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-primary/10 text-primary">
              <Calculator size={24} />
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
              <p className="text-sm font-medium text-muted-foreground">Portfolio Value</p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {formatCurrency(calculations.portfolioValue)}
              </p>
              <p className="text-sm text-muted-foreground mt-2">87.5% of NAV</p>
            </div>
            <div className="p-3 rounded-lg bg-success/10 text-success">
              <PieChart size={24} />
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
              <p className="text-sm font-medium text-muted-foreground">Unrealized Gains</p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {formatCurrency(calculations.unrealizedGains)}
              </p>
              <div className="flex items-center mt-2 text-sm text-success">
                <TrendingUp size={16} className="mr-1" />
                <span>+15.3% YTD</span>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-purple-100 text-primary">
              <TrendingUp size={24} />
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
              <p className="text-sm font-medium text-muted-foreground">Cash Position</p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {formatCurrency(calculations.cashPosition)}
              </p>
              <p className="text-sm text-muted-foreground mt-2">7.4% of NAV</p>
            </div>
            <div className="p-3 rounded-lg bg-orange-100 text-warning">
              <DollarSign size={24} />
            </div>
          </div>
        </motion.div>
      </div>

      {/* NAV Components Breakdown */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">NAV Components</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-4 h-4 bg-primary/50 rounded"></div>
              <span className="font-medium text-foreground">Portfolio Investments</span>
            </div>
            <div className="text-right">
              <p className="font-semibold text-foreground">{formatCurrency(calculations.portfolioValue)}</p>
              <p className="text-sm text-muted-foreground">87.5%</p>
            </div>
          </div>
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-4 h-4 bg-success/50 rounded"></div>
              <span className="font-medium text-foreground">Cash & Cash Equivalents</span>
            </div>
            <div className="text-right">
              <p className="font-semibold text-foreground">{formatCurrency(calculations.cashPosition)}</p>
              <p className="text-sm text-muted-foreground">7.4%</p>
            </div>
          </div>
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-4 h-4 bg-purple-500 rounded"></div>
              <span className="font-medium text-foreground">Other Assets</span>
            </div>
            <div className="text-right">
              <p className="font-semibold text-foreground">{formatCurrency(calculations.otherAssets)}</p>
              <p className="text-sm text-muted-foreground">5.1%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">NAV Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Recalculate NAV', icon: Calculator, color: 'blue' },
            { label: 'Update Valuations', icon: TrendingUp, color: 'green' },
            { label: 'Generate Report', icon: FileText, color: 'purple' },
            { label: 'Audit Trail', icon: Database, color: 'orange' }
          ].map((action) => (
            <button
              key={action.label}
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

  const renderAssetBreakdown = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">Portfolio Holdings</h3>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Update Valuations
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Company</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Sector</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Fair Value</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Cost Basis</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Unrealized Gain</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Method</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Confidence</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Risk</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {assetBreakdown.map((asset) => (
                <tr key={asset.id} className="hover:bg-muted/50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-foreground">{asset.company}</div>
                    <div className="text-sm text-muted-foreground">Last valued: {asset.lastValuation}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{asset.sector}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-foreground">{formatCurrency(asset.fairValue)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-foreground">{formatCurrency(asset.costBasis)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-success">{formatCurrency(asset.unrealizedGain)}</div>
                    <div className="text-xs text-muted-foreground">
                      {formatPercent((asset.unrealizedGain / asset.costBasis))}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{asset.methodology}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getConfidenceColor(asset.confidence)}`}>
                      {asset.confidence}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRiskColor(asset.riskRating)}`}>
                      {asset.riskRating}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderMethodologies = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {methodologies.map((method, index) => (
          <motion.div
            key={method.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-xl shadow-sm border border-border p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">{method.name}</h3>
              <div className="text-2xl font-bold text-primary">{method.usage}</div>
            </div>
            <p className="text-muted-foreground mb-4">{method.description}</p>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Applicability:</span>
                <span className="text-sm font-medium text-foreground">{method.applicability}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Confidence Level:</span>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getConfidenceColor(method.confidence)}`}>
                  {method.confidence}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );

  const renderCompliance = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {Object.entries(complianceStatus).map(([key, status]) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-sm border border-border p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">{key.toUpperCase()}</h3>
              {getComplianceIcon(status.status)}
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Status:</span>
                <span className={`text-sm font-medium ${status.status === 'Compliant' ? 'text-success' : status.status === 'Under Review' ? 'text-warning' : 'text-destructive'}`}>
                  {status.status}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Last Check:</span>
                <span className="text-sm text-foreground">{status.lastCheck}</span>
              </div>
              <div>
                <span className="text-sm text-muted-foreground">Requirements:</span>
                <div className="mt-1 space-y-1">
                  {status.items.map((item, index) => (
                    <div key={index} className="flex items-center text-sm text-foreground">
                      <CheckCircle size={12} className="mr-2 text-green-500" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Performance Attribution</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Market Performance</span>
              <span className="text-sm font-medium text-success">+12.5%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Alpha Generation</span>
              <span className="text-sm font-medium text-primary">+3.2%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Sector Allocation</span>
              <span className="text-sm font-medium text-primary">+1.8%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Currency Impact</span>
              <span className="text-sm font-medium text-destructive">-0.3%</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Risk Metrics</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Portfolio Beta</span>
              <span className="text-sm font-medium text-foreground">1.15</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Volatility</span>
              <span className="text-sm font-medium text-foreground">18.5%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Max Drawdown</span>
              <span className="text-sm font-medium text-destructive">-8.2%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Sharpe Ratio</span>
              <span className="text-sm font-medium text-success">1.85</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Valuation Quality</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">High Confidence</span>
              <span className="text-sm font-medium text-success">75%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Medium Confidence</span>
              <span className="text-sm font-medium text-warning">20%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Low Confidence</span>
              <span className="text-sm font-medium text-destructive">5%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Last Updated</span>
              <span className="text-sm font-medium text-foreground">Today</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeView) {
      case 'overview': return renderOverview();
      case 'assets': return renderAssetBreakdown();
      case 'methodologies': return renderMethodologies();
      case 'compliance': return renderCompliance();
      case 'analytics': return renderAnalytics();
      default: return renderOverview();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 rounded-lg bg-primary/10 text-primary">
              <Calculator size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground">Advanced NAV Engine</h2>
              <p className="text-muted-foreground">Multi-asset valuation platform with fair value methodology</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex items-center text-sm text-muted-foreground">
              <Clock size={16} className="mr-1" />
              Last calculated: {new Date(calculations.lastCalculated).toLocaleString()}
            </div>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center">
              <Zap size={16} className="mr-2" />
              Recalculate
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

export default AdvancedNAVEngine;