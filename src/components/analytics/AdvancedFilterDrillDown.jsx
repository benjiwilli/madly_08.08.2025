import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
import { 
  Filter, 
  Search, 
  X, 
  Plus, 
  Minus,
  ChevronDown,
  ChevronRight,
  Calendar,
  DollarSign,
  Target,
  TrendingUp,
  BarChart3,
  PieChart,
  Activity,
  Database,
  RefreshCw,
  Download,
  Settings,
  Eye,
  EyeOff
} from 'lucide-react';

// Filter Types and Operators
const FILTER_TYPES = {
  TEXT: 'text',
  NUMBER: 'number', 
  DATE: 'date',
  SELECT: 'select',
  MULTISELECT: 'multiselect',
  RANGE: 'range',
  BOOLEAN: 'boolean'
};

const OPERATORS = {
  EQUALS: 'equals',
  NOT_EQUALS: 'not_equals',
  CONTAINS: 'contains',
  NOT_CONTAINS: 'not_contains',
  STARTS_WITH: 'starts_with',
  ENDS_WITH: 'ends_with',
  GREATER_THAN: 'greater_than',
  LESS_THAN: 'less_than',
  GREATER_EQUAL: 'greater_equal',
  LESS_EQUAL: 'less_equal',
  BETWEEN: 'between',
  IN: 'in',
  NOT_IN: 'not_in',
  IS_NULL: 'is_null',
  IS_NOT_NULL: 'is_not_null'
};

const OPERATOR_LABELS = {
  [OPERATORS.EQUALS]: 'equals',
  [OPERATORS.NOT_EQUALS]: 'not equals',
  [OPERATORS.CONTAINS]: 'contains',
  [OPERATORS.NOT_CONTAINS]: 'does not contain',
  [OPERATORS.STARTS_WITH]: 'starts with',
  [OPERATORS.ENDS_WITH]: 'ends with',
  [OPERATORS.GREATER_THAN]: 'greater than',
  [OPERATORS.LESS_THAN]: 'less than',
  [OPERATORS.GREATER_EQUAL]: 'greater than or equal',
  [OPERATORS.LESS_EQUAL]: 'less than or equal',
  [OPERATORS.BETWEEN]: 'between',
  [OPERATORS.IN]: 'in',
  [OPERATORS.NOT_IN]: 'not in',
  [OPERATORS.IS_NULL]: 'is empty',
  [OPERATORS.IS_NOT_NULL]: 'is not empty'
};

// Available Fields for Filtering
const FILTER_FIELDS = [
  {
    id: 'deal_name',
    label: 'Deal Name',
    type: FILTER_TYPES.TEXT,
    operators: [OPERATORS.CONTAINS, OPERATORS.NOT_CONTAINS, OPERATORS.STARTS_WITH, OPERATORS.ENDS_WITH]
  },
  {
    id: 'deal_status',
    label: 'Deal Status',
    type: FILTER_TYPES.SELECT,
    operators: [OPERATORS.EQUALS, OPERATORS.NOT_EQUALS, OPERATORS.IN],
    options: [
      { value: 'prospect', label: 'Prospect' },
      { value: 'diligence', label: 'Due Diligence' },
      { value: 'negotiation', label: 'Negotiation' },
      { value: 'closed', label: 'Closed' },
      { value: 'integration', label: 'Integration' }
    ]
  },
  {
    id: 'deal_value',
    label: 'Deal Value ($M)',
    type: FILTER_TYPES.NUMBER,
    operators: [OPERATORS.EQUALS, OPERATORS.GREATER_THAN, OPERATORS.LESS_THAN, OPERATORS.BETWEEN]
  },
  {
    id: 'irr',
    label: 'IRR (%)',
    type: FILTER_TYPES.NUMBER,
    operators: [OPERATORS.EQUALS, OPERATORS.GREATER_THAN, OPERATORS.LESS_THAN, OPERATORS.BETWEEN]
  },
  {
    id: 'ebitda_multiple',
    label: 'EBITDA Multiple',
    type: FILTER_TYPES.NUMBER,
    operators: [OPERATORS.EQUALS, OPERATORS.GREATER_THAN, OPERATORS.LESS_THAN, OPERATORS.BETWEEN]
  },
  {
    id: 'created_date',
    label: 'Created Date',
    type: FILTER_TYPES.DATE,
    operators: [OPERATORS.EQUALS, OPERATORS.GREATER_THAN, OPERATORS.LESS_THAN, OPERATORS.BETWEEN]
  },
  {
    id: 'industry',
    label: 'Industry',
    type: FILTER_TYPES.MULTISELECT,
    operators: [OPERATORS.IN, OPERATORS.NOT_IN],
    options: [
      { value: 'healthcare', label: 'Healthcare' },
      { value: 'technology', label: 'Technology' },
      { value: 'manufacturing', label: 'Manufacturing' },
      { value: 'services', label: 'Services' },
      { value: 'retail', label: 'Retail' }
    ]
  },
  {
    id: 'region',
    label: 'Geographic Region',
    type: FILTER_TYPES.SELECT,
    operators: [OPERATORS.EQUALS, OPERATORS.NOT_EQUALS, OPERATORS.IN],
    options: [
      { value: 'northeast', label: 'Northeast' },
      { value: 'southeast', label: 'Southeast' },
      { value: 'midwest', label: 'Midwest' },
      { value: 'west', label: 'West Coast' },
      { value: 'international', label: 'International' }
    ]
  },
  {
    id: 'is_active',
    label: 'Active Deal',
    type: FILTER_TYPES.BOOLEAN,
    operators: [OPERATORS.EQUALS]
  }
];

