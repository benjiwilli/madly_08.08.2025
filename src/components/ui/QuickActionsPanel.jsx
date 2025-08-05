import React, { useState, useMemo } from 'react';
import { 
  Plus, Upload, Calculator, Download, Calendar, CheckSquare, 
  Search, BarChart3, RefreshCw, X, Filter, Star, Clock, Zap
} from 'lucide-react';
import Button from './Button';

const QuickActionsPanel = ({ 
  actions = [], 
  onActionClick, 
  onRefresh,
  showCategories = true,
  maxVisible = 8,
  className = ""
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showAll, setShowAll] = useState(false);

  // Get unique categories
  const categories = useMemo(() => {
    const cats = [...new Set(actions.map(a => a.category))];
    return ['all', ...cats];
  }, [actions]);

  // Filter actions based on search and category
  const filteredActions = useMemo(() => {
    let filtered = actions;
    
    if (searchTerm) {
      filtered = filtered.filter(action => 
        action.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
        action.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(action => action.category === selectedCategory);
    }
    
    return filtered;
  }, [actions, searchTerm, selectedCategory]);

  // Get visible actions
  const visibleActions = showAll ? filteredActions : filteredActions.slice(0, maxVisible);

  // Helper function to get icon component
  const getIconComponent = (iconName) => {
    const iconMap = {
      Plus, Upload, Calculator, Download, Calendar, CheckSquare, 
      Search, BarChart3, RefreshCw, Filter, Star, Clock, Zap
    };
    return iconMap[iconName] || Search;
  };

  // Get category display name
  const getCategoryName = (category) => {
    const categoryMap = {
      'deal-management': 'Deal Management',
      'data-management': 'Data Management',
      'analysis': 'Analysis',
      'reporting': 'Reporting',
      'collaboration': 'Collaboration',
      'analytics': 'Analytics',
      'workflow': 'Workflow',
      'search': 'Search'
    };
    return categoryMap[category] || category;
  };

  const handleActionClick = (action) => {
    if (onActionClick) {
      onActionClick(action);
    } else if (action.action) {
      action.action();
    }
  };

  return (
    <div className={`bg-white border border-gray-200 rounded-lg ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
          <div className="flex items-center gap-2">
            <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded-full">
              AI-powered
            </span>
            {onRefresh && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onRefresh}
                iconName="RefreshCw"
                iconSize={14}
                className="text-gray-500 hover:text-gray-700"
              />
            )}
          </div>
        </div>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowAll(!showAll)}
          className="text-gray-500 hover:text-gray-700"
        >
          {showAll ? 'Show Less' : `Show All (${actions.length})`}
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="p-4 border-b border-gray-100 space-y-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
          <input
            type="text"
            placeholder="Search actions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Category Filters */}
        {showCategories && categories.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1 text-xs rounded-full border transition-colors ${
                  selectedCategory === category
                    ? 'bg-indigo-100 border-indigo-300 text-indigo-700'
                    : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                }`}
              >
                {category === 'all' ? 'All' : getCategoryName(category)}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Actions Grid */}
      <div className="p-4">
        {visibleActions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Search className="mx-auto mb-2 text-gray-300" size={24} />
            <p>No actions found matching your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {visibleActions.map((action, index) => {
              const IconComponent = getIconComponent(action.icon);
              
              return (
                <div
                  key={`${action.id}-${index}`}
                  className="group relative bg-gray-50 border border-gray-200 rounded-lg p-3 hover:border-indigo-300 hover:bg-indigo-50 transition-all duration-200 cursor-pointer"
                  onClick={() => handleActionClick(action)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="p-2 bg-white rounded-md shadow-sm group-hover:bg-indigo-50 transition-colors">
                        <IconComponent size={18} className="text-indigo-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-medium text-gray-900 truncate">
                          {action.label}
                        </h3>
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                          {action.description}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Shortcut and AI badge */}
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-gray-400 font-mono">
                      {action.shortcut}
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded border border-primary/20">
                        AI
                      </span>
                      {action.category && (
                        <span className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded">
                          {getCategoryName(action.category)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-indigo-100 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-lg pointer-events-none" />
                </div>
              );
            })}
          </div>
        )}

        {/* Show more/less button */}
        {!showAll && filteredActions.length > maxVisible && (
          <div className="mt-4 text-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAll(true)}
            >
              Show {filteredActions.length - maxVisible} More Actions
            </Button>
          </div>
        )}
      </div>

      {/* Footer with stats */}
      <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 rounded-b-lg">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>
            {filteredActions.length} of {actions.length} actions
            {searchTerm && ` matching "${searchTerm}"`}
          </span>
          <div className="flex items-center gap-2">
            <Clock size={12} />
            <span>Updated just now</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickActionsPanel; 