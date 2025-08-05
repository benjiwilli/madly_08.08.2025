import React, { useState } from 'react';

import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const DataSourcePanel = ({ onApplyFilters, activeFilters }) => {
  const [selectedDataSource, setSelectedDataSource] = useState('portfolio');
  const [dateRange, setDateRange] = useState('ytd');
  const [selectedDeals, setSelectedDeals] = useState([]);
  const [customFilters, setCustomFilters] = useState({});

  const dataSources = [
    { value: 'portfolio', label: 'Portfolio Database' },
    { value: 'deals', label: 'Deal Database' },
    { value: 'financial', label: 'Financial Models' },
    { value: 'integration', label: 'Integration Tracker' },
    { value: 'market', label: 'Market Data' }
  ];

  const dateRangeOptions = [
    { value: 'mtd', label: 'Month to Date' },
    { value: 'qtd', label: 'Quarter to Date' },
    { value: 'ytd', label: 'Year to Date' },
    { value: 'trailing12', label: 'Trailing 12 Months' },
    { value: 'custom', label: 'Custom Range' }
  ];

  const availableDeals = [
    { value: 'medspa-alpha', label: 'MedSpa Alpha', status: 'active', ebitda: 1.2 },
    { value: 'wellness-beta', label: 'Wellness Beta', status: 'active', ebitda: 0.8 },
    { value: 'clinic-gamma', label: 'Clinic Gamma', status: 'integration', ebitda: 1.5 },
    { value: 'beauty-delta', label: 'Beauty Delta', status: 'diligence', ebitda: 0.9 },
    { value: 'spa-epsilon', label: 'Spa Epsilon', status: 'active', ebitda: 2.1 },
    { value: 'wellness-zeta', label: 'Wellness Zeta', status: 'integration', ebitda: 1.3 }
  ];

  const filterCategories = [
    {
      id: 'performance',
      name: 'Performance Metrics',
      filters: [
        { id: 'ebitda_min', label: 'Min EBITDA ($M)', type: 'number', value: '' },
        { id: 'ebitda_max', label: 'Max EBITDA ($M)', type: 'number', value: '' },
        { id: 'irr_min', label: 'Min IRR (%)', type: 'number', value: '' },
        { id: 'multiple_min', label: 'Min Multiple', type: 'number', value: '' }
      ]
    },
    {
      id: 'operational',
      name: 'Operational Filters',
      filters: [
        { id: 'status', label: 'Deal Status', type: 'select', options: [
          { value: 'active', label: 'Active' },
          { value: 'integration', label: 'Integration' },
          { value: 'diligence', label: 'Due Diligence' },
          { value: 'closed', label: 'Closed' }
        ]},
        { id: 'region', label: 'Geographic Region', type: 'select', options: [
          { value: 'northeast', label: 'Northeast' },
          { value: 'southeast', label: 'Southeast' },
          { value: 'midwest', label: 'Midwest' },
          { value: 'west', label: 'West Coast' }
        ]}
      ]
    }
  ];

  const connectionStatus = {
    portfolio: { status: 'connected', lastSync: '2025-07-31 21:45:00', records: 1247 },
    deals: { status: 'connected', lastSync: '2025-07-31 21:43:00', records: 89 },
    financial: { status: 'syncing', lastSync: '2025-07-31 21:40:00', records: 156 },
    integration: { status: 'connected', lastSync: '2025-07-31 21:42:00', records: 234 },
    market: { status: 'error', lastSync: '2025-07-31 20:15:00', records: 0 }
  };

  const handleFilterChange = (filterId, value) => {
    setCustomFilters(prev => ({
      ...prev,
      [filterId]: value
    }));
  };

  const handleApplyFilters = () => {
    const filters = {
      dataSource: selectedDataSource,
      dateRange,
      selectedDeals,
      customFilters
    };
    onApplyFilters(filters);
  };

  const handleResetFilters = () => {
    setSelectedDataSource('portfolio');
    setDateRange('ytd');
    setSelectedDeals([]);
    setCustomFilters({});
  };

  return (
    <div className="h-full flex flex-col bg-card border-l border-border">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <h3 className="text-lg font-semibold text-foreground mb-1">Data Sources & Filters</h3>
        <p className="text-sm text-muted-foreground">Configure data connections and apply filters</p>
      </div>
      <div className="flex-1 overflow-y-auto">
        {/* Data Source Selection */}
        <div className="p-4 border-b border-border">
          <h4 className="text-sm font-medium text-foreground mb-3">Primary Data Source</h4>
          <Select
            options={dataSources}
            value={selectedDataSource}
            onChange={setSelectedDataSource}
            placeholder="Select data source"
          />
          
          {/* Connection Status */}
          <div className="mt-3 p-3 bg-muted/20 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-foreground">Connection Status</span>
              <div className={`flex items-center space-x-1 text-xs ${
                connectionStatus?.[selectedDataSource]?.status === 'connected' ? 'text-success' :
                connectionStatus?.[selectedDataSource]?.status === 'syncing'? 'text-warning' : 'text-destructive'
              }`}>
                <div className={`w-2 h-2 rounded-full ${
                  connectionStatus?.[selectedDataSource]?.status === 'connected' ? 'bg-success' :
                  connectionStatus?.[selectedDataSource]?.status === 'syncing'? 'bg-warning' : 'bg-destructive'
                }`} />
                <span className="capitalize">{connectionStatus?.[selectedDataSource]?.status}</span>
              </div>
            </div>
            <div className="text-xs text-muted-foreground space-y-1">
              <div>Last sync: {connectionStatus?.[selectedDataSource]?.lastSync}</div>
              <div>Records: {connectionStatus?.[selectedDataSource]?.records?.toLocaleString()}</div>
            </div>
          </div>
        </div>

        {/* Date Range Filter */}
        <div className="p-4 border-b border-border">
          <h4 className="text-sm font-medium text-foreground mb-3">Date Range</h4>
          <Select
            options={dateRangeOptions}
            value={dateRange}
            onChange={setDateRange}
            placeholder="Select date range"
          />
          
          {dateRange === 'custom' && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Input
                type="date"
                label="Start Date"
                className="text-sm"
              />
              <Input
                type="date"
                label="End Date"
                className="text-sm"
              />
            </div>
          )}
        </div>

        {/* Deal Selection */}
        <div className="p-4 border-b border-border">
          <h4 className="text-sm font-medium text-foreground mb-3">Deal Selection</h4>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {availableDeals?.map(deal => (
              <label key={deal?.value} className="flex items-center space-x-3 p-2 rounded-md hover:bg-muted/50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedDeals?.includes(deal?.value)}
                  onChange={(e) => {
                    if (e?.target?.checked) {
                      setSelectedDeals([...selectedDeals, deal?.value]);
                    } else {
                      setSelectedDeals(selectedDeals?.filter(d => d !== deal?.value));
                    }
                  }}
                  className="rounded border-border text-primary focus:ring-primary"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-foreground">{deal?.label}</div>
                  <div className="text-xs text-muted-foreground">
                    {deal?.status} • ${deal?.ebitda}M EBITDA
                  </div>
                </div>
              </label>
            ))}
          </div>
          
          <div className="mt-3 flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedDeals(availableDeals?.map(d => d?.value))}
              className="flex-1 text-xs"
            >
              Select All
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedDeals([])}
              className="flex-1 text-xs"
            >
              Clear All
            </Button>
          </div>
        </div>

        {/* Custom Filters */}
        <div className="p-4">
          <h4 className="text-sm font-medium text-foreground mb-3">Advanced Filters</h4>
          
          {filterCategories?.map(category => (
            <div key={category?.id} className="mb-4">
              <h5 className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wide">
                {category?.name}
              </h5>
              <div className="space-y-2">
                {category?.filters?.map(filter => (
                  <div key={filter?.id}>
                    {filter?.type === 'select' ? (
                      <Select
                        label={filter?.label}
                        options={filter?.options}
                        value={customFilters?.[filter?.id] || ''}
                        onChange={(value) => handleFilterChange(filter?.id, value)}
                        placeholder={`Select ${filter?.label?.toLowerCase()}`}
                      />
                    ) : (
                      <Input
                        type={filter?.type}
                        label={filter?.label}
                        value={customFilters?.[filter?.id] || ''}
                        onChange={(e) => handleFilterChange(filter?.id, e?.target?.value)}
                        placeholder={`Enter ${filter?.label?.toLowerCase()}`}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Actions */}
      <div className="p-4 border-t border-border space-y-2">
        <Button
          variant="default"
          size="sm"
          onClick={handleApplyFilters}
          iconName="Filter"
          iconPosition="left"
          iconSize={16}
          className="w-full"
        >
          Apply Filters
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleResetFilters}
          iconName="RotateCcw"
          iconPosition="left"
          iconSize={16}
          className="w-full"
        >
          Reset Filters
        </Button>
        
        <div className="pt-2 border-t border-border">
          <Button
            variant="ghost"
            size="sm"
            iconName="RefreshCw"
            iconPosition="left"
            iconSize={16}
            className="w-full text-xs"
          >
            Refresh Data
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DataSourcePanel;