// Individual Filter Component
const FilterItem = ({ 
  filter, 
  onUpdate, 
  onRemove, 
  isFirst = false 
}) => {
  const field = FILTER_FIELDS.find(f => f.id === filter.fieldId);
  const availableOperators = field ? field.operators : [];

  const handleFieldChange = (fieldId) => {
    const newField = FILTER_FIELDS.find(f => f.id === fieldId);
    onUpdate({
      ...filter,
      fieldId,
      operator: newField.operators[0] || OPERATORS.EQUALS,
      value: '',
      value2: ''
    });
  };

  const handleOperatorChange = (operator) => {
    onUpdate({
      ...filter,
      operator,
      value: '',
      value2: ''
    });
  };

  const handleValueChange = (value, isSecondValue = false) => {
    onUpdate({
      ...filter,
      [isSecondValue ? 'value2' : 'value']: value
    });
  };

  const renderValueInput = () => {
    if (!field) return null;

    switch (field.type) {
      case FILTER_TYPES.TEXT:
        return (
          <Input
            value={filter.value || ''}
            onChange={(e) => handleValueChange(e.target.value)}
            placeholder="Enter value"
            className="w-40"
          />
        );

      case FILTER_TYPES.NUMBER:
        if (filter.operator === OPERATORS.BETWEEN) {
          return (
            <div className="flex items-center space-x-2">
              <Input
                type="number"
                value={filter.value || ''}
                onChange={(e) => handleValueChange(e.target.value)}
                placeholder="Min"
                className="w-20"
              />
              <span className="text-muted-foreground">to</span>
              <Input
                type="number"
                value={filter.value2 || ''}
                onChange={(e) => handleValueChange(e.target.value, true)}
                placeholder="Max"
                className="w-20"
              />
            </div>
          );
        }
        return (
          <Input
            type="number"
            value={filter.value || ''}
            onChange={(e) => handleValueChange(e.target.value)}
            placeholder="Enter value"
            className="w-32"
          />
        );

      case FILTER_TYPES.DATE:
        if (filter.operator === OPERATORS.BETWEEN) {
          return (
            <div className="flex items-center space-x-2">
              <Input
                type="date"
                value={filter.value || ''}
                onChange={(e) => handleValueChange(e.target.value)}
                className="w-32"
              />
              <span className="text-muted-foreground">to</span>
              <Input
                type="date"
                value={filter.value2 || ''}
                onChange={(e) => handleValueChange(e.target.value, true)}
                className="w-32"
              />
            </div>
          );
        }
        return (
          <Input
            type="date"
            value={filter.value || ''}
            onChange={(e) => handleValueChange(e.target.value)}
            className="w-40"
          />
        );

      case FILTER_TYPES.SELECT:
        if (filter.operator === OPERATORS.IN) {
          return (
            <Select
              value={Array.isArray(filter.value) ? filter.value : []}
              onChange={handleValueChange}
              options={field.options || []}
              multiple
              className="w-48"
            />
          );
        }
        return (
          <Select
            value={filter.value || ''}
            onChange={handleValueChange}
            options={field.options || []}
            className="w-40"
          />
        );

      case FILTER_TYPES.MULTISELECT:
        return (
          <Select
            value={Array.isArray(filter.value) ? filter.value : []}
            onChange={handleValueChange}
            options={field.options || []}
            multiple
            className="w-48"
          />
        );

      case FILTER_TYPES.BOOLEAN:
        return (
          <Select
            value={filter.value || 'true'}
            onChange={handleValueChange}
            options={[
              { value: 'true', label: 'Yes' },
              { value: 'false', label: 'No' }
            ]}
            className="w-24"
          />
        );

      default:
        return null;
    }
  };

  const needsValue = filter.operator !== OPERATORS.IS_NULL && filter.operator !== OPERATORS.IS_NOT_NULL;

  return (
    <div className="flex items-center space-x-2 p-3 bg-muted/20 rounded-lg">
      {!isFirst && (
        <Select
          value={filter.logic || 'AND'}
          onChange={(value) => onUpdate({ ...filter, logic: value })}
          options={[
            { value: 'AND', label: 'AND' },
            { value: 'OR', label: 'OR' }
          ]}
          className="w-20"
        />
      )}

      <Select
        value={filter.fieldId || ''}
        onChange={handleFieldChange}
        options={FILTER_FIELDS.map(f => ({ value: f.id, label: f.label }))}
        placeholder="Select field"
        className="w-40"
      />

      <Select
        value={filter.operator || ''}
        onChange={handleOperatorChange}
        options={availableOperators.map(op => ({ 
          value: op, 
          label: OPERATOR_LABELS[op] 
        }))}
        placeholder="Operator"
        className="w-36"
        disabled={!field}
      />

      {needsValue && renderValueInput()}

      <Button
        variant="ghost"
        size="sm"
        onClick={onRemove}
        className="text-destructive hover:text-destructive"
      >
        <X size={16} />
      </Button>
    </div>
  );
};

