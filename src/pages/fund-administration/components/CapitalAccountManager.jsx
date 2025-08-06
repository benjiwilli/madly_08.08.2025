/**
 * Capital Account Manager
 * Manages limited partner capital accounts, commitments, and contributions
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  DollarSign,
  TrendingUp,
  Download,
  Upload,
  Search,
  Plus,
  Edit,
  Eye,
  ArrowUpRight
} from 'lucide-react';

const CapitalAccountManager = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedLP, setSelectedLP] = useState(null);
  const [showAddLP, setShowAddLP] = useState(false);
  const [partners, setPartners] = useState(null);

  // Mock LP data
  const limitedPartners = partners ?? [
    {
      id: 'lp_001',
      name: 'CalPERS',
      type: 'Public Pension',
      commitment: 25000000,
      called: 16250000,
      unfunded: 8750000,
      distributions: 12500000,
      currentNAV: 18750000,
      totalValue: 31250000,
      multiple: 1.92,
      irr: 0.185,
      status: 'current',
      joinDate: '2022-01-15',
      lastActivity: '2024-12-15'
    },
    {
      id: 'lp_002',
      name: 'Yale Endowment',
      type: 'Endowment',
      commitment: 20000000,
      called: 13000000,
      unfunded: 7000000,
      distributions: 8900000,
      currentNAV: 15200000,
      totalValue: 24100000,
      multiple: 1.85,
      irr: 0.172,
      status: 'current',
      joinDate: '2022-02-01',
      lastActivity: '2024-12-15'
    },
    {
      id: 'lp_003',
      name: 'Sovereign Wealth Fund Alpha',
      type: 'Sovereign Wealth',
      commitment: 50000000,
      called: 32500000,
      unfunded: 17500000,
      distributions: 22100000,
      currentNAV: 38750000,
      totalValue: 60850000,
      multiple: 1.87,
      irr: 0.179,
      status: 'current',
      joinDate: '2022-01-30',
      lastActivity: '2024-12-15'
    },
    {
      id: 'lp_004',
      name: 'Family Office Beta',
      type: 'Family Office',
      commitment: 10000000,
      called: 6500000,
      unfunded: 3500000,
      distributions: 4200000,
      currentNAV: 7800000,
      totalValue: 12000000,
      multiple: 1.85,
      irr: 0.168,
      status: 'current',
      joinDate: '2022-03-15',
      lastActivity: '2024-12-10'
    },
    {
      id: 'lp_005',
      name: 'Insurance Corp Gamma',
      type: 'Insurance',
      commitment: 15000000,
      called: 9750000,
      unfunded: 5250000,
      distributions: 6800000,
      currentNAV: 11400000,
      totalValue: 18200000,
      multiple: 1.87,
      irr: 0.174,
      status: 'current',
      joinDate: '2022-02-20',
      lastActivity: '2024-12-12'
    }
  ];

  const filteredLPs = limitedPartners.filter(lp => {
    const matchesSearch = lp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lp.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || lp.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const totalStats = {
    totalCommitments: limitedPartners.reduce((sum, lp) => sum + lp.commitment, 0),
    totalCalled: limitedPartners.reduce((sum, lp) => sum + lp.called, 0),
    totalDistributions: limitedPartners.reduce((sum, lp) => sum + lp.distributions, 0),
    totalNAV: limitedPartners.reduce((sum, lp) => sum + lp.currentNAV, 0),
    averageMultiple: limitedPartners.reduce((sum, lp) => sum + lp.multiple, 0) / limitedPartners.length,
    averageIRR: limitedPartners.reduce((sum, lp) => sum + lp.irr, 0) / limitedPartners.length
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatPercentage = (value) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  const handleAddLP = (data) => {
    const newLP = {
      id: `lp_${Date.now()}`,
      name: data.name,
      type: data.type || 'Other',
      commitment: data.commitment || 0,
      called: data.called || 0,
      unfunded: Math.max(0, (data.commitment || 0) - (data.called || 0)),
      distributions: data.distributions || 0,
      currentNAV: data.currentNAV || 0,
      totalValue: (data.currentNAV || 0) + (data.distributions || 0),
      multiple: ((data.currentNAV || 0) + (data.distributions || 0)) / (data.called || 1 || 1), // avoid 0 div
      irr: (data.irr || 0) / 100, // accept % input
      status: data.status || 'current',
      joinDate: data.joinDate || new Date().toISOString().slice(0, 10),
      lastActivity: new Date().toISOString().slice(0, 10)
    };
    setPartners((prev) => (prev ? [newLP, ...prev] : [newLP, ...limitedPartners]));
    setShowAddLP(false);
  };

  const LPDetailModal = ({ lp, onClose }) => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.95 }}
        className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-foreground">{lp.name}</h2>
              <p className="text-muted-foreground">{lp.type} • Joined {lp.joinDate}</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
            >
              ×
            </button>
          </div>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <div className="bg-primary/5 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-primary">Total Commitment</p>
                  <p className="text-2xl font-bold text-blue-900">{formatCurrency(lp.commitment)}</p>
                </div>
                <DollarSign className="text-primary" size={24} />
              </div>
            </div>
            
            <div className="bg-success/5 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-success">Capital Called</p>
                  <p className="text-2xl font-bold text-green-900">{formatCurrency(lp.called)}</p>
                  <p className="text-sm text-success">{((lp.called / lp.commitment) * 100).toFixed(1)}% of commitment</p>
                </div>
                <Upload className="text-success" size={24} />
              </div>
            </div>
            
            <div className="bg-purple-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-primary">Distributions</p>
                  <p className="text-2xl font-bold text-purple-900">{formatCurrency(lp.distributions)}</p>
                  <p className="text-sm text-primary">{((lp.distributions / lp.called) * 100).toFixed(1)}% of called</p>
                </div>
                <Download className="text-primary" size={24} />
              </div>
            </div>
            
            <div className="bg-orange-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-warning">Current NAV</p>
                  <p className="text-2xl font-bold text-orange-900">{formatCurrency(lp.currentNAV)}</p>
                </div>
                <TrendingUp className="text-warning" size={24} />
              </div>
            </div>
            
            <div className="bg-indigo-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-primary">Total Value</p>
                  <p className="text-2xl font-bold text-indigo-900">{formatCurrency(lp.totalValue)}</p>
                  <p className="text-sm text-primary">{lp.multiple.toFixed(2)}x Multiple</p>
                </div>
                <ArrowUpRight className="text-primary" size={24} />
              </div>
            </div>
            
            <div className="bg-teal-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-teal-600">IRR</p>
                  <p className="text-2xl font-bold text-teal-900">{formatPercentage(lp.irr)}</p>
                </div>
                <TrendingUp className="text-teal-600" size={24} />
              </div>
            </div>
          </div>
          
          {/* Capital Account History */}
          <div className="bg-muted/50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Recent Capital Account Activity</h3>
            <div className="space-y-3">
              {[
                { date: '2024-12-15', type: 'Capital Call', amount: 2500000, description: 'Call #8 - Portfolio Company Delta acquisition' },
                { date: '2024-12-10', type: 'Distribution', amount: -1800000, description: 'Q4 2024 Distribution - Portfolio Company Alpha exit' },
                { date: '2024-09-15', type: 'Capital Call', amount: 2000000, description: 'Call #7 - Working capital for Portfolio Company Beta' },
                { date: '2024-09-01', type: 'Distribution', amount: -1200000, description: 'Q3 2024 Distribution - Dividend from Portfolio Company Gamma' }
              ].map((transaction, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-white rounded border border-border">
                  <div className="flex items-center space-x-3">
                    <div className={`w-2 h-2 rounded-full ${
                      transaction.type === 'Capital Call' ? 'bg-destructive/50' : 'bg-success/50'
                    }`} />
                    <div>
                      <p className="font-medium text-foreground">{transaction.type}</p>
                      <p className="text-sm text-muted-foreground">{transaction.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${
                      transaction.type === 'Capital Call' ? 'text-destructive' : 'text-success'
                    }`}>
                      {transaction.type === 'Capital Call' ? '+' : ''}{formatCurrency(Math.abs(transaction.amount))}
                    </p>
                    <p className="text-sm text-muted-foreground">{transaction.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white rounded-lg p-4 border border-border">
          <p className="text-sm font-medium text-muted-foreground">Total Commitments</p>
          <p className="text-lg font-bold text-foreground">{formatCurrency(totalStats.totalCommitments)}</p>
        </div>
        <div className="bg-white rounded-lg p-4 border border-border">
          <p className="text-sm font-medium text-muted-foreground">Capital Called</p>
          <p className="text-lg font-bold text-foreground">{formatCurrency(totalStats.totalCalled)}</p>
        </div>
        <div className="bg-white rounded-lg p-4 border border-border">
          <p className="text-sm font-medium text-muted-foreground">Distributions</p>
          <p className="text-lg font-bold text-foreground">{formatCurrency(totalStats.totalDistributions)}</p>
        </div>
        <div className="bg-white rounded-lg p-4 border border-border">
          <p className="text-sm font-medium text-muted-foreground">Current NAV</p>
          <p className="text-lg font-bold text-foreground">{formatCurrency(totalStats.totalNAV)}</p>
        </div>
        <div className="bg-white rounded-lg p-4 border border-border">
          <p className="text-sm font-medium text-muted-foreground">Avg. Multiple</p>
          <p className="text-lg font-bold text-foreground">{totalStats.averageMultiple.toFixed(2)}x</p>
        </div>
        <div className="bg-white rounded-lg p-4 border border-border">
          <p className="text-sm font-medium text-muted-foreground">Avg. IRR</p>
          <p className="text-lg font-bold text-foreground">{formatPercentage(totalStats.averageIRR)}</p>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search limited partners..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="current">Current</option>
              <option value="defaulted">Defaulted</option>
              <option value="exited">Exited</option>
            </select>
          </div>
          <div className="flex items-center space-x-3">
            <button className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
              <Download size={20} className="mr-2" />
              Export Data
            </button>
            <button onClick={() => setShowAddLP(true)} className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Plus size={20} className="mr-2" />
              Add LP
            </button>
          </div>
        </div>
      </div>

      {/* Limited Partners Table */}
      <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h3 className="text-lg font-semibold text-foreground">Limited Partners</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Limited Partner
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Commitment
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Called
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Unfunded
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Distributions
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Current NAV
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Multiple
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  IRR
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredLPs.map((lp) => (
                <tr key={lp.id} className="hover:bg-muted/50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-foreground">{lp.name}</div>
                      <div className="text-sm text-muted-foreground">{lp.type}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-foreground">
                    {formatCurrency(lp.commitment)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-foreground">
                    {formatCurrency(lp.called)}
                    <div className="text-xs text-muted-foreground">
                      {((lp.called / lp.commitment) * 100).toFixed(0)}%
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-foreground">
                    {formatCurrency(lp.unfunded)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-foreground">
                    {formatCurrency(lp.distributions)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-foreground">
                    {formatCurrency(lp.currentNAV)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <span className={`${lp.multiple >= 2.0 ? 'text-success' : lp.multiple >= 1.5 ? 'text-warning' : 'text-destructive'}`}>
                      {lp.multiple.toFixed(2)}x
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <span className={`${lp.irr >= 0.2 ? 'text-success' : lp.irr >= 0.15 ? 'text-warning' : 'text-destructive'}`}>
                      {formatPercentage(lp.irr)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                    <div className="flex items-center justify-center space-x-2">
                      <button
                        onClick={() => setSelectedLP(lp)}
                        className="text-primary hover:text-blue-900"
                      >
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

      {/* LP Detail Modal */}
      {selectedLP && (
        <LPDetailModal
          lp={selectedLP}
          onClose={() => setSelectedLP(null)}
        />
      )}

      {/* Add LP Modal */}
      {showAddLP && (
        <AddLPModal
          onClose={() => setShowAddLP(false)}
          onSubmit={handleAddLP}
        />
      )}
    </div>
  );
};

export default CapitalAccountManager;

// Add LP Modal
const AddLPModal = ({ onClose, onSubmit }) => {
  const [form, setForm] = useState({
    name: '',
    type: 'Public Pension',
    commitment: '',
    called: '',
    distributions: '',
    currentNAV: '',
    irr: '',
    status: 'current',
    joinDate: new Date().toISOString().slice(0,10)
  });

  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return alert('Limited Partner name is required');
    const data = {
      ...form,
      commitment: form.commitment ? parseFloat(form.commitment) : 0,
      called: form.called ? parseFloat(form.called) : 0,
      distributions: form.distributions ? parseFloat(form.distributions) : 0,
      currentNAV: form.currentNAV ? parseFloat(form.currentNAV) : 0,
      irr: form.irr ? parseFloat(form.irr) : 0
    };
    onSubmit(data);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto" onClick={(e)=>e.stopPropagation()}>
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-xl font-semibold text-foreground">Add Limited Partner</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-muted-foreground">×</button>
        </div>
        <form onSubmit={submit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">LP Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e)=>update('name', e.target.value)}
                required
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., CalPERS"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Type</label>
              <select
                value={form.type}
                onChange={(e)=>update('type', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option>Public Pension</option>
                <option>Endowment</option>
                <option>Sovereign Wealth</option>
                <option>Family Office</option>
                <option>Insurance</option>
                <option>Fund of Funds</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Commitment ($)</label>
              <input type="number" value={form.commitment} onChange={(e)=>update('commitment', e.target.value)} className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500" min="0" step="1000" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Called to Date ($)</label>
              <input type="number" value={form.called} onChange={(e)=>update('called', e.target.value)} className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500" min="0" step="1000" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Distributions to Date ($)</label>
              <input type="number" value={form.distributions} onChange={(e)=>update('distributions', e.target.value)} className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500" min="0" step="1000" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Current NAV ($)</label>
              <input type="number" value={form.currentNAV} onChange={(e)=>update('currentNAV', e.target.value)} className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500" min="0" step="1000" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">IRR (%)</label>
              <input type="number" value={form.irr} onChange={(e)=>update('irr', e.target.value)} className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500" min="0" step="0.1" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Status</label>
              <select value={form.status} onChange={(e)=>update('status', e.target.value)} className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500">
                <option value="current">Current</option>
                <option value="defaulted">Defaulted</option>
                <option value="exited">Exited</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Join Date</label>
              <input type="date" value={form.joinDate} onChange={(e)=>update('joinDate', e.target.value)} className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-foreground rounded-lg hover:bg-gray-300">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Add LP</button>
          </div>
        </form>
      </div>
    </div>
  );
};
