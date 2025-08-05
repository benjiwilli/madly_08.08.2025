import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const SavedReportsLibrary = ({ onSelectReport, selectedReport }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('modified');
  const [viewMode, setViewMode] = useState('list');

  const savedReports = [
    {
      id: 'exec-summary-q3',
      name: 'Q3 2025 Executive Summary',
      description: 'Quarterly portfolio performance overview for board presentation',
      author: 'John Partner',
      created: '2025-07-28',
      modified: '2025-07-31',
      size: '2.4 MB',
      type: 'executive',
      status: 'published',
      views: 45,
      charts: 8,
      pages: 12,
      tags: ['quarterly', 'executive', 'board'],
      thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=300&h=200&fit=crop'
    },
    {
      id: 'deal-analysis-alpha',
      name: 'MedSpa Alpha - Deal Analysis',
      description: 'Comprehensive financial analysis and valuation report',
      author: 'Sarah Director',
      created: '2025-07-25',
      modified: '2025-07-30',
      size: '5.1 MB',
      type: 'analytical',
      status: 'draft',
      views: 23,
      charts: 15,
      pages: 28,
      tags: ['deal-analysis', 'valuation', 'medspa'],
      thumbnail: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=300&h=200&fit=crop'
    },
    {
      id: 'portfolio-dashboard-jul',
      name: 'July Portfolio Dashboard',
      description: 'Real-time KPI monitoring and performance tracking',
      author: 'Mike Analyst',
      created: '2025-07-20',
      modified: '2025-07-31',
      size: '1.8 MB',
      type: 'operational',
      status: 'published',
      views: 67,
      charts: 12,
      pages: 6,
      tags: ['dashboard', 'kpi', 'real-time'],
      thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=300&h=200&fit=crop'
    },
    {
      id: 'integration-progress',
      name: 'Integration Progress Report',
      description: 'Milestone tracking and integration status across portfolio',
      author: 'Lisa Integration',
      created: '2025-07-22',
      modified: '2025-07-29',
      size: '3.2 MB',
      type: 'operational',
      status: 'published',
      views: 34,
      charts: 10,
      pages: 18,
      tags: ['integration', 'milestones', 'progress'],
      thumbnail: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=200&fit=crop'
    },
    {
      id: 'market-analysis-q3',
      name: 'Q3 Market Analysis',
      description: 'Competitive landscape and market trends analysis',
      author: 'David VP',
      created: '2025-07-15',
      modified: '2025-07-26',
      size: '4.7 MB',
      type: 'strategic',
      status: 'review',
      views: 19,
      charts: 13,
      pages: 22,
      tags: ['market', 'competitive', 'trends'],
      thumbnail: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=300&h=200&fit=crop'
    },
    {
      id: 'financial-comparison',
      name: 'Multi-Deal Financial Comparison',
      description: 'Comparative analysis across active portfolio deals',
      author: 'Sarah Director',
      created: '2025-07-18',
      modified: '2025-07-25',
      size: '6.3 MB',
      type: 'analytical',
      status: 'published',
      views: 28,
      charts: 18,
      pages: 35,
      tags: ['comparison', 'financial', 'portfolio'],
      thumbnail: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=300&h=200&fit=crop'
    }
  ];

  const sortOptions = [
    { value: 'modified', label: 'Last Modified' },
    { value: 'created', label: 'Date Created' },
    { value: 'name', label: 'Name' },
    { value: 'views', label: 'Most Viewed' },
    { value: 'size', label: 'File Size' }
  ];

  const filteredAndSortedReports = savedReports?.filter(report => 
      report?.name?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
      report?.description?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
      report?.tags?.some(tag => tag?.toLowerCase()?.includes(searchQuery?.toLowerCase()))
    )?.sort((a, b) => {
      switch (sortBy) {
        case 'modified':
          return new Date(b.modified) - new Date(a.modified);
        case 'created':
          return new Date(b.created) - new Date(a.created);
        case 'name':
          return a?.name?.localeCompare(b?.name);
        case 'views':
          return b?.views - a?.views;
        case 'size':
          return parseFloat(b?.size) - parseFloat(a?.size);
        default:
          return 0;
      }
    });

  const getStatusColor = (status) => {
    switch (status) {
      case 'published': return 'text-success';
      case 'draft': return 'text-warning';
      case 'review': return 'text-primary';
      default: return 'text-muted-foreground';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'executive': return 'TrendingUp';
      case 'analytical': return 'BarChart3';
      case 'operational': return 'Monitor';
      case 'strategic': return 'Globe';
      default: return 'FileText';
    }
  };

  return (
    <div className="h-full flex flex-col bg-card">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-foreground">Saved Reports</h3>
          <div className="flex items-center space-x-2">
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('list')}
              iconName="List"
              iconSize={16}
            />
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('grid')}
              iconName="Grid3X3"
              iconSize={16}
            />
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <Icon name="Search" size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search reports..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e?.target?.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-border rounded-md bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>

        {/* Sort */}
        <div className="flex items-center space-x-2">
          <Icon name="ArrowUpDown" size={16} className="text-muted-foreground" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e?.target?.value)}
            className="text-sm border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            {sortOptions?.map(option => (
              <option key={option?.value} value={option?.value}>{option?.label}</option>
            ))}
          </select>
        </div>
      </div>
      {/* Reports List */}
      <div className="flex-1 overflow-y-auto p-4">
        {viewMode === 'list' ? (
          <div className="space-y-3">
            {filteredAndSortedReports?.map(report => (
              <div
                key={report?.id}
                onClick={() => onSelectReport(report)}
                className={`p-4 rounded-lg border cursor-pointer transition-smooth ${
                  selectedReport?.id === report?.id
                    ? 'border-primary bg-primary/5' :'border-border hover:border-primary/50 hover:bg-muted/50'
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className={`w-10 h-10 rounded-md flex items-center justify-center ${
                    selectedReport?.id === report?.id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                  }`}>
                    <Icon name={getTypeIcon(report?.type)} size={18} />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-medium text-foreground truncate">{report?.name}</h4>
                      <span className={`text-xs capitalize ${getStatusColor(report?.status)}`}>
                        {report?.status}
                      </span>
                    </div>
                    
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{report?.description}</p>
                    
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center space-x-3 text-xs text-muted-foreground">
                        <span>{report?.author}</span>
                        <span>•</span>
                        <span>{report?.modified}</span>
                        <span>•</span>
                        <span>{report?.size}</span>
                      </div>
                      
                      <div className="flex items-center space-x-3 text-xs text-muted-foreground">
                        <span className="flex items-center space-x-1">
                          <Icon name="Eye" size={12} />
                          <span>{report?.views}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Icon name="BarChart3" size={12} />
                          <span>{report?.charts}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Icon name="FileText" size={12} />
                          <span>{report?.pages}</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1 mt-2">
                      {report?.tags?.slice(0, 3)?.map(tag => (
                        <span key={tag} className="px-2 py-1 text-xs bg-muted text-muted-foreground rounded">
                          {tag}
                        </span>
                      ))}
                      {report?.tags?.length > 3 && (
                        <span className="px-2 py-1 text-xs bg-muted text-muted-foreground rounded">
                          +{report?.tags?.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {filteredAndSortedReports?.map(report => (
              <div
                key={report?.id}
                onClick={() => onSelectReport(report)}
                className={`rounded-lg border cursor-pointer transition-smooth overflow-hidden ${
                  selectedReport?.id === report?.id
                    ? 'border-primary bg-primary/5' :'border-border hover:border-primary/50 hover:bg-muted/50'
                }`}
              >
                <div className="aspect-video bg-muted relative overflow-hidden">
                  <img
                    src={report?.thumbnail}
                    alt={report?.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = '/assets/images/no_image.png';
                    }}
                  />
                  <div className="absolute top-2 right-2">
                    <span className={`px-2 py-1 text-xs rounded-full bg-background/90 ${getStatusColor(report?.status)}`}>
                      {report?.status}
                    </span>
                  </div>
                </div>
                
                <div className="p-3">
                  <h4 className="text-sm font-medium text-foreground truncate">{report?.name}</h4>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{report?.description}</p>
                  
                  <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
                    <span>{report?.author}</span>
                    <span>{report?.modified}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {/* Actions */}
      <div className="p-4 border-t border-border">
        <Button
          variant="outline"
          size="sm"
          iconName="Plus"
          iconPosition="left"
          iconSize={16}
          className="w-full"
        >
          New Report
        </Button>
      </div>
    </div>
  );
};

export default SavedReportsLibrary;