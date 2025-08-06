/**
 * Tax Administration Engine
 * Institutional-grade tax calculation and reporting across jurisdictions
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calculator,
  Globe,
  FileText,
  TrendingUp,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  Download,
  Upload,
  Eye,
  Edit,
  Plus,
  DollarSign,
  Target,
  BarChart3,
  PieChart,
  MapPin,
  Settings
} from 'lucide-react';

const TaxAdministrationEngine = () => {
  const [activeView, setActiveView] = useState('overview');
  const [selectedJurisdiction, setSelectedJurisdiction] = useState('all');
  const [taxYear, setTaxYear] = useState('2024');

  // Mock tax data
  const jurisdictions = [
    {
      id: 'us',
      name: 'United States',
      code: 'US',
      taxRate: 21,
      filingDeadline: '2025-03-15',
      status: 'current',
      estimatedLiability: 2850000,
      provisionalPayments: 2400000,
      refundDue: 0,
      withholdingTax: 0,
      complexity: 'High'
    },
    {
      id: 'uk',
      name: 'United Kingdom',
      code: 'UK',
      taxRate: 25,
      filingDeadline: '2025-01-31',
      status: 'filed',
      estimatedLiability: 1250000,
      provisionalPayments: 1180000,
      refundDue: 0,
      withholdingTax: 70000,
      complexity: 'Medium'
    },
    {
      id: 'de',
      name: 'Germany',
      code: 'DE',
      taxRate: 30,
      filingDeadline: '2025-05-31',
      status: 'pending',
      estimatedLiability: 950000,
      provisionalPayments: 850000,
      refundDue: 0,
      withholdingTax: 100000,
      complexity: 'High'
    },
    {
      id: 'sg',
      name: 'Singapore',
      code: 'SG',
      taxRate: 17,
      filingDeadline: '2025-04-15',
      status: 'current',
      estimatedLiability: 680000,
      provisionalPayments: 650000,
      refundDue: 0,
      withholdingTax: 30000,
      complexity: 'Low'
    },
    {
      id: 'lu',
      name: 'Luxembourg',
      code: 'LU',
      taxRate: 24.94,
      filingDeadline: '2025-03-31',
      status: 'reviewed',
      estimatedLiability: 420000,
      provisionalPayments: 400000,
      refundDue: 0,
      withholdingTax: 20000,
      complexity: 'Medium'
    }
  ];

  const taxCalculations = [
    {
      id: 'calc_001',
      entity: 'Fund I LP',
      jurisdiction: 'US',
      taxableIncome: 15750000,
      taxLiability: 2850000,
      effectiveRate: 18.1,
      deductions: 2100000,
      credits: 125000,
      status: 'calculated',
      lastUpdated: '2024-12-30'
    },
    {
      id: 'calc_002',
      entity: 'Fund I GP Ltd',
      jurisdiction: 'UK',
      taxableIncome: 5200000,
      taxLiability: 1250000,
      effectiveRate: 24.0,
      deductions: 180000,
      credits: 30000,
      status: 'filed',
      lastUpdated: '2024-11-15'
    },
    {
      id: 'calc_003',
      entity: 'Fund I Holdings GmbH',
      jurisdiction: 'DE',
      taxableIncome: 3850000,
      taxLiability: 950000,
      effectiveRate: 24.7,
      deductions: 315000,
      credits: 50000,
      status: 'draft',
      lastUpdated: '2024-12-28'
    }
  ];

  const complianceItems = [
    {
      id: 'comp_001',
      jurisdiction: 'US',
      requirement: 'Form 1065 Partnership Return',
      dueDate: '2025-03-15',
      status: 'in_progress',
      priority: 'High',
      assignee: 'Tax Team',
      completionRate: 75
    },
    {
      id: 'comp_002',
      jurisdiction: 'UK',
      requirement: 'Corporation Tax Return CT600',
      dueDate: '2025-01-31',
      status: 'filed',
      priority: 'High',
      assignee: 'UK Tax Advisor',
      completionRate: 100
    },
    {
      id: 'comp_003',
      jurisdiction: 'DE',
      requirement: 'Körperschaftsteuererklärung',
      dueDate: '2025-05-31',
      status: 'pending',
      priority: 'Medium',
      assignee: 'German Tax Counsel',
      completionRate: 25
    },
    {
      id: 'comp_004',
      jurisdiction: 'SG',
      requirement: 'Form C-S Company Tax Return',
      dueDate: '2025-04-15',
      status: 'prepared',
      priority: 'Medium',
      assignee: 'Singapore Office',
      completionRate: 90
    }
  ];

  const views = [
    { id: 'overview', label: 'Tax Overview', icon: Target },
    { id: 'jurisdictions', label: 'Jurisdictions', icon: Globe },
    { id: 'calculations', label: 'Tax Calculations', icon: Calculator },
    { id: 'compliance', label: 'Compliance Tracking', icon: CheckCircle },
    { id: 'analytics', label: 'Tax Analytics', icon: TrendingUp }
  ];

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatPercent = (value) => `${value.toFixed(1)}%`;

  const getStatusColor = (status) => {
    switch (status) {
      case 'filed': return 'bg-success/10 text-green-800';
      case 'calculated': return 'bg-primary/10 text-blue-800';
      case 'in_progress': return 'bg-warning/10 text-yellow-800';
      case 'prepared': return 'bg-purple-100 text-purple-800';
      case 'pending': return 'bg-muted text-foreground';
      case 'draft': return 'bg-orange-100 text-orange-800';
      case 'reviewed': return 'bg-indigo-100 text-indigo-800';
      default: return 'bg-muted text-foreground';
    }
  };

  const getComplexityColor = (complexity) => {
    switch (complexity) {
      case 'High': return 'bg-destructive/10 text-red-800';
      case 'Medium': return 'bg-warning/10 text-yellow-800';
      case 'Low': return 'bg-success/10 text-green-800';
      default: return 'bg-muted text-foreground';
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
      {/* Global Tax Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-sm border border-border p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Tax Liability</p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {formatCurrency(jurisdictions.reduce((sum, j) => sum + j.estimatedLiability, 0))}
              </p>
              <p className="text-sm text-primary mt-2">Across 5 jurisdictions</p>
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
              <p className="text-sm font-medium text-muted-foreground">Payments Made</p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {formatCurrency(jurisdictions.reduce((sum, j) => sum + j.provisionalPayments, 0))}
              </p>
              <p className="text-sm text-success mt-2">94.2% of liability</p>
            </div>
            <div className="p-3 rounded-lg bg-success/10 text-success">
              <DollarSign size={24} />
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
              <p className="text-sm font-medium text-muted-foreground">Withholding Tax</p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {formatCurrency(jurisdictions.reduce((sum, j) => sum + j.withholdingTax, 0))}
              </p>
              <p className="text-sm text-primary mt-2">Cross-border income</p>
            </div>
            <div className="p-3 rounded-lg bg-purple-100 text-primary">
              <Globe size={24} />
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
              <p className="text-sm font-medium text-muted-foreground">Effective Rate</p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {formatPercent(taxCalculations.reduce((sum, calc) => sum + calc.effectiveRate, 0) / taxCalculations.length)}
              </p>
              <p className="text-sm text-warning mt-2">Blended average</p>
            </div>
            <div className="p-3 rounded-lg bg-orange-100 text-warning">
              <TrendingUp size={24} />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Jurisdiction Status Map */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-6">Tax Jurisdiction Status</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {jurisdictions.map((jurisdiction) => (
            <div key={jurisdiction.id} className="p-4 border border-border rounded-lg hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <MapPin size={16} className="text-gray-400" />
                  <h4 className="font-semibold text-foreground">{jurisdiction.name}</h4>
                </div>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(jurisdiction.status)}`}>
                  {jurisdiction.status}
                </span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax Rate:</span>
                  <span className="font-medium text-foreground">{formatPercent(jurisdiction.taxRate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Liability:</span>
                  <span className="font-medium text-foreground">{formatCurrency(jurisdiction.estimatedLiability)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Filing Deadline:</span>
                  <span className="font-medium text-foreground">{jurisdiction.filingDeadline}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Complexity:</span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getComplexityColor(jurisdiction.complexity)}`}>
                    {jurisdiction.complexity}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Upcoming Deadlines */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Upcoming Tax Deadlines</h3>
        <div className="space-y-3">
          {complianceItems
            .filter(item => item.status !== 'filed')
            .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
            .slice(0, 4)
            .map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    item.priority === 'High' ? 'bg-destructive/50' : 'bg-warning/50'
                  }`} />
                  <div>
                    <p className="font-medium text-foreground">{item.requirement}</p>
                    <p className="text-sm text-muted-foreground">{item.jurisdiction} • {item.assignee}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-foreground">{item.dueDate}</p>
                  <p className="text-xs text-muted-foreground">{item.completionRate}% complete</p>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <button className="p-6 bg-white border border-border rounded-xl hover:shadow-md transition-shadow text-left">
          <Calculator className="text-primary mb-3" size={24} />
          <h4 className="font-semibold text-foreground mb-2">Calculate Tax</h4>
          <p className="text-sm text-muted-foreground">Run tax calculations for entities and jurisdictions</p>
        </button>
        <button className="p-6 bg-white border border-border rounded-xl hover:shadow-md transition-shadow text-left">
          <FileText className="text-success mb-3" size={24} />
          <h4 className="font-semibold text-foreground mb-2">Generate Returns</h4>
          <p className="text-sm text-muted-foreground">Prepare and file tax returns across jurisdictions</p>
        </button>
        <button className="p-6 bg-white border border-border rounded-xl hover:shadow-md transition-shadow text-left">
          <Globe className="text-primary mb-3" size={24} />
          <h4 className="font-semibold text-foreground mb-2">Treaty Analysis</h4>
          <p className="text-sm text-muted-foreground">Analyze double taxation treaties and benefits</p>
        </button>
        <button className="p-6 bg-white border border-border rounded-xl hover:shadow-md transition-shadow text-left">
          <TrendingUp className="text-warning mb-3" size={24} />
          <h4 className="font-semibold text-foreground mb-2">Tax Planning</h4>
          <p className="text-sm text-muted-foreground">Strategic tax planning and optimization</p>
        </button>
      </div>
    </div>
  );

  const renderJurisdictions = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">Tax Jurisdictions</h3>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Plus size={16} className="mr-2" />
              Add Jurisdiction
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Jurisdiction</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Tax Rate</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">Est. Liability</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">Payments Made</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">Withholding</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Filing Deadline</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Complexity</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-muted-foreground uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {jurisdictions.map((jurisdiction) => (
                <tr key={jurisdiction.id} className="hover:bg-muted/50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <MapPin size={16} className="mr-2 text-gray-400" />
                      <div>
                        <div className="font-medium text-foreground">{jurisdiction.name}</div>
                        <div className="text-sm text-muted-foreground">{jurisdiction.code}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                    {formatPercent(jurisdiction.taxRate)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium text-foreground">
                    {formatCurrency(jurisdiction.estimatedLiability)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-foreground">
                    {formatCurrency(jurisdiction.provisionalPayments)}
                    <div className="text-xs text-muted-foreground">
                      {formatPercent((jurisdiction.provisionalPayments / jurisdiction.estimatedLiability) * 100)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-foreground">
                    {formatCurrency(jurisdiction.withholdingTax)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                    {jurisdiction.filingDeadline}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(jurisdiction.status)}`}>
                      {jurisdiction.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getComplexityColor(jurisdiction.complexity)}`}>
                      {jurisdiction.complexity}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                    <div className="flex items-center justify-center space-x-2">
                      <button className="text-primary hover:text-blue-900">
                        <Eye size={16} />
                      </button>
                      <button className="text-muted-foreground hover:text-foreground">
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

  const renderCalculations = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">Tax Calculations</h3>
            <div className="flex items-center space-x-3">
              <select className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500">
                <option value="2024">Tax Year 2024</option>
                <option value="2023">Tax Year 2023</option>
                <option value="2022">Tax Year 2022</option>
              </select>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                <Calculator size={16} className="mr-2" />
                New Calculation
              </button>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Entity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Jurisdiction</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">Taxable Income</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">Tax Liability</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">Effective Rate</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">Deductions</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">Credits</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-muted-foreground uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {taxCalculations.map((calc) => (
                <tr key={calc.id} className="hover:bg-muted/50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-foreground">{calc.entity}</div>
                    <div className="text-sm text-muted-foreground">Last updated: {calc.lastUpdated}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{calc.jurisdiction}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-foreground">
                    {formatCurrency(calc.taxableIncome)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium text-foreground">
                    {formatCurrency(calc.taxLiability)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-foreground">
                    {formatPercent(calc.effectiveRate)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-foreground">
                    {formatCurrency(calc.deductions)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-foreground">
                    {formatCurrency(calc.credits)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(calc.status)}`}>
                      {calc.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                    <div className="flex items-center justify-center space-x-2">
                      <button className="text-primary hover:text-blue-900">
                        <Eye size={16} />
                      </button>
                      <button className="text-muted-foreground hover:text-foreground">
                        <Edit size={16} />
                      </button>
                      <button className="text-success hover:text-green-900">
                        <Download size={16} />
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

  const renderCompliance = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">Tax Compliance Tracking</h3>
            <div className="flex items-center space-x-3">
              <select className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500">
                <option value="all">All Jurisdictions</option>
                <option value="US">United States</option>
                <option value="UK">United Kingdom</option>
                <option value="DE">Germany</option>
                <option value="SG">Singapore</option>
              </select>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                <Plus size={16} className="mr-2" />
                Add Requirement
              </button>
            </div>
          </div>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {complianceItems.map((item) => (
              <div key={item.id} className="p-6 border border-border rounded-lg hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      <h4 className="font-semibold text-foreground">{item.requirement}</h4>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                        {item.status.replace('_', ' ')}
                      </span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(item.priority)}`}>
                        {item.priority}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Jurisdiction</p>
                        <p className="font-medium text-foreground">{item.jurisdiction}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Due Date</p>
                        <p className="font-medium text-foreground">{item.dueDate}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Assignee</p>
                        <p className="font-medium text-foreground">{item.assignee}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm text-muted-foreground">Completion</span>
                          <span className="text-sm font-medium text-foreground">{item.completionRate}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${item.completionRate}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 ml-4">
                    <button className="p-2 text-gray-400 hover:text-muted-foreground rounded-lg hover:bg-muted">
                      <Eye size={16} />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-muted-foreground rounded-lg hover:bg-muted">
                      <Edit size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Tax Efficiency Metrics</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Global Effective Rate</span>
              <span className="text-sm font-medium text-foreground">22.1%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Tax Alpha</span>
              <span className="text-sm font-medium text-success">+1.8%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Treaty Benefits</span>
              <span className="text-sm font-medium text-primary">$340K</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Compliance Score</span>
              <span className="text-sm font-medium text-success">98.5%</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Risk Assessment</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Transfer Pricing Risk</span>
              <span className="text-sm font-medium text-warning">Medium</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">BEPS Exposure</span>
              <span className="text-sm font-medium text-success">Low</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Audit Probability</span>
              <span className="text-sm font-medium text-foreground">15%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Penalty Exposure</span>
              <span className="text-sm font-medium text-success">$0</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Planning Opportunities</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Potential Savings</span>
              <span className="text-sm font-medium text-success">$125K</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Structure Optimization</span>
              <span className="text-sm font-medium text-primary">Available</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Credit Utilization</span>
              <span className="text-sm font-medium text-foreground">92%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Treaty Shopping</span>
              <span className="text-sm font-medium text-primary">$50K/year</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeView) {
      case 'overview': return renderOverview();
      case 'jurisdictions': return renderJurisdictions();
      case 'calculations': return renderCalculations();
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
            <div className="p-3 rounded-lg bg-success/10 text-success">
              <Globe size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground">Tax Administration Engine</h2>
              <p className="text-muted-foreground">Multi-jurisdictional tax calculation and compliance management</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center">
              <Download size={16} className="mr-2" />
              Export Reports
            </button>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center">
              <Settings size={16} className="mr-2" />
              Configure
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
                  ? 'bg-success/10 text-success'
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

export default TaxAdministrationEngine;