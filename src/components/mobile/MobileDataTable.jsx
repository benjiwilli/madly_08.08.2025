// Mobile-Optimized Data Tables & Lists for CPP DealLab
import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import Button from '../ui/Button';
import { Badge } from '../ui/Badge';
import { 
  Search, 
  Filter, 
  SortAsc, 
  SortDesc, 
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  ChevronRight,
  Grid3X3,
  List,
  BarChart3,
  Download,
  Plus,
  RefreshCw
} from 'lucide-react';

// Mobile-First Responsive Table Hook
export const useMobileTable = (data, options = {}) => {
  const [viewMode, setViewMode] = useState('cards'); // 'cards', 'list', 'table'
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [filterText, setFilterText] = useState('');
  const [selectedItems, setSelectedItems] = useState(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  
  const {
    itemsPerPage = 10,
    searchableFields = [],
    sortableFields = [],
    defaultSort = null
  } = options;

  // Apply sorting
  const sortedData = useMemo(() => {
    if (!sortConfig.key) return data;
    
    return [...data].sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];
      
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [data, sortConfig]);

  // Apply filtering
  const filteredData = useMemo(() => {
    if (!filterText) return sortedData;
    
    return sortedData.filter(item =>
      searchableFields.some(field =>
        String(item[field]).toLowerCase().includes(filterText.toLowerCase())
      )
    );
  }, [sortedData, filterText, searchableFields]);

  // Apply pagination
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredData, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const toggleSelection = (id) => {
    setSelectedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const selectAll = () => {
    setSelectedItems(new Set(paginatedData.map(item => item.id)));
  };

  const clearSelection = () => {
    setSelectedItems(new Set());
  };

  useEffect(() => {
    if (defaultSort) {
      setSortConfig(defaultSort);
    }
  }, [defaultSort]);

  return {
    viewMode,
    setViewMode,
    sortConfig,
    handleSort,
    filterText,
    setFilterText,
    selectedItems,
    toggleSelection,
    selectAll,
    clearSelection,
    currentPage,
    setCurrentPage,
    paginatedData,
    totalPages,
    totalItems: filteredData.length,
    hasSelection: selectedItems.size > 0
  };
};

// Mobile Deal Card Component
const MobileDealCard = ({ deal, isSelected, onSelect, onAction }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'closed': return 'bg-blue-100 text-blue-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className={`transition-all duration-200 ${isSelected ? 'ring-2 ring-blue-500' : ''}`}>
      <CardContent className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-start space-x-3 flex-1">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={() => onSelect(deal.id)}
              className="mt-1 h-4 w-4 text-blue-600 rounded"
            />
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold text-gray-900 truncate">
                {deal.name}
              </h3>
              <p className="text-sm text-gray-600">{deal.company}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="ml-2"
          >
            <ChevronRight className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
          </Button>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-4 mb-3">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide">Value</p>
            <p className="text-lg font-semibold text-gray-900">
              ${deal.value?.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide">Stage</p>
            <p className="text-sm font-medium text-gray-900">{deal.stage}</p>
          </div>
        </div>

        {/* Status and Progress */}
        <div className="flex items-center justify-between mb-3">
          <Badge className={getStatusColor(deal.status)}>
            {deal.status}
          </Badge>
          <div className="text-right">
            <p className="text-xs text-gray-500">Progress</p>
            <div className="w-16 bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full" 
                style={{ width: `${deal.progress || 0}%` }}
              />
            </div>
          </div>
        </div>

        {/* Expanded Details */}
        {isExpanded && (
          <div className="pt-3 border-t space-y-3 animate-in slide-in-from-top duration-200">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Owner</p>
                <p className="font-medium">{deal.owner}</p>
              </div>
              <div>
                <p className="text-gray-500">Close Date</p>
                <p className="font-medium">{deal.closeDate}</p>
              </div>
              <div>
                <p className="text-gray-500">Probability</p>
                <p className="font-medium">{deal.probability}%</p>
              </div>
              <div>
                <p className="text-gray-500">Last Activity</p>
                <p className="font-medium">{deal.lastActivity}</p>
              </div>
            </div>

            {deal.description && (
              <div>
                <p className="text-gray-500 text-sm">Description</p>
                <p className="text-sm">{deal.description}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex space-x-2 pt-2">
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => onAction('view', deal)}
                className="flex-1"
              >
                <Eye className="w-4 h-4 mr-1" />
                View
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => onAction('edit', deal)}
                className="flex-1"
              >
                <Edit className="w-4 h-4 mr-1" />
                Edit
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Mobile List Item Component
const MobileListItem = ({ deal, isSelected, onSelect, onAction }) => {
  return (
    <div className={`flex items-center space-x-3 p-3 border-b hover:bg-gray-50 ${isSelected ? 'bg-blue-50' : ''}`}>
      <input
        type="checkbox"
        checked={isSelected}
        onChange={() => onSelect(deal.id)}
        className="h-4 w-4 text-blue-600 rounded"
      />
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-medium text-gray-900 truncate">
            {deal.name}
          </h4>
          <Badge className="ml-2 text-xs">
            {deal.status}
          </Badge>
        </div>
        <div className="flex items-center justify-between mt-1">
          <p className="text-sm text-gray-600 truncate">
            {deal.company} • {deal.stage}
          </p>
          <p className="text-sm font-medium text-gray-900">
            ${deal.value?.toLocaleString()}
          </p>
        </div>
      </div>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => onAction('view', deal)}
      >
        <MoreVertical className="w-4 h-4" />
      </Button>
    </div>
  );
};

// Mobile Data Table Component
const MobileDataTable = ({ 
  data = [], 
  columns = [], 
  onAction,
  searchableFields = ['name', 'company'],
  title = "Data Table"
}) => {
  const {
    viewMode,
    setViewMode,
    sortConfig,
    handleSort,
    filterText,
    setFilterText,
    selectedItems,
    toggleSelection,
    selectAll,
    clearSelection,
    currentPage,
    setCurrentPage,
    paginatedData,
    totalPages,
    totalItems,
    hasSelection
  } = useMobileTable(data, {
    searchableFields,
    itemsPerPage: 10,
    defaultSort: { key: 'name', direction: 'asc' }
  });

  const [showFilters, setShowFilters] = useState(false);

  const handleAction = (action, item) => {
    onAction?.(action, item);
  };

  const handleBulkAction = (action) => {
    const selectedData = data.filter(item => selectedItems.has(item.id));
    onAction?.(action, selectedData);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
          <p className="text-sm text-gray-600">{totalItems} items</p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="w-4 h-4" />
          </Button>
          
          {/* View Mode Toggle */}
          <div className="hidden sm:flex border rounded-lg">
            <Button
              variant={viewMode === 'cards' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('cards')}
              className="rounded-r-none"
            >
              <Grid3X3 className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('list')}
              className="rounded-none"
            >
              <List className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'table' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('table')}
              className="rounded-l-none"
            >
              <BarChart3 className="w-4 h-4" />
            </Button>
          </div>

          <Button size="sm">
            <Plus className="w-4 h-4 mr-1" />
            Add
          </Button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <Card>
          <CardContent className="p-4">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Search</label>
                <div className="relative mt-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={filterText}
                    onChange={(e) => setFilterText(e.target.value)}
                    placeholder="Search deals..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  {selectedItems.size} of {paginatedData.length} selected
                </p>
                <div className="space-x-2">
                  <Button size="sm" variant="outline" onClick={selectAll}>
                    Select All
                  </Button>
                  <Button size="sm" variant="outline" onClick={clearSelection}>
                    Clear
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Bulk Actions */}
      {hasSelection && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-blue-800">
                {selectedItems.size} item(s) selected
              </p>
              <div className="flex space-x-2">
                <Button size="sm" variant="outline" onClick={() => handleBulkAction('export')}>
                  <Download className="w-4 h-4 mr-1" />
                  Export
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleBulkAction('delete')}>
                  <Trash2 className="w-4 h-4 mr-1" />
                  Delete
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Data Display */}
      <div className="space-y-4">
        {viewMode === 'cards' && (
          <div className="grid grid-cols-1 gap-4">
            {paginatedData.map(item => (
              <MobileDealCard
                key={item.id}
                deal={item}
                isSelected={selectedItems.has(item.id)}
                onSelect={toggleSelection}
                onAction={handleAction}
              />
            ))}
          </div>
        )}

        {viewMode === 'list' && (
          <Card>
            <CardContent className="p-0">
              {paginatedData.map(item => (
                <MobileListItem
                  key={item.id}
                  deal={item}
                  isSelected={selectedItems.has(item.id)}
                  onSelect={toggleSelection}
                  onAction={handleAction}
                />
              ))}
            </CardContent>
          </Card>
        )}

        {viewMode === 'table' && (
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="w-8 px-4 py-3">
                        <input
                          type="checkbox"
                          onChange={selectedItems.size === paginatedData.length ? clearSelection : selectAll}
                          checked={selectedItems.size === paginatedData.length && paginatedData.length > 0}
                          className="h-4 w-4 text-blue-600 rounded"
                        />
                      </th>
                      {columns.map(column => (
                        <th
                          key={column.key}
                          className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                          onClick={() => handleSort(column.key)}
                        >
                          <div className="flex items-center space-x-1">
                            <span>{column.label}</span>
                            {sortConfig.key === column.key && (
                              sortConfig.direction === 'asc' ? 
                                <SortAsc className="w-3 h-3" /> : 
                                <SortDesc className="w-3 h-3" />
                            )}
                          </div>
                        </th>
                      ))}
                      <th className="w-16 px-4 py-3"></th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {paginatedData.map(item => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selectedItems.has(item.id)}
                            onChange={() => toggleSelection(item.id)}
                            className="h-4 w-4 text-blue-600 rounded"
                          />
                        </td>
                        {columns.map(column => (
                          <td key={column.key} className="px-4 py-3 text-sm text-gray-900">
                            {column.render ? column.render(item[column.key], item) : item[column.key]}
                          </td>
                        ))}
                        <td className="px-4 py-3">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleAction('view', item)}
                          >
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Showing {((currentPage - 1) * 10) + 1} to {Math.min(currentPage * 10, totalItems)} of {totalItems} results
          </p>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            
            <div className="flex space-x-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const page = i + 1;
                return (
                  <Button
                    key={page}
                    variant={currentPage === page ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                    className="w-8 h-8 p-0"
                  >
                    {page}
                  </Button>
                );
              })}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {paginatedData.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="text-gray-400 mb-4">
              <BarChart3 className="w-12 h-12 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No data found</h3>
            <p className="text-gray-600 mb-4">
              {filterText ? 'Try adjusting your search criteria.' : 'Get started by adding your first item.'}
            </p>
            <div className="space-x-2">
              {filterText && (
                <Button variant="outline" onClick={() => setFilterText('')}>
                  <RefreshCw className="w-4 h-4 mr-1" />
                  Clear Search
                </Button>
              )}
              <Button>
                <Plus className="w-4 h-4 mr-1" />
                Add Item
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default MobileDataTable;
