import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './Card';
import Button from './Button';
import { Badge } from './Badge';
import Input from './Input';
import { 
  Search, 
  X, 
  FileText, 
  Calendar, 
  CheckSquare, 
  DollarSign,
  Building,
  Users,
  ArrowRight,
  Filter,
  Clock,
  TrendingUp
} from 'lucide-react';
import { searchService } from '../../utils/quickActionsService';
import { formatCurrency, formatDate } from '../../utils/formatters';

const RealSearchModal = ({ isOpen, onClose, onResultClick }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ deals: [], tasks: [], documents: [] });
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [filters, setFilters] = useState({
    type: 'all',
    status: 'all',
    dateRange: 'all'
  });
  const [selectedResult, setSelectedResult] = useState(null);
  
  const inputRef = useRef(null);
  const searchTimeoutRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (query.length >= 2) {
      // Debounce search
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
      
      searchTimeoutRef.current = setTimeout(() => {
        performSearch();
        getSuggestions();
      }, 300);
    } else {
      setResults({ deals: [], tasks: [], documents: [] });
      setSuggestions([]);
    }

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [query, filters]);

  const performSearch = async () => {
    if (!query.trim()) return;

    try {
      setLoading(true);
      const searchResults = await searchService.search(query, filters);
      setResults(searchResults);
    } catch (error) {
      console.error('Search error:', error);
      setResults({ deals: [], tasks: [], documents: [], total: 0 });
    } finally {
      setLoading(false);
    }
  };

  const getSuggestions = async () => {
    if (!query.trim() || query.length < 2) return;

    try {
      const searchSuggestions = await searchService.getSearchSuggestions(query);
      setSuggestions(searchSuggestions);
    } catch (error) {
      console.error('Error getting suggestions:', error);
      setSuggestions([]);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setQuery(suggestion.text);
    setSuggestions([]);
  };

  const handleResultClick = (result, type) => {
    setSelectedResult({ ...result, type });
    if (onResultClick) {
      onResultClick(result, type);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'active': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'text-red-600';
      case 'high': return 'text-orange-600';
      case 'normal': return 'text-blue-600';
      case 'low': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'urgent': return <TrendingUp className="w-4 h-4" />;
      case 'high': return <TrendingUp className="w-4 h-4" />;
      case 'normal': return <Clock className="w-4 h-4" />;
      case 'low': return <Clock className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="w-full max-w-4xl max-h-[80vh] overflow-hidden">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Search className="w-5 h-5" />
              <span>Search Deals, Tasks & Documents</span>
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
          
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search deals, companies, tasks, or documents..."
              className="pl-10 pr-4"
            />
            {loading && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
              </div>
            )}
          </div>

          {/* Filters */}
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4" />
              <span>Filters:</span>
            </div>
            
            <select
              value={filters.type}
              onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value }))}
              className="text-sm border rounded px-2 py-1"
            >
              <option value="all">All Types</option>
              <option value="deals">Deals</option>
              <option value="tasks">Tasks</option>
              <option value="documents">Documents</option>
            </select>

            <select
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
              className="text-sm border rounded px-2 py-1"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        </CardHeader>

        <CardContent className="overflow-y-auto max-h-[60vh]">
          {/* Search Suggestions */}
          {suggestions.length > 0 && (
            <div className="mb-4">
              <h4 className="text-sm font-medium mb-2">Suggestions</h4>
              <div className="space-y-1">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="w-full text-left p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center gap-2"
                  >
                    <Search className="w-4 h-4 text-gray-400" />
                    <span>{suggestion.text}</span>
                    <Badge variant="outline" className="text-xs">
                      {suggestion.type}
                    </Badge>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Search Results */}
          {query.length >= 2 && (
            <div className="space-y-6">
              {/* Deals Results */}
              {results.deals.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                    <Building className="w-5 h-5" />
                    <span>Deals ({results.deals.length})</span>
                  </h3>
                  <div className="space-y-2">
                    {results.deals.map((deal) => (
                      <div
                        key={deal.id}
                        onClick={() => handleResultClick(deal, 'deal')}
                        className="p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium">{deal.name}</h4>
                              <Badge className={`text-xs ${getStatusColor(deal.status)}`}>
                                {deal.status}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <DollarSign className="w-3 h-3" />
                                {formatCurrency(deal.estimated_value || 0)}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {formatDate(deal.created_at)}
                              </span>
                              {deal.sector && (
                                <span className="flex items-center gap-1">
                                  <Building className="w-3 h-3" />
                                  {deal.sector}
                                </span>
                              )}
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-gray-400" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tasks Results */}
              {results.tasks.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                    <CheckSquare className="w-5 h-5" />
                    <span>Tasks ({results.tasks.length})</span>
                  </h3>
                  <div className="space-y-2">
                    {results.tasks.map((task) => (
                      <div
                        key={task.id}
                        onClick={() => handleResultClick(task, 'task')}
                        className="p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <div className={`${getPriorityColor(task.priority)}`}>
                                {getPriorityIcon(task.priority)}
                              </div>
                              <h4 className="font-medium">{task.title}</h4>
                              <Badge variant="outline" className="text-xs">
                                {task.priority}
                              </Badge>
                              <Badge className={`text-xs ${getStatusColor(task.status)}`}>
                                {task.status}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              {task.dueAt && (
                                <span className="flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  Due: {formatDate(task.dueAt)}
                                </span>
                              )}
                              {task.estimateHours && (
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {task.estimateHours}h
                                </span>
                              )}
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-gray-400" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Documents Results */}
              {results.documents.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    <span>Documents ({results.documents.length})</span>
                  </h3>
                  <div className="space-y-2">
                    {results.documents.map((doc) => (
                      <div
                        key={doc.id}
                        onClick={() => handleResultClick(doc, 'document')}
                        className="p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium">{doc.name}</h4>
                              <Badge variant="outline" className="text-xs">
                                {doc.type}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Users className="w-3 h-3" />
                                {doc.owner}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {formatDate(doc.created_at)}
                              </span>
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-gray-400" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* No Results */}
              {results.total === 0 && query.length >= 2 && !loading && (
                <div className="text-center py-8 text-muted-foreground">
                  <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium">No results found</p>
                  <p className="text-sm">Try adjusting your search terms or filters</p>
                </div>
              )}
            </div>
          )}

          {/* Initial State */}
          {query.length < 2 && (
            <div className="text-center py-8 text-muted-foreground">
              <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">Start typing to search</p>
              <p className="text-sm">Search across deals, tasks, and documents</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default RealSearchModal; 