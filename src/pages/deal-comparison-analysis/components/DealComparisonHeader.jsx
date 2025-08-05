import React, { useState } from 'react';
import PropTypes from 'prop-types';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';

const DealComparisonHeader = ({ 
  selectedDeals, 
  onAddDeal, 
  onRemoveDeal, 
  onSaveComparison, 
  onExportComparison,
  viewMode,
  onViewModeChange 
}) => {
  const [showFilters, setShowFilters] = useState(false);

  const viewModeOptions = [
    { value: 'executive', label: 'Executive Summary' },
    { value: 'detailed', label: 'Detailed Analysis' },
    { value: 'financial', label: 'Financial Models' },
    { value: 'metrics', label: 'Key Metrics' }
  ];

  const filterOptions = [
    { value: 'all', label: 'All Deals' },
    { value: 'active', label: 'Active Pipeline' },
    { value: 'completed', label: 'Completed Deals' },
    { value: 'medispa', label: 'Medispa Focus' },
    { value: 'wellness', label: 'Wellness Centers' }
  ];

  return (
    <div className="bg-card border-b border-border p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Deal Comparison & Analysis</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Compare up to 4 deals side-by-side with standardized metrics and benchmarking
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Select
            options={viewModeOptions}
            value={viewMode}
            onChange={onViewModeChange}
            className="w-48"
            aria-label="Select view mode for deal comparison"
            id="view-mode-select"
          />
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            iconName="Filter"
            iconPosition="left"
            iconSize={16}
            aria-label={showFilters ? "Hide filters" : "Show filters"}
            aria-expanded={showFilters}
            aria-controls="filters-panel"
          >
            Filters
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={onSaveComparison}
            iconName="Bookmark"
            iconPosition="left"
            iconSize={16}
            aria-label="Save current comparison set"
          >
            Save Set
          </Button>
          
          <Button
            variant="default"
            size="sm"
            onClick={onExportComparison}
            iconName="Download"
            iconPosition="left"
            iconSize={16}
            aria-label="Export comparison data"
          >
            Export
          </Button>
        </div>
      </div>
      {/* Deal Selection Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <span className="text-sm font-medium text-foreground">
            Comparing {selectedDeals?.length} of 4 deals:
          </span>
          
          <div className="flex items-center space-x-2">
            {selectedDeals?.map((deal, index) => (
              <div key={deal?.id} className="flex items-center space-x-1 bg-secondary px-3 py-1 rounded-md">
                <span className="text-sm font-medium text-secondary-foreground">{deal?.name}</span>
                <button
                  onClick={() => onRemoveDeal(deal?.id)}
                  className="text-muted-foreground hover:text-foreground transition-smooth"
                  aria-label={`Remove ${deal?.name} from comparison`}
                  title={`Remove ${deal?.name} from comparison`}
                >
                  <Icon name="X" size={14} aria-hidden="true" />
                </button>
              </div>
            ))}
            
            {selectedDeals?.length < 4 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onAddDeal}
                iconName="Plus"
                iconPosition="left"
                iconSize={14}
                className="text-muted-foreground hover:text-foreground"
                aria-label="Add another deal to comparison"
              >
                Add Deal
              </Button>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <Icon name="Clock" size={14} />
          <span>Last updated: {new Date()?.toLocaleString()}</span>
        </div>
      </div>
      {/* Filters Panel */}
      {showFilters && (
        <section id="filters-panel" className="mt-4 p-4 bg-muted rounded-lg" aria-label="Deal filters">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Select
              label="Deal Status"
              options={filterOptions}
              value="all"
              onChange={() => {}}
              aria-label="Filter by deal status"
              id="status-filter"
            />
            
            <Select
              label="Deal Size"
              options={[
                { value: 'all', label: 'All Sizes' },
                { value: 'small', label: '<$10M' },
                { value: 'medium', label: '$10M-$50M' },
                { value: 'large', label: '>$50M' }
              ]}
              value="all"
              onChange={() => {}}
              aria-label="Filter by deal size"
              id="size-filter"
            />
            
            <Select
              label="Vintage Year"
              options={[
                { value: 'all', label: 'All Years' },
                { value: '2024', label: '2024' },
                { value: '2023', label: '2023' },
                { value: '2022', label: '2022' }
              ]}
              value="all"
              onChange={() => {}}
              aria-label="Filter by vintage year"
              id="year-filter"
            />
            
            <Select
              label="Geography"
              options={[
                { value: 'all', label: 'All Regions' },
                { value: 'northeast', label: 'Northeast' },
                { value: 'southeast', label: 'Southeast' },
                { value: 'west', label: 'West Coast' }
              ]}
              value="all"
              onChange={() => {}}
              aria-label="Filter by geography"
              id="geography-filter"
            />
          </div>
        </section>
      )}
    </div>
  );
};

DealComparisonHeader.propTypes = {
  selectedDeals: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string,
    name: PropTypes.string
  })),
  onAddDeal: PropTypes.func.isRequired,
  onRemoveDeal: PropTypes.func.isRequired,
  onSaveComparison: PropTypes.func.isRequired,
  onExportComparison: PropTypes.func.isRequired,
  viewMode: PropTypes.string.isRequired,
  onViewModeChange: PropTypes.func.isRequired
};

export default DealComparisonHeader;