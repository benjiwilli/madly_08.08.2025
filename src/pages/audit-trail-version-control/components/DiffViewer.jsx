import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';

const DiffViewer = ({ selectedEntry, comparisonMode, onComparisonModeChange }) => {
  const [viewMode, setViewMode] = useState('side-by-side');

  const comparisonModeOptions = [
    { value: 'field-level', label: 'Field Level Changes' },
    { value: 'formula-level', label: 'Formula Level Changes' },
    { value: 'assumption-level', label: 'Assumption Level Changes' }
  ];

  const viewModeOptions = [
    { value: 'side-by-side', label: 'Side by Side' },
    { value: 'unified', label: 'Unified View' },
    { value: 'inline', label: 'Inline Changes' }
  ];

  const mockChanges = {
    'field-level': [
      {
        field: 'Revenue Multiple',
        oldValue: '2.5x',
        newValue: '2.8x',
        type: 'modified',
        section: 'Valuation Assumptions'
      },
      {
        field: 'EBITDA Margin',
        oldValue: '18.5%',
        newValue: '19.2%',
        type: 'modified',
        section: 'Financial Projections'
      },
      {
        field: 'Integration Costs',
        oldValue: null,
        newValue: '$250,000',
        type: 'added',
        section: 'Cost Assumptions'
      },
      {
        field: 'Synergy Timeline',
        oldValue: '24 months',
        newValue: null,
        type: 'deleted',
        section: 'Integration Planning'
      }
    ],
    'formula-level': [
      {
        field: 'Enterprise Value Calculation',
        oldValue: 'EBITDA * Multiple - Net Debt',
        newValue: '(EBITDA * Multiple) - Net Debt + Cash',
        type: 'modified',
        section: 'Valuation Model'
      },
      {
        field: 'Free Cash Flow',
        oldValue: 'EBITDA - CapEx - Working Capital',
        newValue: 'EBITDA - CapEx - ΔWorking Capital - Tax',
        type: 'modified',
        section: 'Cash Flow Model'
      }
    ],
    'assumption-level': [
      {
        field: 'Market Growth Rate',
        oldValue: '5.2% annually',
        newValue: '4.8% annually',
        type: 'modified',
        section: 'Market Assumptions',
        rationale: 'Updated based on latest industry report from IBISWorld'
      },
      {
        field: 'Customer Retention',
        oldValue: '85%',
        newValue: '88%',
        type: 'modified',
        section: 'Operational Assumptions',
        rationale: 'Adjusted based on management interview and historical data review'
      }
    ]
  };

  const getChangeTypeColor = (type) => {
    const colorMap = {
      added: 'text-success bg-success/5 border-success/20',
      deleted: 'text-destructive bg-destructive/5 border-destructive/20',
      modified: 'text-primary bg-primary/5 border-primary/20'
    };
    return colorMap?.[type] || 'text-muted-foreground bg-muted/50 border-border';
  };

  const getChangeTypeIcon = (type) => {
    const iconMap = {
      added: 'Plus',
      deleted: 'Minus',
      modified: 'Edit'
    };
    return iconMap?.[type] || 'Circle';
  };

  const renderSideBySideView = (changes) => {
    return (
      <div className="grid grid-cols-2 gap-4 h-full">
        {/* Before */}
        <div className="border border-border rounded-lg">
          <div className="p-3 border-b border-border bg-destructive/5">
            <h4 className="font-medium text-red-800 flex items-center space-x-2">
              <Icon name="Minus" size={16} />
              <span>Before Changes</span>
            </h4>
          </div>
          <div className="p-4 space-y-3 overflow-y-auto max-h-96">
            {changes?.filter(change => change?.oldValue)?.map((change, index) => (
              <div key={index} className="p-3 bg-destructive/5 border border-destructive/20 rounded">
                <div className="text-sm font-medium text-foreground mb-1">{change?.field}</div>
                <div className="text-sm text-muted-foreground mb-1">{change?.section}</div>
                <div className="font-mono text-sm text-destructive">{change?.oldValue}</div>
              </div>
            ))}
          </div>
        </div>
        {/* After */}
        <div className="border border-border rounded-lg">
          <div className="p-3 border-b border-border bg-success/5">
            <h4 className="font-medium text-green-800 flex items-center space-x-2">
              <Icon name="Plus" size={16} />
              <span>After Changes</span>
            </h4>
          </div>
          <div className="p-4 space-y-3 overflow-y-auto max-h-96">
            {changes?.filter(change => change?.newValue)?.map((change, index) => (
              <div key={index} className="p-3 bg-success/5 border border-success/20 rounded">
                <div className="text-sm font-medium text-foreground mb-1">{change?.field}</div>
                <div className="text-sm text-muted-foreground mb-1">{change?.section}</div>
                <div className="font-mono text-sm text-success">{change?.newValue}</div>
                {change?.rationale && (
                  <div className="text-xs text-muted-foreground mt-2 italic">
                    {change?.rationale}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderUnifiedView = (changes) => {
    return (
      <div className="space-y-3">
        {changes?.map((change, index) => (
          <div key={index} className={`p-4 border rounded-lg ${getChangeTypeColor(change?.type)}`}>
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Icon name={getChangeTypeIcon(change?.type)} size={16} />
                <span className="font-medium">{change?.field}</span>
              </div>
              <span className="text-xs px-2 py-1 bg-white/50 rounded">{change?.section}</span>
            </div>
            
            <div className="space-y-2">
              {change?.oldValue && (
                <div className="flex items-center space-x-2">
                  <Icon name="Minus" size={14} className="text-destructive" />
                  <span className="font-mono text-sm line-through text-destructive">{change?.oldValue}</span>
                </div>
              )}
              
              {change?.newValue && (
                <div className="flex items-center space-x-2">
                  <Icon name="Plus" size={14} className="text-success" />
                  <span className="font-mono text-sm text-success">{change?.newValue}</span>
                </div>
              )}
              
              {change?.rationale && (
                <div className="text-xs text-muted-foreground mt-2 italic pl-6">
                  <Icon name="MessageCircle" size={12} className="inline mr-1" />
                  {change?.rationale}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  if (!selectedEntry) {
    return (
      <div className="h-full flex items-center justify-center bg-muted/20">
        <div className="text-center">
          <Icon name="FileSearch" size={48} className="text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No Entry Selected</h3>
          <p className="text-muted-foreground">
            Select an audit entry from the left panel to view detailed changes
          </p>
        </div>
      </div>
    );
  }

  const changes = mockChanges?.[comparisonMode] || [];

  return (
    <div className="h-full flex flex-col bg-card">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Change Details</h3>
            <p className="text-sm text-muted-foreground">
              {selectedEntry?.user} • {new Date(selectedEntry.timestamp)?.toLocaleString()}
            </p>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" iconName="Download">
              Export
            </Button>
            <Button variant="outline" size="sm" iconName="Share2">
              Share
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Comparison Mode"
            options={comparisonModeOptions}
            value={comparisonMode}
            onChange={onComparisonModeChange}
          />
          
          <Select
            label="View Mode"
            options={viewModeOptions}
            value={viewMode}
            onChange={setViewMode}
          />
        </div>
      </div>
      {/* Content */}
      <div className="flex-1 p-4 overflow-y-auto">
        {changes?.length === 0 ? (
          <div className="text-center py-12">
            <Icon name="FileX" size={48} className="text-muted-foreground mx-auto mb-4" />
            <h4 className="text-lg font-medium text-foreground mb-2">No Changes Found</h4>
            <p className="text-muted-foreground">
              No changes detected for the selected comparison mode
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-muted-foreground">
                {changes?.length} change{changes?.length !== 1 ? 's' : ''} detected
              </span>
              
              <div className="flex items-center space-x-4 text-xs">
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-green-200 border border-green-300 rounded"></div>
                  <span>Added</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-blue-200 border border-blue-300 rounded"></div>
                  <span>Modified</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-red-200 border border-red-300 rounded"></div>
                  <span>Deleted</span>
                </div>
              </div>
            </div>

            {viewMode === 'side-by-side' ? renderSideBySideView(changes) : renderUnifiedView(changes)}
          </>
        )}
      </div>
    </div>
  );
};

export default DiffViewer;