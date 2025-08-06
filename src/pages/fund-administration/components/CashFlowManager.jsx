/**
 * Cash Flow Manager
 * Manage capital calls, distributions, and cash flow planning
 */

import React, { useState } from 'react';
import {
  DollarSign,
  TrendingUp,
  Calendar,
  Download,
  Upload,
  Plus,
  Eye,
  Send,
  Clock,
  CheckCircle,
  AlertTriangle,
  Search
} from 'lucide-react';

const CashFlowManager = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  // Mock cash flow data
  const cashFlowData = {
    current_cash: 8500000,
    committed_capital: 125000000,
    unfunded_commitments: 52000000,
    upcoming_capital_calls: 15000000,
    projected_distributions: 22000000,
    net_cash_flow: 7000000
  };

  const cashFlowTransactions = [
    {
      id: 'cf_001',
      type: 'capital_call',
      number: 'CC-008',
      date: '2024-12-15',
      amount: 15000000,
      status: 'completed',
      purpose: 'Portfolio Company Delta acquisition',
      lp_count: 24,
      response_rate: 100,
      due_date: '2024-12-30'
    },
    {
      id: 'cf_002',
      type: 'distribution',
      number: 'DIST-Q4-2024',
      date: '2024-12-10',
      amount: 22000000,
      status: 'completed',
      purpose: 'Q4 2024 Distribution - Alpha exit proceeds',
      lp_count: 24,
      response_rate: 100,
      due_date: '2024-12-10'
    },
    {
      id: 'cf_003',
      type: 'capital_call',
      number: 'CC-009',
      date: '2025-02-01',
      amount: 18500000,
      status: 'planned',
      purpose: 'Follow-on investment in Beta expansion',
      lp_count: 24,
      response_rate: 0,
      due_date: '2025-02-15'
    },
    {
      id: 'cf_004',
      type: 'distribution',
      number: 'DIST-Q1-2025',
      date: '2025-03-15',
      amount: 12500000,
      status: 'planned',
      purpose: 'Q1 2025 Distribution - Gamma dividend',
      lp_count: 24,
      response_rate: 0,
      due_date: '2025-03-15'
    },
    {
      id: 'cf_005',
      type: 'capital_call',
      number: 'CC-007',
      date: '2024-09-15',
      amount: 12000000,
      status: 'completed',
      purpose: 'Working capital for Beta growth',
      lp_count: 24,
      response_rate: 100,
      due_date: '2024-09-30'
    }
  ];

  const upcomingTransactions = cashFlowTransactions
    .filter(t => t.status === 'planned' || (t.status === 'issued' && new Date(t.due_date) > new Date()))
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-success/10 text-green-800';
      case 'issued': return 'bg-primary/10 text-blue-800';
      case 'planned': return 'bg-muted text-foreground';
      case 'overdue': return 'bg-destructive/10 text-red-800';
      default: return 'bg-muted text-foreground';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return CheckCircle;
      case 'issued': return Clock;
      case 'planned': return Calendar;
      case 'overdue': return AlertTriangle;
      default: return Clock;
    }
  };

  const CashFlowOverview = () => (
    <div className="space-y-6">
      {/* Cash Position Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white rounded-lg p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Current Cash</p>
              <p className="text-lg font-bold text-foreground">{formatCurrency(cashFlowData.current_cash)}</p>
            </div>
            <DollarSign className="text-success" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Unfunded</p>
              <p className="text-lg font-bold text-foreground">{formatCurrency(cashFlowData.unfunded_commitments)}</p>
            </div>
            <Upload className="text-primary" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Next Call</p>
              <p className="text-lg font-bold text-foreground">{formatCurrency(cashFlowData.upcoming_capital_calls)}</p>
            </div>
            <Calendar className="text-warning" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Projected Dist.</p>
              <p className="text-lg font-bold text-foreground">{formatCurrency(cashFlowData.projected_distributions)}</p>
            </div>
            <Download className="text-primary" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Net Cash Flow</p>
              <p className="text-lg font-bold text-success">{formatCurrency(cashFlowData.net_cash_flow)}</p>
            </div>
            <TrendingUp className="text-success" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">LP Count</p>
              <p className="text-lg font-bold text-foreground">24</p>
            </div>
            <CheckCircle className="text-teal-600" size={24} />
          </div>
        </div>
      </div>

      {/* Upcoming Transactions */}
      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">Upcoming Transactions</h3>
            <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Plus size={20} className="mr-2" />
              New Transaction
            </button>
          </div>
        </div>
        <div className="p-6">
          {upcomingTransactions.length > 0 ? (
            <div className="space-y-4">
              {upcomingTransactions.map((transaction) => {
                const StatusIcon = getStatusIcon(transaction.status);
                return (
                  <div key={transaction.id} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        transaction.type === 'capital_call' ? 'bg-primary/10 text-primary' : 'bg-success/10 text-success'
                      }`}>
                        {transaction.type === 'capital_call' ? <Upload size={20} /> : <Download size={20} />}
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <p className="font-medium text-foreground">{transaction.number}</p>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(transaction.status)}`}>
                            <StatusIcon size={12} className="mr-1" />
                            {transaction.status}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{transaction.purpose}</p>
                        <p className="text-xs text-muted-foreground">Due: {transaction.due_date}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-foreground">{formatCurrency(transaction.amount)}</p>
                      <p className="text-sm text-muted-foreground">{transaction.lp_count} LPs</p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <Calendar size={48} className="mx-auto text-gray-400 mb-4" />
              <p className="text-muted-foreground">No upcoming transactions scheduled</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <button className="p-6 bg-white border border-border rounded-xl hover:shadow-md transition-shadow text-left">
          <Upload className="text-primary mb-3" size={24} />
          <h4 className="font-semibold text-foreground mb-2">Issue Capital Call</h4>
          <p className="text-sm text-muted-foreground">Create and send capital call notices to LPs</p>
        </button>
        <button className="p-6 bg-white border border-border rounded-xl hover:shadow-md transition-shadow text-left">
          <Download className="text-success mb-3" size={24} />
          <h4 className="font-semibold text-foreground mb-2">Process Distribution</h4>
          <p className="text-sm text-muted-foreground">Calculate and distribute proceeds to LPs</p>
        </button>
        <button className="p-6 bg-white border border-border rounded-xl hover:shadow-md transition-shadow text-left">
          <TrendingUp className="text-primary mb-3" size={24} />
          <h4 className="font-semibold text-foreground mb-2">Cash Flow Forecast</h4>
          <p className="text-sm text-muted-foreground">Plan future capital needs and distributions</p>
        </button>
        <button className="p-6 bg-white border border-border rounded-xl hover:shadow-md transition-shadow text-left">
          <CheckCircle className="text-warning mb-3" size={24} />
          <h4 className="font-semibold text-foreground mb-2">LP Contributions</h4>
          <p className="text-sm text-muted-foreground">Track and reconcile LP payments</p>
        </button>
      </div>
    </div>
  );

  const CashFlowHistory = () => {
    const filteredTransactions = cashFlowTransactions.filter(transaction => {
      const matchesSearch = transaction.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           transaction.purpose.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = filterType === 'all' || transaction.type === filterType;
      return matchesSearch && matchesFilter;
    });

    return (
      <div className="space-y-6">
        {/* Controls */}
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search transactions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Types</option>
                <option value="capital_call">Capital Calls</option>
                <option value="distribution">Distributions</option>
              </select>
            </div>
            <button className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
              <Download size={20} className="mr-2" />
              Export History
            </button>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Transaction
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Response Rate
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTransactions.map((transaction) => {
                  const StatusIcon = getStatusIcon(transaction.status);
                  return (
                    <tr key={transaction.id} className="hover:bg-muted/50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-foreground">{transaction.number}</div>
                          <div className="text-sm text-muted-foreground">{transaction.purpose}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {transaction.type === 'capital_call' ? (
                            <div className="flex items-center">
                              <Upload size={16} className="text-primary mr-2" />
                              <span className="text-sm text-foreground">Capital Call</span>
                            </div>
                          ) : (
                            <div className="flex items-center">
                              <Download size={16} className="text-success mr-2" />
                              <span className="text-sm text-foreground">Distribution</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium text-foreground">
                        {formatCurrency(transaction.amount)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                        {transaction.date}
                        {transaction.due_date && (
                          <div className="text-xs text-muted-foreground">Due: {transaction.due_date}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(transaction.status)}`}>
                          <StatusIcon size={12} className="mr-1" />
                          {transaction.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-foreground">
                        {transaction.response_rate}%
                        <div className="text-xs text-muted-foreground">{transaction.lp_count} LPs</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                        <div className="flex items-center justify-center space-x-2">
                          <button className="text-primary hover:text-blue-900">
                            <Eye size={16} />
                          </button>
                          {transaction.status === 'planned' && (
                            <button className="text-success hover:text-green-900">
                              <Send size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="flex border-b border-border">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'overview'
                ? 'border-blue-500 text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'history'
                ? 'border-blue-500 text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Transaction History
          </button>
          <button
            onClick={() => setActiveTab('forecast')}
            className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'forecast'
                ? 'border-blue-500 text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Cash Flow Forecast
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && <CashFlowOverview />}
      {activeTab === 'history' && <CashFlowHistory />}
      {activeTab === 'forecast' && (
        <div className="bg-white rounded-xl shadow-sm border border-border p-8 text-center">
          <TrendingUp size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">Cash Flow Forecast</h3>
          <p className="text-muted-foreground">Predictive cash flow modeling and planning tools coming soon.</p>
        </div>
      )}
    </div>
  );
};

export default CashFlowManager;
