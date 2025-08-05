import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ReportTemplateLibrary = ({ onSelectTemplate, selectedTemplate }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const reportTemplates = [
    {
      id: 'executive-summary',
      name: 'Executive Summary',
      category: 'executive',
      description: 'High-level portfolio performance overview for Partners',
      icon: 'TrendingUp',
      lastUsed: '2025-07-30',
      usage: 45,
      charts: [
        {
          id: 'kpi-cards',
          name: 'KPI Cards',
          icon: 'BarChart3',
          type: 'kpi',
          description: 'Key performance indicators display',
          dataKey: 'portfolio'
        },
        {
          id: 'portfolio-performance',
          name: 'Portfolio Performance',
          icon: 'BarChart',
          type: 'bar',
          description: 'Quarterly performance comparison',
          dataKey: 'portfolio'
        },
        {
          id: 'performance-trends',
          name: 'Performance Trends',
          icon: 'TrendingUp',
          type: 'area',
          description: 'Monthly performance trends',
          dataKey: 'performance'
        }
      ]
    },
    {
      id: 'deal-performance',
      name: 'Deal Performance Analysis',
      category: 'analytical',
      description: 'Detailed individual deal metrics and comparisons',
      icon: 'BarChart3',
      lastUsed: '2025-07-31',
      usage: 32,
      charts: [
        {
          id: 'deal-comparison',
          name: 'Deal Comparison',
          icon: 'GitCompare',
          type: 'line',
          description: 'Multi-deal metrics comparison',
          dataKey: 'deals'
        },
        {
          id: 'service-mix',
          name: 'Service Mix',
          icon: 'PieChart',
          type: 'pie',
          description: 'Revenue breakdown by service type',
          dataKey: 'services'
        },
        {
          id: 'composed-analysis',
          name: 'Composed Analysis',
          icon: 'Activity',
          type: 'composed',
          description: 'Combined bar and line analysis',
          dataKey: 'performance'
        }
      ]
    },
    {
      id: 'portfolio-dashboard',
      name: 'Portfolio Dashboard',
      category: 'operational',
      description: 'Real-time KPI monitoring with drill-down capabilities',
      icon: 'Monitor',
      lastUsed: '2025-07-29',
      usage: 67,
      charts: [
        {
          id: 'kpi-cards',
          name: 'KPI Cards',
          icon: 'BarChart3',
          type: 'kpi',
          description: 'Key performance indicators display',
          dataKey: 'portfolio'
        },
        {
          id: 'portfolio-performance',
          name: 'Portfolio Performance',
          icon: 'BarChart',
          type: 'bar',
          description: 'Quarterly performance comparison',
          dataKey: 'portfolio'
        },
        {
          id: 'performance-trends',
          name: 'Performance Trends',
          icon: 'TrendingUp',
          type: 'area',
          description: 'Monthly performance trends',
          dataKey: 'performance'
        }
      ]
    },
    {
      id: 'integration-tracker',
      name: 'Integration Progress Report',
      category: 'operational',
      description: 'Milestone tracking and integration status updates',
      icon: 'CheckSquare',
      lastUsed: '2025-07-28',
      usage: 28,
      charts: [
        {
          id: 'deal-comparison',
          name: 'Deal Comparison',
          icon: 'GitCompare',
          type: 'line',
          description: 'Multi-deal metrics comparison',
          dataKey: 'deals'
        },
        {
          id: 'performance-trends',
          name: 'Performance Trends',
          icon: 'TrendingUp',
          type: 'area',
          description: 'Monthly performance trends',
          dataKey: 'performance'
        }
      ]
    },
    {
      id: 'financial-comparison',
      name: 'Financial Comparison Study',
      category: 'analytical',
      description: 'Multi-deal financial metrics comparison analysis',
      icon: 'GitCompare',
      lastUsed: '2025-07-27',
      usage: 19,
      charts: [
        {
          id: 'deal-comparison',
          name: 'Deal Comparison',
          icon: 'GitCompare',
          type: 'line',
          description: 'Multi-deal metrics comparison',
          dataKey: 'deals'
        },
        {
          id: 'service-mix',
          name: 'Service Mix',
          icon: 'PieChart',
          type: 'pie',
          description: 'Revenue breakdown by service type',
          dataKey: 'services'
        },
        {
          id: 'composed-analysis',
          name: 'Composed Analysis',
          icon: 'Activity',
          type: 'composed',
          description: 'Combined bar and line analysis',
          dataKey: 'performance'
        }
      ]
    },
    {
      id: 'market-analysis',
      name: 'Market Analysis Report',
      category: 'strategic',
      description: 'Market trends and competitive positioning analysis',
      icon: 'Globe',
      lastUsed: '2025-07-26',
      usage: 15,
      charts: [
        {
          id: 'portfolio-performance',
          name: 'Portfolio Performance',
          icon: 'BarChart',
          type: 'bar',
          description: 'Quarterly performance comparison',
          dataKey: 'portfolio'
        },
        {
          id: 'performance-trends',
          name: 'Performance Trends',
          icon: 'TrendingUp',
          type: 'area',
          description: 'Monthly performance trends',
          dataKey: 'performance'
        }
      ]
    }
  ];

  const categories = [
    { id: 'all', label: 'All Templates', count: reportTemplates?.length },
    { id: 'executive', label: 'Executive', count: reportTemplates?.filter(t => t?.category === 'executive')?.length },
    { id: 'operational', label: 'Operational', count: reportTemplates?.filter(t => t?.category === 'operational')?.length },
    { id: 'analytical', label: 'Analytical', count: reportTemplates?.filter(t => t?.category === 'analytical')?.length },
    { id: 'strategic', label: 'Strategic', count: reportTemplates?.filter(t => t?.category === 'strategic')?.length }
  ];

  const filteredTemplates = reportTemplates?.filter(template => {
    const matchesSearch = template?.name?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
                         template?.description?.toLowerCase()?.includes(searchQuery?.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || template?.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="h-full flex flex-col bg-card border-r border-border">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <h3 className="text-lg font-semibold text-foreground mb-3">Report Templates</h3>
        
        {/* Search */}
        <div className="relative mb-3">
          <Icon name="Search" size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e?.target?.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-border rounded-md bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>

        {/* Categories */}
        <div className="space-y-1">
          {categories?.map(category => (
            <button
              key={category?.id}
              onClick={() => setSelectedCategory(category?.id)}
              className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-md transition-smooth ${
                selectedCategory === category?.id
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              <span>{category?.label}</span>
              <span className="text-xs opacity-75">{category?.count}</span>
            </button>
          ))}
        </div>
      </div>
      {/* Templates List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredTemplates?.map(template => (
          <div
            key={template?.id}
            onClick={() => onSelectTemplate(template)}
            className={`p-3 rounded-lg border cursor-pointer transition-smooth ${
              selectedTemplate?.id === template?.id
                ? 'border-primary bg-primary/5' :'border-border hover:border-primary/50 hover:bg-muted/50'
            }`}
          >
            <div className="flex items-start space-x-3">
              <div className={`w-8 h-8 rounded-md flex items-center justify-center ${
                selectedTemplate?.id === template?.id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              }`}>
                <Icon name={template?.icon} size={16} />
              </div>
              
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-foreground truncate">{template?.name}</h4>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{template?.description}</p>
                
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center space-x-3 text-xs text-muted-foreground">
                    <span className="flex items-center space-x-1">
                      <Icon name="Clock" size={12} />
                      <span>{template?.lastUsed}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Icon name="Users" size={12} />
                      <span>{template?.usage}</span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1 mt-2">
                  {template?.charts?.slice(0, 2)?.map(chart => (
                    <span key={chart.id} className="px-2 py-1 text-xs bg-muted text-muted-foreground rounded">
                      {chart.name}
                    </span>
                  ))}
                  {template?.charts?.length > 2 && (
                    <span className="px-2 py-1 text-xs bg-muted text-muted-foreground rounded">
                      +{template?.charts?.length - 2}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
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
          Create Template
        </Button>
      </div>
    </div>
  );
};

export default ReportTemplateLibrary;