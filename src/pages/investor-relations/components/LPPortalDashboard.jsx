import React, { useState } from 'react';
import { 
  Users, 
  DollarSign, 
  TrendingUp, 
  Calendar,
  FileText,
  Eye,
  Search,
  Filter,
  Download,
  Mail,
  Phone,
  MapPin,
  Building,
  ChevronRight
} from 'lucide-react';
import Button from '../../../components/ui/Button';

/**
 * LP Portal Dashboard Component
 * Manage limited partner information, commitments, and relationships
 */

const LPPortalDashboard = ({ investors }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedLP, setSelectedLP] = useState(null);

  const investorTypes = [
    { value: 'all', label: 'All Types' },
    { value: 'Public Pension', label: 'Public Pension' },
    { value: 'Endowment', label: 'Endowment' },
    { value: 'Insurance', label: 'Insurance' },
    { value: 'Sovereign Wealth', label: 'Sovereign Wealth' },
    { value: 'Family Office', label: 'Family Office' },
    { value: 'Fund of Funds', label: 'Fund of Funds' }
  ];

  const filteredInvestors = investors.filter(investor => {
    const matchesSearch = investor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         investor.relationship_manager.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || investor.type === filterType;
    return matchesSearch && matchesType;
  });

  const formatCurrency = (amount) => {
    if (amount >= 1000000) {
      return `$${(amount / 1000000).toFixed(1)}M`;
    }
    return `$${amount.toLocaleString()}`;
  };

  const formatPercentage = (value) => {
    return `${value.toFixed(1)}%`;
  };

  const formatMultiple = (value) => {
    return `${value.toFixed(2)}x`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-success/10 text-green-800';
      case 'inactive':
        return 'bg-destructive/10 text-red-800';
      case 'pending':
        return 'bg-warning/10 text-yellow-800';
      default:
        return 'bg-muted text-foreground';
    }
  };

  const renderLPModal = () => {
    if (!selectedLP) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-border">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-foreground">{selectedLP.name}</h2>
                <p className="text-muted-foreground">{selectedLP.type}</p>
              </div>
              <Button
                variant="ghost"
                iconName="X"
                onClick={() => setSelectedLP(null)}
              />
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Investment Summary */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-4">Investment Summary</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-primary/5 rounded-lg">
                      <p className="text-sm font-medium text-blue-900">Commitment</p>
                      <p className="text-2xl font-bold text-blue-900">{formatCurrency(selectedLP.commitment)}</p>
                    </div>
                    <div className="p-4 bg-success/5 rounded-lg">
                      <p className="text-sm font-medium text-green-900">Funded</p>
                      <p className="text-2xl font-bold text-green-900">{formatCurrency(selectedLP.funded)}</p>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg">
                      <p className="text-sm font-medium text-purple-900">Distributed</p>
                      <p className="text-2xl font-bold text-purple-900">{formatCurrency(selectedLP.distributed)}</p>
                    </div>
                    <div className="p-4 bg-orange-50 rounded-lg">
                      <p className="text-sm font-medium text-orange-900">Current NAV</p>
                      <p className="text-2xl font-bold text-orange-900">{formatCurrency(selectedLP.nav)}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-4">Performance Metrics</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-muted/50 rounded-lg">
                      <p className="text-sm font-medium text-foreground">IRR</p>
                      <p className="text-2xl font-bold text-foreground">{formatPercentage(selectedLP.irr)}</p>
                    </div>
                    <div className="p-4 bg-muted/50 rounded-lg">
                      <p className="text-sm font-medium text-foreground">MOIC</p>
                      <p className="text-2xl font-bold text-foreground">{formatMultiple(selectedLP.moic)}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact & Relationship */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-4">Relationship Management</h3>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <Users className="text-gray-400" size={16} />
                      <div>
                        <p className="text-sm font-medium text-foreground">Relationship Manager</p>
                        <p className="text-sm text-muted-foreground">{selectedLP.relationship_manager}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Calendar className="text-gray-400" size={16} />
                      <div>
                        <p className="text-sm font-medium text-foreground">Last Contact</p>
                        <p className="text-sm text-muted-foreground">{selectedLP.last_contact}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Building className="text-gray-400" size={16} />
                      <div>
                        <p className="text-sm font-medium text-foreground">Vintage Year</p>
                        <p className="text-sm text-muted-foreground">{selectedLP.vintage_year}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <Button variant="outline" size="sm" iconName="Mail">
                      Send Email
                    </Button>
                    <Button variant="outline" size="sm" iconName="Calendar">
                      Schedule Call
                    </Button>
                    <Button variant="outline" size="sm" iconName="FileText">
                      Generate Report
                    </Button>
                    <Button variant="outline" size="sm" iconName="Download">
                      Export Data
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Search investors..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              {investorTypes.map(type => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" iconName="Download">
              Export List
            </Button>
            <Button iconName="Plus">
              Add Investor
            </Button>
          </div>
        </div>
      </div>

      {/* LP Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredInvestors.map((investor) => (
          <div
            key={investor.id}
            className="bg-white rounded-xl shadow-sm border border-border p-6 hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => setSelectedLP(investor)}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-foreground mb-1">{investor.name}</h3>
                <p className="text-sm text-muted-foreground">{investor.type}</p>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-2 ${getStatusColor(investor.status)}`}>
                  {investor.status}
                </span>
              </div>
              <ChevronRight className="text-gray-400" size={16} />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Commitment:</span>
                <span className="text-sm font-semibold">{formatCurrency(investor.commitment)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Funded:</span>
                <span className="text-sm font-semibold">{formatCurrency(investor.funded)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Current NAV:</span>
                <span className="text-sm font-semibold">{formatCurrency(investor.nav)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">IRR:</span>
                <span className="text-sm font-semibold text-success">{formatPercentage(investor.irr)}</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-border">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Users size={14} className="text-gray-400" />
                  <span className="text-xs text-muted-foreground">{investor.relationship_manager}</span>
                </div>
                <span className="text-xs text-muted-foreground">Last contact: {investor.last_contact}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* LP Detail Modal */}
      {renderLPModal()}

      {/* Empty State */}
      {filteredInvestors.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-border p-12 text-center">
          <Users size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No investors found</h3>
          <p className="text-muted-foreground mb-6">
            {searchTerm || filterType !== 'all' 
              ? 'Try adjusting your search or filter criteria.'
              : 'Get started by adding your first investor.'
            }
          </p>
          <Button iconName="Plus">
            Add Investor
          </Button>
        </div>
      )}
    </div>
  );
};

export default LPPortalDashboard;
