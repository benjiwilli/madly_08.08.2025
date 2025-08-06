import React, { useState, useMemo } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const AuditLogPanel = ({ auditEntries, onEntrySelect, selectedEntry, onFilterChange, filters }) => {
  const [expandedEntries, setExpandedEntries] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState('');

  const actionTypeOptions = [
    { value: 'all', label: 'All Actions' },
    { value: 'create', label: 'Created' },
    { value: 'update', label: 'Updated' },
    { value: 'delete', label: 'Deleted' },
    { value: 'export', label: 'Exported' },
    { value: 'share', label: 'Shared' },
    { value: 'approve', label: 'Approved' }
  ];

  const userOptions = [
    { value: 'all', label: 'All Users' },
    { value: 'john.partner', label: 'John Partner' },
    { value: 'sarah.vp', label: 'Sarah VP' },
    { value: 'mike.analyst', label: 'Mike Analyst' },
    { value: 'lisa.director', label: 'Lisa Director' }
  ];

  const dealOptions = [
    { value: 'all', label: 'All Deals' },
    { value: 'deal-001', label: 'Radiance MedSpa' },
    { value: 'deal-002', label: 'Elite Wellness' },
    { value: 'deal-003', label: 'Glow Aesthetics' },
    { value: 'deal-004', label: 'Luxe Dermatology' }
  ];

  const filteredEntries = useMemo(() => {
    return auditEntries?.filter(entry => {
      const matchesSearch = entry?.description?.toLowerCase()?.includes(searchTerm?.toLowerCase()) ||
                           entry?.user?.toLowerCase()?.includes(searchTerm?.toLowerCase());
      const matchesAction = filters?.actionType === 'all' || entry?.actionType === filters?.actionType;
      const matchesUser = filters?.user === 'all' || entry?.userId === filters?.user;
      const matchesDeal = filters?.deal === 'all' || entry?.dealId === filters?.deal;
      
      return matchesSearch && matchesAction && matchesUser && matchesDeal;
    });
  }, [auditEntries, searchTerm, filters]);

  const toggleExpanded = (entryId) => {
    const newExpanded = new Set(expandedEntries);
    if (newExpanded?.has(entryId)) {
      newExpanded?.delete(entryId);
    } else {
      newExpanded?.add(entryId);
    }
    setExpandedEntries(newExpanded);
  };

  const getActionIcon = (actionType) => {
    const iconMap = {
      create: 'Plus',
      update: 'Edit',
      delete: 'Trash2',
      export: 'Download',
      share: 'Share2',
      approve: 'CheckCircle'
    };
    return iconMap?.[actionType] || 'Activity';
  };

  const getActionColor = (actionType) => {
    const colorMap = {
      create: 'text-success',
      update: 'text-primary',
      delete: 'text-destructive',
      export: 'text-primary',
      share: 'text-warning',
      approve: 'text-emerald-600'
    };
    return colorMap?.[actionType] || 'text-muted-foreground';
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp)?.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="h-full flex flex-col bg-card border-r border-border">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <h2 className="text-lg font-semibold text-foreground mb-4">Audit Trail</h2>
        
        {/* Search */}
        <Input
          type="search"
          placeholder="Search audit entries..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e?.target?.value)}
          className="mb-4"
        />

        {/* Filters */}
        <div className="grid grid-cols-1 gap-3">
          <Select
            label="Action Type"
            options={actionTypeOptions}
            value={filters?.actionType}
            onChange={(value) => onFilterChange({ ...filters, actionType: value })}
          />
          
          <Select
            label="User"
            options={userOptions}
            value={filters?.user}
            onChange={(value) => onFilterChange({ ...filters, user: value })}
          />
          
          <Select
            label="Deal"
            options={dealOptions}
            value={filters?.deal}
            onChange={(value) => onFilterChange({ ...filters, deal: value })}
          />
        </div>

        <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
          <span>{filteredEntries?.length} entries</span>
          <Button variant="ghost" size="sm" iconName="Filter">
            Clear Filters
          </Button>
        </div>
      </div>
      {/* Audit Entries */}
      <div className="flex-1 overflow-y-auto">
        <div className="space-y-1 p-2">
          {filteredEntries?.map((entry) => (
            <div
              key={entry?.id}
              className={`rounded-lg border transition-all cursor-pointer ${
                selectedEntry?.id === entry?.id
                  ? 'border-primary bg-primary/5' :'border-border hover:border-primary/50 hover:bg-muted/50'
              }`}
              onClick={() => onEntrySelect(entry)}
            >
              <div className="p-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3 flex-1">
                    <div className={`p-1.5 rounded-full ${getActionColor(entry?.actionType)} bg-current/10`}>
                      <Icon name={getActionIcon(entry?.actionType)} size={14} className="text-current" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="text-sm font-medium text-foreground truncate">
                          {entry?.user}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatTimestamp(entry?.timestamp)}
                        </span>
                      </div>
                      
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {entry?.description}
                      </p>
                      
                      {entry?.dealName && (
                        <div className="flex items-center space-x-1 mt-1">
                          <Icon name="Building" size={12} className="text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">{entry?.dealName}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e?.stopPropagation();
                      toggleExpanded(entry?.id);
                    }}
                    iconName={expandedEntries?.has(entry?.id) ? "ChevronUp" : "ChevronDown"}
                    iconSize={14}
                  />
                </div>

                {/* Expanded Details */}
                {expandedEntries?.has(entry?.id) && (
                  <div className="mt-3 pt-3 border-t border-border">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Session ID:</span>
                        <span className="font-mono text-foreground">{entry?.sessionId}</span>
                      </div>
                      
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">IP Address:</span>
                        <span className="font-mono text-foreground">{entry?.ipAddress}</span>
                      </div>
                      
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">User Agent:</span>
                        <span className="font-mono text-foreground truncate max-w-32" title={entry?.userAgent}>
                          {entry?.userAgent}
                        </span>
                      </div>
                      
                      {entry?.affectedFields && entry?.affectedFields?.length > 0 && (
                        <div className="text-xs">
                          <span className="text-muted-foreground">Affected Fields:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {entry?.affectedFields?.map((field, index) => (
                              <span
                                key={index}
                                className="px-2 py-0.5 bg-muted text-muted-foreground rounded text-xs"
                              >
                                {field}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AuditLogPanel;