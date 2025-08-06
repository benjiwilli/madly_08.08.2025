import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import { 
  Database, 
  Filter,
  Download,
  Search,
  ArrowUpDown,
  Eye,
  BarChart3,
  Bookmark
} from 'lucide-react';

export default function TransactionDatabase({ sector = 'Technology', timeframe = '12m' }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('dealValue');
  const [sortDirection, setSortDirection] = useState('desc');
  const [filters, setFilters] = useState({
    dealType: 'all',
    dealSize: 'all',
    status: 'all',
    geography: 'all'
  });
  const [selectedTransactions, setSelectedTransactions] = useState([]);

  const [transactions] = useState([
    {
      id: 1,
      target: 'TechCorp AI Solutions',
      targetSector: 'Technology',
      targetSubsector: 'Artificial Intelligence',
      acquirer: 'Strategic Tech Holdings',
      acquirerType: 'Strategic',
      dealValue: 850000000,
      dealType: 'Strategic Acquisition',
      announced: '2024-01-15',
      closed: '2024-03-20',
      status: 'Completed',
      geography: 'North America',
      multiple: 14.2,
      premium: 0.25,
      synergies: 120000000,
      advisors: {
        sell: 'Goldman Sachs',
        buy: 'Morgan Stanley'
      },
      description: 'Leading AI platform for enterprise automation'
    },
    {
      id: 2,
      target: 'HealthTech Innovations',
      targetSector: 'Healthcare',
      targetSubsector: 'Medical Technology',
      acquirer: 'MedDevice Partners',
      acquirerType: 'Financial',
      dealValue: 420000000,
      dealType: 'Financial Acquisition',
      announced: '2024-01-10',
      closed: null,
      status: 'Pending',
      geography: 'North America',
      multiple: 11.8,
      premium: 0.18,
      synergies: 45000000,
      advisors: {
        sell: 'JP Morgan',
        buy: 'Credit Suisse'
      },
      description: 'Innovative medical device manufacturer'
    },
    {
      id: 3,
      target: 'CloudScale Infrastructure',
      targetSector: 'Technology',
      targetSubsector: 'Cloud Services',
      acquirer: 'Enterprise Cloud Corp',
      acquirerType: 'Strategic',
      dealValue: 1200000000,
      dealType: 'Strategic Merger',
      announced: '2023-12-08',
      closed: '2024-02-14',
      status: 'Completed',
      geography: 'Europe',
      multiple: 16.5,
      premium: 0.32,
      synergies: 200000000,
      advisors: {
        sell: 'Barclays',
        buy: 'Deutsche Bank'
      },
      description: 'Leading cloud infrastructure provider'
    },
    {
      id: 4,
      target: 'FinServ Analytics',
      targetSector: 'Financial Services',
      targetSubsector: 'Fintech',
      acquirer: 'Global Bank Holdings',
      acquirerType: 'Strategic',
      dealValue: 650000000,
      dealType: 'Asset Acquisition',
      announced: '2023-11-22',
      closed: '2024-01-30',
      status: 'Completed',
      geography: 'North America',
      multiple: 13.1,
      premium: 0.21,
      synergies: 80000000,
      advisors: {
        sell: 'UBS',
        buy: 'Citi'
      },
      description: 'Financial analytics and risk management platform'
    },
    {
      id: 5,
      target: 'Green Energy Solutions',
      targetSector: 'Energy',
      targetSubsector: 'Renewable Energy',
      acquirer: 'Sustainable Power Fund',
      acquirerType: 'Financial',
      dealValue: 320000000,
      dealType: 'Management Buyout',
      announced: '2024-02-01',
      closed: null,
      status: 'In Progress',
      geography: 'Europe',
      multiple: 9.8,
      premium: 0.15,
      synergies: 25000000,
      advisors: {
        sell: 'Lazard',
        buy: 'Rothschild'
      },
      description: 'Solar and wind energy development company'
    }
  ]);

  useEffect(() => {
    // Load transaction data based on filters
    console.log(`Loading transactions for ${sector} over ${timeframe}`);
  }, [sector, timeframe, filters]);

  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = transaction.target.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transaction.acquirer.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transaction.targetSubsector.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSector = sector === 'Technology' ? true : transaction.targetSector === sector;
    
    const matchesDealType = filters.dealType === 'all' || 
                           (filters.dealType === 'strategic' && transaction.acquirerType === 'Strategic') ||
                           (filters.dealType === 'financial' && transaction.acquirerType === 'Financial');
    
    const matchesStatus = filters.status === 'all' || transaction.status.toLowerCase().includes(filters.status);
    
    const matchesGeography = filters.geography === 'all' || transaction.geography === filters.geography;

    const matchesDealSize = filters.dealSize === 'all' ||
                           (filters.dealSize === 'small' && transaction.dealValue < 100000000) ||
                           (filters.dealSize === 'medium' && transaction.dealValue >= 100000000 && transaction.dealValue < 500000000) ||
                           (filters.dealSize === 'large' && transaction.dealValue >= 500000000);

    return matchesSearch && matchesSector && matchesDealType && matchesStatus && matchesGeography && matchesDealSize;
  });

  const sortedTransactions = [...filteredTransactions].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];
    
    if (sortField === 'dealValue' || sortField === 'multiple') {
      aVal = Number(aVal);
      bVal = Number(bVal);
    } else if (sortField === 'announced') {
      aVal = new Date(aVal);
      bVal = new Date(bVal);
    }
    
    if (sortDirection === 'asc') {
      return aVal > bVal ? 1 : -1;
    } else {
      return aVal < bVal ? 1 : -1;
    }
  });

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const toggleTransactionSelection = (id) => {
    setSelectedTransactions(prev => 
      prev.includes(id) 
        ? prev.filter(t => t !== id)
        : [...prev, id]
    );
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'Completed': 'bg-success/10 text-green-800',
      'Pending': 'bg-warning/10 text-yellow-800',
      'In Progress': 'bg-primary/10 text-blue-800',
      'Terminated': 'bg-destructive/10 text-red-800'
    };
    return statusMap[status] || 'bg-muted text-foreground';
  };

  const getDealTypeBadge = (dealType) => {
    const typeMap = {
      'Strategic Acquisition': 'bg-primary/10 text-blue-800',
      'Financial Acquisition': 'bg-purple-100 text-purple-800',
      'Strategic Merger': 'bg-success/10 text-green-800',
      'Management Buyout': 'bg-orange-100 text-orange-800',
      'Asset Acquisition': 'bg-muted text-foreground'
    };
    return typeMap[dealType] || 'bg-muted text-foreground';
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="Search transactions, companies, or advisors..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-border rounded-md focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
              <Button onClick={() => console.log('Advanced filters')}>
                <Filter className="h-4 w-4 mr-2" />
                Advanced Filters
              </Button>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <select
                value={filters.dealType}
                onChange={(e) => setFilters({...filters, dealType: e.target.value})}
                className="border border-border rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Deal Types</option>
                <option value="strategic">Strategic</option>
                <option value="financial">Financial</option>
              </select>

              <select
                value={filters.dealSize}
                onChange={(e) => setFilters({...filters, dealSize: e.target.value})}
                className="border border-border rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Sizes</option>
                <option value="small">&lt; $100M</option>
                <option value="medium">$100M - $500M</option>
                <option value="large">&gt; $500M</option>
              </select>

              <select
                value={filters.status}
                onChange={(e) => setFilters({...filters, status: e.target.value})}
                className="border border-border rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Status</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
                <option value="progress">In Progress</option>
              </select>

              <select
                value={filters.geography}
                onChange={(e) => setFilters({...filters, geography: e.target.value})}
                className="border border-border rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Regions</option>
                <option value="North America">North America</option>
                <option value="Europe">Europe</option>
                <option value="Asia">Asia</option>
              </select>

              <Button 
                variant="outline" 
                onClick={() => console.log('Export selected')}
                disabled={selectedTransactions.length === 0}
              >
                <Download className="h-4 w-4 mr-2" />
                Export ({selectedTransactions.length})
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transaction Results */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center">
              <Database className="h-5 w-5 mr-2" />
              Transaction Database ({sortedTransactions.length} results)
            </div>
            <div className="text-sm text-muted-foreground">
              {selectedTransactions.length} selected
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-2 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedTransactions.length === sortedTransactions.length && sortedTransactions.length > 0}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedTransactions(sortedTransactions.map(t => t.id));
                        } else {
                          setSelectedTransactions([]);
                        }
                      }}
                      className="rounded"
                    />
                  </th>
                  <th 
                    className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider cursor-pointer hover:bg-muted"
                    onClick={() => handleSort('target')}
                  >
                    <div className="flex items-center">
                      Target Company
                      <ArrowUpDown className="h-4 w-4 ml-1" />
                    </div>
                  </th>
                  <th 
                    className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider cursor-pointer hover:bg-muted"
                    onClick={() => handleSort('dealValue')}
                  >
                    <div className="flex items-center">
                      Deal Value
                      <ArrowUpDown className="h-4 w-4 ml-1" />
                    </div>
                  </th>
                  <th 
                    className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider cursor-pointer hover:bg-muted"
                    onClick={() => handleSort('multiple')}
                  >
                    <div className="flex items-center">
                      Multiple
                      <ArrowUpDown className="h-4 w-4 ml-1" />
                    </div>
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Deal Type
                  </th>
                  <th 
                    className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider cursor-pointer hover:bg-muted"
                    onClick={() => handleSort('announced')}
                  >
                    <div className="flex items-center">
                      Announced
                      <ArrowUpDown className="h-4 w-4 ml-1" />
                    </div>
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sortedTransactions.map((transaction) => (
                  <tr key={transaction.id} className="hover:bg-muted/50">
                    <td className="px-2 py-4">
                      <input
                        type="checkbox"
                        checked={selectedTransactions.includes(transaction.id)}
                        onChange={() => toggleTransactionSelection(transaction.id)}
                        className="rounded"
                      />
                    </td>
                    <td className="px-4 py-4">
                      <div>
                        <div className="text-sm font-medium text-foreground">
                          {transaction.target}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {transaction.targetSubsector} • {transaction.geography}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          Acquirer: {transaction.acquirer}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm font-medium text-foreground">
                        ${(transaction.dealValue / 1000000).toFixed(0)}M
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Premium: {(transaction.premium * 100).toFixed(0)}%
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm font-medium text-foreground">
                        {transaction.multiple}x
                      </div>
                      <div className="text-sm text-muted-foreground">
                        EV/EBITDA
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <Badge className={getDealTypeBadge(transaction.dealType)}>
                        {transaction.dealType}
                      </Badge>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm text-foreground">
                        {new Date(transaction.announced).toLocaleDateString()}
                      </div>
                      {transaction.closed && (
                        <div className="text-sm text-muted-foreground">
                          Closed: {new Date(transaction.closed).toLocaleDateString()}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <Badge className={getStatusBadge(transaction.status)}>
                        {transaction.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => console.log('View details', transaction.id)}
                          className="text-primary hover:text-blue-900"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => console.log('Bookmark', transaction.id)}
                          className="text-gray-400 hover:text-yellow-500"
                        >
                          <Bookmark className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => console.log('Compare', transaction.id)}
                          className="text-gray-400 hover:text-success"
                        >
                          <BarChart3 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
