/**
 * NAV Calculator
 * Calculate Net Asset Value with portfolio company valuations and adjustments
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calculator,
  TrendingUp,
  TrendingDown,
  Save,
  Download,
  RefreshCw,
  Edit,
  Plus
} from 'lucide-react';

const NAVCalculator = () => {
  const [calculationDate] = useState('2024-12-31');
  const [isCalculating, setIsCalculating] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);

  // Mock portfolio companies data
  const [portfolioCompanies, setPortfolioCompanies] = useState([
    {
      id: 'pc_001',
      name: 'TechCorp Solutions',
      sector: 'Technology',
      acquisition_date: '2022-03-15',
      cost_basis: 25000000,
      current_valuation: 38500000,
      valuation_method: 'Revenue Multiple',
      last_valuation_date: '2024-12-31',
      revenue_ttm: 15500000,
      ebitda_ttm: 4650000,
      multiple_revenue: 2.48,
      multiple_ebitda: 8.3,
      ownership_percentage: 0.65,
      status: 'active',
      fair_value_adjustment: 0,
      notes: 'Strong revenue growth, market expansion'
    },
    {
      id: 'pc_002',
      name: 'HealthCare Innovations',
      sector: 'Healthcare',
      acquisition_date: '2021-11-20',
      cost_basis: 18000000,
      current_valuation: 32200000,
      valuation_method: 'DCF',
      last_valuation_date: '2024-12-31',
      revenue_ttm: 12800000,
      ebitda_ttm: 3840000,
      multiple_revenue: 2.52,
      multiple_ebitda: 8.4,
      ownership_percentage: 0.72,
      status: 'active',
      fair_value_adjustment: 1200000,
      notes: 'Product launch successful, regulatory approval received'
    },
    {
      id: 'pc_003',
      name: 'Manufacturing Plus',
      sector: 'Industrial',
      acquisition_date: '2022-08-10',
      cost_basis: 35000000,
      current_valuation: 42800000,
      valuation_method: 'Comparable Transactions',
      last_valuation_date: '2024-12-31',
      revenue_ttm: 28500000,
      ebitda_ttm: 5700000,
      multiple_revenue: 1.5,
      multiple_ebitda: 7.5,
      ownership_percentage: 0.58,
      status: 'active',
      fair_value_adjustment: -800000,
      notes: 'Supply chain challenges, margin pressure'
    },
    {
      id: 'pc_004',
      name: 'RetailTech Systems',
      sector: 'Technology',
      acquisition_date: '2023-01-25',
      cost_basis: 12000000,
      current_valuation: 18900000,
      valuation_method: 'Revenue Multiple',
      last_valuation_date: '2024-12-31',
      revenue_ttm: 7800000,
      ebitda_ttm: 1560000,
      multiple_revenue: 2.42,
      multiple_ebitda: 12.1,
      ownership_percentage: 0.68,
      status: 'active',
      fair_value_adjustment: 500000,
      notes: 'AI platform gaining traction, new customer wins'
    },
    {
      id: 'pc_005',
      name: 'Energy Solutions Co',
      sector: 'Energy',
      acquisition_date: '2022-06-30',
      cost_basis: 28000000,
      current_valuation: 31500000,
      valuation_method: 'Asset-Based',
      last_valuation_date: '2024-12-31',
      revenue_ttm: 22100000,
      ebitda_ttm: 4420000,
      multiple_revenue: 1.43,
      multiple_ebitda: 7.1,
      ownership_percentage: 0.75,
      status: 'active',
      fair_value_adjustment: 0,
      notes: 'Renewable energy transition projects underway'
    }
  ]);

  const navCalculation = {
    total_cost_basis: portfolioCompanies.reduce((sum, company) => sum + (company.cost_basis * company.ownership_percentage), 0),
    total_fair_value: portfolioCompanies.reduce((sum, company) => sum + ((company.current_valuation + company.fair_value_adjustment) * company.ownership_percentage), 0),
    cash_and_equivalents: 8500000,
    accrued_expenses: 750000,
    management_fee_accrual: 1250000,
    other_adjustments: -300000,
    net_asset_value: 0
  };

  navCalculation.net_asset_value = navCalculation.total_fair_value + navCalculation.cash_and_equivalents - navCalculation.accrued_expenses - navCalculation.management_fee_accrual + navCalculation.other_adjustments;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getValuationMethodColor = (method) => {
    switch (method) {
      case 'Revenue Multiple': return 'bg-primary/10 text-blue-800';
      case 'DCF': return 'bg-success/10 text-green-800';
      case 'Comparable Transactions': return 'bg-purple-100 text-purple-800';
      case 'Asset-Based': return 'bg-orange-100 text-orange-800';
      default: return 'bg-muted text-foreground';
    }
  };

  const handleCalculateNAV = async () => {
    setIsCalculating(true);
    // Simulate calculation process
    setTimeout(() => {
      setIsCalculating(false);
    }, 2000);
  };

  const CompanyEditModal = ({ company, onSave, onClose }) => {
    const [editedCompany, setEditedCompany] = useState({ ...company });

    return (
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
          className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-6 border-b border-border">
            <h2 className="text-xl font-bold text-foreground">Edit Valuation - {company.name}</h2>
          </div>
          
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Current Valuation</label>
                <input
                  type="number"
                  value={editedCompany.current_valuation}
                  onChange={(e) => setEditedCompany({...editedCompany, current_valuation: Number(e.target.value)})}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Valuation Method</label>
                <select
                  value={editedCompany.valuation_method}
                  onChange={(e) => setEditedCompany({...editedCompany, valuation_method: e.target.value})}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Revenue Multiple">Revenue Multiple</option>
                  <option value="DCF">DCF</option>
                  <option value="Comparable Transactions">Comparable Transactions</option>
                  <option value="Asset-Based">Asset-Based</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Revenue (TTM)</label>
                <input
                  type="number"
                  value={editedCompany.revenue_ttm}
                  onChange={(e) => setEditedCompany({...editedCompany, revenue_ttm: Number(e.target.value)})}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">EBITDA (TTM)</label>
                <input
                  type="number"
                  value={editedCompany.ebitda_ttm}
                  onChange={(e) => setEditedCompany({...editedCompany, ebitda_ttm: Number(e.target.value)})}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Fair Value Adjustment</label>
                <input
                  type="number"
                  value={editedCompany.fair_value_adjustment}
                  onChange={(e) => setEditedCompany({...editedCompany, fair_value_adjustment: Number(e.target.value)})}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Notes</label>
              <textarea
                value={editedCompany.notes}
                onChange={(e) => setEditedCompany({...editedCompany, notes: e.target.value})}
                rows={3}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          
          <div className="p-6 border-t border-border flex justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-foreground bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => onSave(editedCompany)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Save Changes
            </button>
          </div>
        </motion.div>
      </motion.div>
    );
  };

  const handleSaveCompany = (editedCompany) => {
    setPortfolioCompanies(companies =>
      companies.map(company =>
        company.id === editedCompany.id ? editedCompany : company
      )
    );
    setEditingCompany(null);
  };

  return (
    <div className="space-y-6">
      {/* NAV Summary */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl text-white p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="md:col-span-2">
            <div className="flex items-center space-x-3 mb-4">
              <Calculator size={32} />
              <div>
                <h2 className="text-2xl font-bold">Net Asset Value</h2>
                <p className="text-blue-100">As of {calculationDate}</p>
              </div>
            </div>
            <div className="text-4xl font-bold mb-2">{formatCurrency(navCalculation.net_asset_value)}</div>
            <div className="flex items-center space-x-4 text-blue-100">
              <span>Total Value: {formatCurrency(navCalculation.total_fair_value)}</span>
              <span>•</span>
              <span>Cash: {formatCurrency(navCalculation.cash_and_equivalents)}</span>
            </div>
          </div>
          
          <div className="flex flex-col justify-center">
            <div className="text-center">
              <p className="text-blue-100 text-sm">Total Appreciation</p>
              <p className="text-2xl font-bold">
                {formatCurrency(navCalculation.total_fair_value - navCalculation.total_cost_basis)}
              </p>
              <p className="text-blue-100 text-sm">
                {(((navCalculation.total_fair_value - navCalculation.total_cost_basis) / navCalculation.total_cost_basis) * 100).toFixed(1)}%
              </p>
            </div>
          </div>
          
          <div className="flex flex-col justify-center space-y-2">
            <button
              onClick={handleCalculateNAV}
              disabled={isCalculating}
              className="flex items-center justify-center space-x-2 bg-white text-primary px-4 py-2 rounded-lg hover:bg-primary/5 transition-colors disabled:opacity-50"
            >
              {isCalculating ? (
                <RefreshCw size={20} className="animate-spin" />
              ) : (
                <Calculator size={20} />
              )}
              <span>{isCalculating ? 'Calculating...' : 'Recalculate NAV'}</span>
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button className="flex items-center justify-center space-x-1 bg-primary/50 text-white px-3 py-2 rounded text-sm hover:bg-blue-400">
                <Save size={16} />
                <span>Save</span>
              </button>
              <button className="flex items-center justify-center space-x-1 bg-primary/50 text-white px-3 py-2 rounded text-sm hover:bg-blue-400">
                <Download size={16} />
                <span>Export</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* NAV Calculation Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Portfolio Valuation Summary */}
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Portfolio Valuation Summary</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-success/5 rounded-lg">
              <span className="font-medium text-green-800">Total Fair Value</span>
              <span className="font-bold text-green-900">{formatCurrency(navCalculation.total_fair_value)}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-primary/5 rounded-lg">
              <span className="font-medium text-blue-800">Total Cost Basis</span>
              <span className="font-bold text-blue-900">{formatCurrency(navCalculation.total_cost_basis)}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
              <span className="font-medium text-purple-800">Unrealized Gain/Loss</span>
              <span className={`font-bold ${navCalculation.total_fair_value > navCalculation.total_cost_basis ? 'text-green-900' : 'text-red-900'}`}>
                {formatCurrency(navCalculation.total_fair_value - navCalculation.total_cost_basis)}
              </span>
            </div>
          </div>
        </div>

        {/* NAV Adjustments */}
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">NAV Adjustments</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Cash & Equivalents</span>
              <span className="font-semibold text-success">+{formatCurrency(navCalculation.cash_and_equivalents)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Accrued Expenses</span>
              <span className="font-semibold text-destructive">-{formatCurrency(navCalculation.accrued_expenses)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Management Fee Accrual</span>
              <span className="font-semibold text-destructive">-{formatCurrency(navCalculation.management_fee_accrual)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Other Adjustments</span>
              <span className={`font-semibold ${navCalculation.other_adjustments >= 0 ? 'text-success' : 'text-destructive'}`}>
                {navCalculation.other_adjustments >= 0 ? '+' : ''}{formatCurrency(navCalculation.other_adjustments)}
              </span>
            </div>
            <div className="border-t border-border pt-3">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-foreground">Net Asset Value</span>
                <span className="font-bold text-xl text-foreground">{formatCurrency(navCalculation.net_asset_value)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Portfolio Companies */}
      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">Portfolio Company Valuations</h3>
            <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Plus size={20} className="mr-2" />
              Add Company
            </button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Company
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Cost Basis
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Fair Value
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Ownership
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Method
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Multiple
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {portfolioCompanies.map((company) => {
                const totalValue = (company.current_valuation + company.fair_value_adjustment) * company.ownership_percentage;
                const multiple = totalValue / (company.cost_basis * company.ownership_percentage);
                
                return (
                  <tr key={company.id} className="hover:bg-muted/50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-foreground">{company.name}</div>
                        <div className="text-sm text-muted-foreground">{company.sector}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-foreground">
                      {formatCurrency(company.cost_basis * company.ownership_percentage)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-foreground">
                      {formatCurrency(totalValue)}
                      {company.fair_value_adjustment !== 0 && (
                        <div className={`text-xs ${company.fair_value_adjustment > 0 ? 'text-success' : 'text-destructive'}`}>
                          {company.fair_value_adjustment > 0 ? '+' : ''}{formatCurrency(company.fair_value_adjustment * company.ownership_percentage)}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-foreground">
                      {(company.ownership_percentage * 100).toFixed(1)}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getValuationMethodColor(company.valuation_method)}`}>
                        {company.valuation_method}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-1">
                        {multiple >= 2.0 ? (
                          <TrendingUp size={16} className="text-success" />
                        ) : multiple < 1.0 ? (
                          <TrendingDown size={16} className="text-destructive" />
                        ) : null}
                        <span className={`${multiple >= 2.0 ? 'text-success' : multiple < 1.0 ? 'text-destructive' : 'text-foreground'}`}>
                          {multiple.toFixed(2)}x
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                      <button
                        onClick={() => setEditingCompany(company)}
                        className="text-primary hover:text-blue-900"
                      >
                        <Edit size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Editing Modal */}
      {editingCompany && (
        <CompanyEditModal
          company={editingCompany}
          onSave={handleSaveCompany}
          onClose={() => setEditingCompany(null)}
        />
      )}
    </div>
  );
};

export default NAVCalculator;
