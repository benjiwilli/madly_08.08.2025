import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  DollarSign,
  Download,
  Upload,
  Edit,
  Eye,
  Trash2,
  Plus,
  RefreshCw,
  Filter,
  Search,
  Bell,
  Users,
  Building2,
  Shield,
  Award
} from 'lucide-react';

const ContractManager = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedProvider, setSelectedProvider] = useState('all');
  const [sortBy, setSortBy] = useState('expiryDate');
  const [showContractModal, setShowContractModal] = useState(false);

  const [contracts] = useState([
    {
      id: 1,
      contractNumber: 'CNT-2024-001',
      provider: 'Legal Partners LLC',
      category: 'Legal Services',
      title: 'M&A Advisory Services Agreement',
      value: 120000,
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      renewalDate: '2024-11-01',
      status: 'Active',
      autoRenewal: true,
      notificationSent: false,
      paymentTerms: 'Net 30',
      keyTerms: ['Confidentiality', 'Indemnification', 'Limitation of Liability'],
      lastModified: '2024-01-15',
      assignedTo: 'Sarah Johnson',
      documents: ['Master Agreement', 'SOW #1', 'Amendment #1']
    },
    {
      id: 2,
      contractNumber: 'CNT-2024-002',
      provider: 'Tech Solutions Pro',
      category: 'IT Services',
      title: 'Cloud Infrastructure Services',
      value: 85000,
      startDate: '2024-02-01',
      endDate: '2025-01-31',
      renewalDate: '2024-12-01',
      status: 'Active',
      autoRenewal: false,
      notificationSent: true,
      paymentTerms: 'Net 15',
      keyTerms: ['SLA 99.9%', 'Data Security', 'Disaster Recovery'],
      lastModified: '2024-02-10',
      assignedTo: 'Mike Davis',
      documents: ['Service Agreement', 'SLA Document', 'Security Addendum']
    },
    {
      id: 3,
      contractNumber: 'CNT-2023-018',
      provider: 'Strategic Consulting Group',
      category: 'Consulting',
      title: 'Process Optimization Services',
      value: 200000,
      startDate: '2023-06-01',
      endDate: '2024-02-29',
      renewalDate: '2024-01-29',
      status: 'Expiring Soon',
      autoRenewal: false,
      notificationSent: true,
      paymentTerms: 'Net 30',
      keyTerms: ['Milestone Payments', 'IP Rights', 'Performance Metrics'],
      lastModified: '2024-01-20',
      assignedTo: 'Lisa Wilson',
      documents: ['Consulting Agreement', 'Project Plan', 'Deliverables Schedule']
    },
    {
      id: 4,
      contractNumber: 'CNT-2023-025',
      provider: 'Facilities Management Inc',
      category: 'Facilities',
      title: 'Building Maintenance Services',
      value: 55000,
      startDate: '2023-12-01',
      endDate: '2024-01-15',
      renewalDate: '2023-12-15',
      status: 'Expired',
      autoRenewal: false,
      notificationSent: true,
      paymentTerms: 'Net 45',
      keyTerms: ['Emergency Response', 'Quality Standards', 'Insurance Requirements'],
      lastModified: '2024-01-10',
      assignedTo: 'David Chen',
      documents: ['Service Contract', 'Insurance Certificate', 'Emergency Contacts']
    }
  ]);

  const statusOptions = ['all', 'Active', 'Expiring Soon', 'Expired', 'Under Review', 'Pending Renewal'];
  const providers = ['all', ...new Set(contracts.map(c => c.provider))];

  const statusColors = {
    'Active': 'bg-success/10 text-green-800',
    'Expiring Soon': 'bg-warning/10 text-yellow-800',
    'Expired': 'bg-destructive/10 text-red-800',
    'Under Review': 'bg-primary/10 text-blue-800',
    'Pending Renewal': 'bg-purple-100 text-purple-800'
  };

  const filteredContracts = contracts.filter(contract => {
    const matchesSearch = contract.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contract.provider.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contract.contractNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || contract.status === selectedStatus;
    const matchesProvider = selectedProvider === 'all' || contract.provider === selectedProvider;
    return matchesSearch && matchesStatus && matchesProvider;
  });

  const sortedContracts = [...filteredContracts].sort((a, b) => {
    switch (sortBy) {
      case 'expiryDate':
        return new Date(a.endDate) - new Date(b.endDate);
      case 'value':
        return b.value - a.value;
      case 'provider':
        return a.provider.localeCompare(b.provider);
      case 'status':
        return a.status.localeCompare(b.status);
      default:
        return 0;
    }
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Active':
        return <CheckCircle className="h-4 w-4 text-success" />;
      case 'Expiring Soon':
        return <AlertTriangle className="h-4 w-4 text-warning" />;
      case 'Expired':
        return <Clock className="h-4 w-4 text-destructive" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getDaysUntilExpiry = (endDate) => {
    const today = new Date();
    const expiry = new Date(endDate);
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const ContractCard = ({ contract }) => {
    const daysUntilExpiry = getDaysUntilExpiry(contract.endDate);
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-lg shadow-sm border border-border p-6 hover:shadow-md transition-shadow"
      >
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">{contract.title}</h3>
              <p className="text-sm text-muted-foreground">{contract.provider}</p>
              <p className="text-xs text-muted-foreground">{contract.contractNumber}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {getStatusIcon(contract.status)}
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[contract.status]}`}>
              {contract.status}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <p className="text-sm text-muted-foreground">Contract Value</p>
            <p className="font-semibold text-foreground">${(contract.value / 1000).toFixed(0)}K</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">End Date</p>
            <p className="font-semibold text-foreground">{new Date(contract.endDate).toLocaleDateString()}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Payment Terms</p>
            <p className="font-semibold text-foreground">{contract.paymentTerms}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Assigned To</p>
            <p className="font-semibold text-foreground">{contract.assignedTo}</p>
          </div>
        </div>

        {contract.status === 'Expiring Soon' && (
          <div className="bg-warning/5 border border-warning/20 rounded-lg p-3 mb-4">
            <div className="flex items-center">
              <AlertTriangle className="h-4 w-4 text-warning mr-2" />
              <span className="text-sm font-medium text-yellow-800">
                Expires in {daysUntilExpiry} days
              </span>
            </div>
            {contract.renewalDate && (
              <p className="text-xs text-warning mt-1">
                Renewal notification due: {new Date(contract.renewalDate).toLocaleDateString()}
              </p>
            )}
          </div>
        )}

        <div className="mb-4">
          <p className="text-sm text-muted-foreground mb-2">Key Terms</p>
          <div className="flex flex-wrap gap-1">
            {contract.keyTerms.slice(0, 3).map((term, index) => (
              <span key={index} className="px-2 py-1 bg-muted text-foreground text-xs rounded-md">
                {term}
              </span>
            ))}
            {contract.keyTerms.length > 3 && (
              <span className="px-2 py-1 bg-muted text-muted-foreground text-xs rounded-md">
                +{contract.keyTerms.length - 3} more
              </span>
            )}
          </div>
        </div>

        <div className="mb-4">
          <p className="text-sm text-muted-foreground mb-2">Documents ({contract.documents.length})</p>
          <div className="flex flex-wrap gap-1">
            {contract.documents.slice(0, 2).map((doc, index) => (
              <span key={index} className="px-2 py-1 bg-primary/5 text-primary text-xs rounded-md">
                {doc}
              </span>
            ))}
            {contract.documents.length > 2 && (
              <span className="px-2 py-1 bg-primary/5 text-primary text-xs rounded-md">
                +{contract.documents.length - 2} more
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1">
            <span className={`w-2 h-2 rounded-full ${
              contract.autoRenewal ? 'bg-green-400' : 'bg-gray-400'
            }`} />
            <span className="text-xs text-muted-foreground">
              {contract.autoRenewal ? 'Auto-renewal' : 'Manual renewal'}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <button className="p-2 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-md">
              <Eye className="h-4 w-4" />
            </button>
            <button className="p-2 text-gray-400 hover:text-success hover:bg-success/5 rounded-md">
              <Edit className="h-4 w-4" />
            </button>
            <button className="p-2 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-md">
              <Download className="h-4 w-4" />
            </button>
          </div>
        </div>
      </motion.div>
    );
  };

  const SummaryCard = ({ title, value, icon: Icon, color = 'blue', subtitle }) => (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold text-foreground">{value}</p>
          {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
        </div>
        <Icon className={`h-8 w-8 text-${color}-600`} />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex-1 min-w-0">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search contracts, providers, or contract numbers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {statusOptions.map(status => (
              <option key={status} value={status}>
                {status === 'all' ? 'All Statuses' : status}
              </option>
            ))}
          </select>
          <select
            value={selectedProvider}
            onChange={(e) => setSelectedProvider(e.target.value)}
            className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {providers.map(provider => (
              <option key={provider} value={provider}>
                {provider === 'all' ? 'All Providers' : provider}
              </option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="expiryDate">Sort by Expiry</option>
            <option value="value">Sort by Value</option>
            <option value="provider">Sort by Provider</option>
            <option value="status">Sort by Status</option>
          </select>
          <button
            onClick={() => setShowContractModal(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Contract
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard
          title="Active Contracts"
          value={contracts.filter(c => c.status === 'Active').length}
          icon={CheckCircle}
          color="green"
          subtitle={`$${(contracts.filter(c => c.status === 'Active').reduce((sum, c) => sum + c.value, 0) / 1000000).toFixed(1)}M total value`}
        />
        <SummaryCard
          title="Expiring Soon"
          value={contracts.filter(c => c.status === 'Expiring Soon').length}
          icon={AlertTriangle}
          color="yellow"
          subtitle="Next 30 days"
        />
        <SummaryCard
          title="Auto-Renewal"
          value={contracts.filter(c => c.autoRenewal).length}
          icon={RefreshCw}
          color="blue"
          subtitle={`${Math.round((contracts.filter(c => c.autoRenewal).length / contracts.length) * 100)}% of contracts`}
        />
        <SummaryCard
          title="Total Value"
          value={`$${(contracts.reduce((sum, c) => sum + c.value, 0) / 1000000).toFixed(1)}M`}
          icon={DollarSign}
          color="purple"
          subtitle="Annual contract value"
        />
      </div>

      {/* Renewal Alerts */}
      {contracts.some(c => c.status === 'Expiring Soon') && (
        <div className="bg-warning/5 border border-warning/20 rounded-lg p-4">
          <div className="flex items-center mb-2">
            <Bell className="h-5 w-5 text-warning mr-2" />
            <h3 className="text-sm font-medium text-yellow-800">Renewal Notifications</h3>
          </div>
          <div className="space-y-2">
            {contracts.filter(c => c.status === 'Expiring Soon').map(contract => (
              <div key={contract.id} className="flex items-center justify-between">
                <span className="text-sm text-warning">
                  {contract.title} with {contract.provider} expires in {getDaysUntilExpiry(contract.endDate)} days
                </span>
                <button className="text-warning hover:text-warning text-sm font-medium">
                  Review
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Results Summary */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-border">
        <p className="text-sm text-muted-foreground">
          Showing {sortedContracts.length} of {contracts.length} contracts
        </p>
      </div>

      {/* Contracts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {sortedContracts.map((contract) => (
          <ContractCard key={contract.id} contract={contract} />
        ))}
      </div>

      {sortedContracts.length === 0 && (
        <div className="text-center py-12">
          <FileText className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-foreground">No contracts found</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Try adjusting your search criteria or add a new contract.
          </p>
          <div className="mt-6">
            <button
              onClick={() => setShowContractModal(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Contract
            </button>
          </div>
        </div>
      )}

      {/* Contract Modal Placeholder */}
      <AnimatePresence>
        {showContractModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={() => setShowContractModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-lg p-6 w-full max-w-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-foreground">New Contract</h2>
                <button
                  onClick={() => setShowContractModal(false)}
                  className="text-gray-400 hover:text-muted-foreground"
                >
                  <Plus className="h-6 w-6 transform rotate-45" />
                </button>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Contract Title
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter contract title"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Provider
                    </label>
                    <select className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                      <option value="">Select provider</option>
                      {providers.filter(p => p !== 'all').map(provider => (
                        <option key={provider} value={provider}>{provider}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="text-center py-8 border-2 border-dashed border-border rounded-lg">
                  <FileText className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                  <p className="text-muted-foreground">Contract form would be implemented here</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ContractManager;