// Filter Group Component (for advanced grouping)
const FilterGroup = ({ 
  group, 
  onUpdate, 
  onRemove, 
  level = 0 
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleAddFilter = () => {
    onUpdate({
      ...group,
      filters: [
        ...group.filters,
        {
          id: `filter-${Date.now()}`,
          fieldId: '',
          operator: OPERATORS.EQUALS,
          value: '',
          logic: 'AND'
        }
      ]
    });
  };

  const handleAddGroup = () => {
    onUpdate({
      ...group,
      groups: [
        ...(group.groups || []),
        {
          id: `group-${Date.now()}`,
          logic: 'AND',
          filters: [],
          groups: []
        }
      ]
    });
  };

  const handleUpdateFilter = (filterId, updatedFilter) => {
    onUpdate({
      ...group,
      filters: group.filters.map(f => 
        f.id === filterId ? updatedFilter : f
      )
    });
  };

  const handleRemoveFilter = (filterId) => {
    onUpdate({
      ...group,
      filters: group.filters.filter(f => f.id !== filterId)
    });
  };

  const handleUpdateGroup = (groupId, updatedGroup) => {
    onUpdate({
      ...group,
      groups: (group.groups || []).map(g => 
        g.id === groupId ? updatedGroup : g
      )
    });
  };

  const handleRemoveGroup = (groupId) => {
    onUpdate({
      ...group,
      groups: (group.groups || []).filter(g => g.id !== groupId)
    });
  };

  const hasContent = group.filters.length > 0 || (group.groups || []).length > 0;

  return (
    <div className={`border border-border rounded-lg p-4 ${level > 0 ? 'ml-4' : ''}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsCollapsed(!isCollapsed)}
            disabled={!hasContent}
          >
            {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
            {level === 0 ? 'Main Filters' : 'Filter Group'}
          </Button>
          
          {level > 0 && (
            <Select
              value={group.logic || 'AND'}
              onChange={(value) => onUpdate({ ...group, logic: value })}
              options={[
                { value: 'AND', label: 'AND' },
                { value: 'OR', label: 'OR' }
              ]}
              className="w-20"
            />
          )}
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleAddFilter}
            className="flex items-center space-x-1"
          >
            <Plus size={14} />
            <span>Filter</span>
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleAddGroup}
            className="flex items-center space-x-1"
          >
            <Plus size={14} />
            <span>Group</span>
          </Button>

          {level > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onRemove}
              className="text-destructive hover:text-destructive"
            >
              <X size={16} />
            </Button>
          )}
        </div>
      </div>

      {!isCollapsed && (
        <div className="space-y-3">
          {/* Individual Filters */}
          {group.filters.map((filter, index) => (
            <FilterItem
              key={filter.id}
              filter={filter}
              onUpdate={(updatedFilter) => handleUpdateFilter(filter.id, updatedFilter)}
              onRemove={() => handleRemoveFilter(filter.id)}
              isFirst={index === 0}
            />
          ))}

          {/* Nested Groups */}
          {(group.groups || []).map((subGroup) => (
            <FilterGroup
              key={subGroup.id}
              group={subGroup}
              onUpdate={(updatedGroup) => handleUpdateGroup(subGroup.id, updatedGroup)}
              onRemove={() => handleRemoveGroup(subGroup.id)}
              level={level + 1}
            />
          ))}

          {/* Empty State */}
          {!hasContent && (
            <div className="text-center py-6 text-muted-foreground">
              <Filter className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No filters added yet</p>
              <p className="text-xs">Click "Filter" to add your first filter condition</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Drill-Down Navigation Component
const DrillDownNavigation = ({ 
  path, 
  onNavigate, 
  onReset 
}) => {
  return (
    <div className="flex items-center space-x-2 mb-4">
      <Button
        variant="ghost"
        size="sm"
        onClick={onReset}
        className="flex items-center space-x-1"
      >
        <Database size={14} />
        <span>All Data</span>
      </Button>
      
      {path.map((level, index) => (
        <React.Fragment key={index}>
          <ChevronRight size={14} className="text-muted-foreground" />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate(index)}
            className="flex items-center space-x-1"
          >
            <span>{level.label}</span>
            <Badge variant="outline" className="text-xs">
              {level.count}
            </Badge>
          </Button>
        </React.Fragment>
      ))}
    </div>
  );
};

// Quick Filter Pills Component
const QuickFilters = ({ 
  activeFilters, 
  onAddFilter, 
  onRemoveFilter 
}) => {
  const quickFilterOptions = [
    { field: 'deal_status', operator: OPERATORS.EQUALS, value: 'active', label: 'Active Deals' },
    { field: 'deal_value', operator: OPERATORS.GREATER_THAN, value: '10', label: 'Large Deals (>$10M)' },
    { field: 'irr', operator: OPERATORS.GREATER_THAN, value: '20', label: 'High IRR (>20%)' },
    { field: 'created_date', operator: OPERATORS.GREATER_THAN, value: '2024-01-01', label: 'This Year' },
    { field: 'industry', operator: OPERATORS.EQUALS, value: 'healthcare', label: 'Healthcare' },
    { field: 'region', operator: OPERATORS.EQUALS, value: 'northeast', label: 'Northeast' }
  ];

  const isFilterActive = (option) => {
    return activeFilters.some(filter => 
      filter.fieldId === option.field && 
      filter.operator === option.operator && 
      filter.value === option.value
    );
  };

  return (
    <div className="flex flex-wrap gap-2">
      {quickFilterOptions.map((option, index) => {
        const isActive = isFilterActive(option);
        return (
          <Button
            key={index}
            variant={isActive ? "default" : "outline"}
            size="sm"
            onClick={() => {
              if (isActive) {
                onRemoveFilter(option);
              } else {
                onAddFilter(option);
              }
            }}
            className="flex items-center space-x-1"
          >
            <span>{option.label}</span>
            {isActive && <X size={12} />}
          </Button>
        );
      })}
    </div>
  );
};

// Main Advanced Filter and Drill-Down Component
const AdvancedFilterDrillDown = ({ 
  data = [], 
  onDataFiltered, 
  onDrillDown 
}) => {
  const [filterGroups, setFilterGroups] = useState({
    id: 'root',
    logic: 'AND',
    filters: [],
    groups: []
  });
  
  const [drillDownPath, setDrillDownPath] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdvancedMode, setIsAdvancedMode] = useState(false);
  const [savedFilters, setSavedFilters] = useState([]);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [filterName, setFilterName] = useState('');

  // Apply filters to data
  const filteredData = useMemo(() => {
    let result = [...data];

    // Apply search term
    if (searchTerm) {
      result = result.filter(item => 
        Object.values(item).some(value => 
          String(value).toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    // Apply filter groups
    result = applyFilterGroup(result, filterGroups);

    return result;
  }, [data, filterGroups, searchTerm]);

  // Apply drill-down path
  const drillDownData = useMemo(() => {
    let result = filteredData;
    
    drillDownPath.forEach(level => {
      result = result.filter(item => item[level.field] === level.value);
    });
    
    return result;
  }, [filteredData, drillDownPath]);

  // Notify parent of filtered data
  useEffect(() => {
    onDataFiltered?.(drillDownData);
  }, [drillDownData, onDataFiltered]);

  const applyFilterGroup = useCallback((data, group) => {
    if (!group.filters.length && !(group.groups || []).length) {
      return data;
    }

    const filterResults = group.filters.map(filter => 
      applyFilter(data, filter)
    );

    const groupResults = (group.groups || []).map(subGroup => 
      applyFilterGroup(data, subGroup)
    );

    const allResults = [...filterResults, ...groupResults];

    if (group.logic === 'OR') {
      // Union of all results
      const unionSet = new Set();
      allResults.forEach(result => {
        result.forEach(item => unionSet.add(item));
      });
      return Array.from(unionSet);
    } else {
      // Intersection of all results
      return allResults.reduce((acc, result) => {
        if (acc === null) return result;
        return acc.filter(item => result.includes(item));
      }, null) || [];
    }
  }, []);

  const applyFilter = useCallback((data, filter) => {
    if (!filter.fieldId || !filter.operator) return data;

    return data.filter(item => {
      const fieldValue = item[filter.fieldId];
      const filterValue = filter.value;
      const filterValue2 = filter.value2;

      switch (filter.operator) {
        case OPERATORS.EQUALS:
          return String(fieldValue) === String(filterValue);
        
        case OPERATORS.NOT_EQUALS:
          return String(fieldValue) !== String(filterValue);
        
        case OPERATORS.CONTAINS:
          return String(fieldValue).toLowerCase().includes(String(filterValue).toLowerCase());
        
        case OPERATORS.NOT_CONTAINS:
          return !String(fieldValue).toLowerCase().includes(String(filterValue).toLowerCase());
        
        case OPERATORS.STARTS_WITH:
          return String(fieldValue).toLowerCase().startsWith(String(filterValue).toLowerCase());
        
        case OPERATORS.ENDS_WITH:
          return String(fieldValue).toLowerCase().endsWith(String(filterValue).toLowerCase());
        
        case OPERATORS.GREATER_THAN:
          return Number(fieldValue) > Number(filterValue);
        
        case OPERATORS.LESS_THAN:
          return Number(fieldValue) < Number(filterValue);
        
        case OPERATORS.GREATER_EQUAL:
          return Number(fieldValue) >= Number(filterValue);
        
        case OPERATORS.LESS_EQUAL:
          return Number(fieldValue) <= Number(filterValue);
        
        case OPERATORS.BETWEEN:
          return Number(fieldValue) >= Number(filterValue) && Number(fieldValue) <= Number(filterValue2);
        
        case OPERATORS.IN:
          const inValues = Array.isArray(filterValue) ? filterValue : [filterValue];
          return inValues.includes(String(fieldValue));
        
        case OPERATORS.NOT_IN:
          const notInValues = Array.isArray(filterValue) ? filterValue : [filterValue];
          return !notInValues.includes(String(fieldValue));
        
        case OPERATORS.IS_NULL:
          return fieldValue == null || fieldValue === '';
        
        case OPERATORS.IS_NOT_NULL:
          return fieldValue != null && fieldValue !== '';
        
        default:
          return true;
      }
    });
  }, []);

  const handleDrillDown = useCallback((field, value, label) => {
    const newLevel = { field, value, label, count: drillDownData.length };
    setDrillDownPath(prev => [...prev, newLevel]);
    onDrillDown?.(field, value, label);
  }, [drillDownData.length, onDrillDown]);

  const handleNavigateDrillDown = useCallback((levelIndex) => {
    setDrillDownPath(prev => prev.slice(0, levelIndex + 1));
  }, []);

  const handleResetDrillDown = useCallback(() => {
    setDrillDownPath([]);
  }, []);

  const handleQuickFilterAdd = useCallback((quickFilter) => {
    const newFilter = {
      id: `filter-${Date.now()}`,
      fieldId: quickFilter.field,
      operator: quickFilter.operator,
      value: quickFilter.value,
      logic: 'AND'
    };

    setFilterGroups(prev => ({
      ...prev,
      filters: [...prev.filters, newFilter]
    }));
  }, []);

  const handleQuickFilterRemove = useCallback((quickFilter) => {
    setFilterGroups(prev => ({
      ...prev,
      filters: prev.filters.filter(filter => 
        !(filter.fieldId === quickFilter.field && 
          filter.operator === quickFilter.operator && 
          filter.value === quickFilter.value)
      )
    }));
  }, []);

  const handleSaveFilter = useCallback(() => {
    if (!filterName.trim()) return;

    const savedFilter = {
      id: `saved-${Date.now()}`,
      name: filterName,
      filterGroups,
      createdAt: new Date().toISOString()
    };

    setSavedFilters(prev => [...prev, savedFilter]);
    setFilterName('');
    setShowSaveDialog(false);

    // Save to localStorage
    localStorage.setItem('saved_filters', JSON.stringify([...savedFilters, savedFilter]));
  }, [filterName, filterGroups, savedFilters]);

  const handleLoadFilter = useCallback((savedFilter) => {
    setFilterGroups(savedFilter.filterGroups);
  }, []);

  const handleClearFilters = useCallback(() => {
    setFilterGroups({
      id: 'root',
      logic: 'AND',
      filters: [],
      groups: []
    });
    setSearchTerm('');
    setDrillDownPath([]);
  }, []);

  const getActiveFilterCount = useCallback(() => {
    const countFilters = (group) => {
      let count = group.filters.length;
      (group.groups || []).forEach(subGroup => {
        count += countFilters(subGroup);
      });
      return count;
    };
    
    return countFilters(filterGroups);
  }, [filterGroups]);

  // Load saved filters from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('saved_filters');
    if (saved) {
      try {
        setSavedFilters(JSON.parse(saved));
      } catch (error) {
        console.error('Failed to load saved filters:', error);
      }
    }
  }, []);

  const activeFilterCount = getActiveFilterCount();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Advanced Filters & Drill-Down</h3>
          <p className="text-sm text-muted-foreground">
            {drillDownData.length.toLocaleString()} of {data.length.toLocaleString()} records
            {activeFilterCount > 0 && ` • ${activeFilterCount} filters active`}
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsAdvancedMode(!isAdvancedMode)}
          >
            {isAdvancedMode ? 'Simple' : 'Advanced'}
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSaveDialog(true)}
            disabled={activeFilterCount === 0}
          >
            Save Filter
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleClearFilters}
            disabled={activeFilterCount === 0 && !searchTerm && drillDownPath.length === 0}
          >
            Clear All
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center space-x-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search across all fields..."
            className="pl-10"
          />
        </div>
      </div>

      {/* Quick Filters */}
      {!isAdvancedMode && (
        <div>
          <h4 className="text-sm font-medium text-foreground mb-3">Quick Filters</h4>
          <QuickFilters
            activeFilters={filterGroups.filters}
            onAddFilter={handleQuickFilterAdd}
            onRemoveFilter={handleQuickFilterRemove}
          />
        </div>
      )}

      {/* Advanced Filter Builder */}
      {isAdvancedMode && (
        <div>
          <h4 className="text-sm font-medium text-foreground mb-3">Filter Conditions</h4>
          <FilterGroup
            group={filterGroups}
            onUpdate={setFilterGroups}
            onRemove={() => {}}
            level={0}
          />
        </div>
      )}

      {/* Drill-Down Navigation */}
      {drillDownPath.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-foreground mb-3">Navigation Path</h4>
          <DrillDownNavigation
            path={drillDownPath}
            onNavigate={handleNavigateDrillDown}
            onReset={handleResetDrillDown}
          />
        </div>
      )}

      {/* Saved Filters */}
      {savedFilters.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-foreground mb-3">Saved Filters</h4>
          <div className="flex flex-wrap gap-2">
            {savedFilters.map((savedFilter) => (
              <Button
                key={savedFilter.id}
                variant="outline"
                size="sm"
                onClick={() => handleLoadFilter(savedFilter)}
                className="flex items-center space-x-1"
              >
                <span>{savedFilter.name}</span>
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Save Filter Dialog */}
      {showSaveDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card border border-border rounded-xl shadow-xl p-6 w-96">
            <h3 className="text-lg font-semibold text-foreground mb-4">Save Filter</h3>
            <Input
              value={filterName}
              onChange={(e) => setFilterName(e.target.value)}
              placeholder="Enter filter name"
              className="mb-4"
            />
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => setShowSaveDialog(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveFilter}
                disabled={!filterName.trim()}
              >
                Save
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedFilterDrillDown;