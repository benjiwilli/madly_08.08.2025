import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ModelTemplateModal = ({ isOpen, onClose, onSelectTemplate }) => {
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [activeCategory, setActiveCategory] = useState('valuation');

  const templateCategories = [
    { id: 'valuation', name: 'Valuation Models', icon: 'Calculator' },
    { id: 'financial', name: 'Financial Planning', icon: 'TrendingUp' },
    { id: 'analysis', name: 'Analysis Tools', icon: 'BarChart3' },
    { id: 'custom', name: 'Custom Templates', icon: 'Settings' }
  ];

  const templates = {
    valuation: [
      {
        id: 'dcf-basic',
        name: 'DCF Model - Basic',
        description: 'Standard discounted cash flow model with 5-year projections and terminal value calculation.',
        complexity: 'Beginner',
        estimatedTime: '30 minutes',
        features: ['Revenue projections', 'EBITDA margins', 'Working capital', 'Terminal value'],
        preview: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=300&h=200&fit=crop'
      },
      {
        id: 'dcf-advanced',
        name: 'DCF Model - Advanced',
        description: 'Comprehensive DCF with multiple scenarios, sensitivity analysis, and Monte Carlo simulation.',
        complexity: 'Advanced',
        estimatedTime: '2 hours',
        features: ['Multiple scenarios', 'Sensitivity analysis', 'Monte Carlo', 'Risk adjustments'],
        preview: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=300&h=200&fit=crop'
      },
      {
        id: 'lbo-model',
        name: 'LBO Model',
        description: 'Leveraged buyout model with debt sizing, returns analysis, and exit scenarios.',
        complexity: 'Advanced',
        estimatedTime: '3 hours',
        features: ['Debt capacity', 'IRR calculations', 'Exit scenarios', 'Covenant testing'],
        preview: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=300&h=200&fit=crop'
      },
      {
        id: 'comps-analysis',
        name: 'Comparable Company Analysis',
        description: 'Trading and transaction multiples analysis with peer group benchmarking.',
        complexity: 'Intermediate',
        estimatedTime: '1 hour',
        features: ['Trading multiples', 'Transaction multiples', 'Peer analysis', 'Valuation ranges'],
        preview: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=300&h=200&fit=crop'
      }
    ],
    financial: [
      {
        id: 'budget-planning',
        name: 'Annual Budget Model',
        description: 'Comprehensive budget planning with departmental breakdowns and variance analysis.',
        complexity: 'Intermediate',
        estimatedTime: '1.5 hours',
        features: ['Department budgets', 'Variance analysis', 'Rolling forecasts', 'KPI tracking'],
        preview: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=300&h=200&fit=crop'
      },
      {
        id: 'cash-flow',
        name: 'Cash Flow Forecasting',
        description: '13-week rolling cash flow forecast with scenario planning and liquidity analysis.',
        complexity: 'Intermediate',
        estimatedTime: '1 hour',
        features: ['Weekly cash flow', 'Scenario planning', 'Liquidity ratios', 'Covenant tracking'],
        preview: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=300&h=200&fit=crop'
      },
      {
        id: 'dcf-advanced',
        name: 'DCF Model - Advanced',
        description: 'Comprehensive DCF with multiple scenarios, sensitivity analysis, and Monte Carlo simulation.',
        complexity: 'Advanced',
        estimatedTime: '2 hours',
        features: ['Multiple scenarios', 'Sensitivity analysis', 'Monte Carlo', 'Risk adjustments'],
        preview: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=300&h=200&fit=crop'
      }
    ],
    analysis: [
      {
        id: 'sensitivity-analysis',
        name: 'Sensitivity Analysis Tool',
        description: 'Dynamic sensitivity tables with tornado charts and scenario comparison.',
        complexity: 'Intermediate',
        estimatedTime: '45 minutes',
        features: ['Data tables', 'Tornado charts', 'Scenario comparison', 'Risk metrics'],
        preview: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=300&h=200&fit=crop'
      },
      {
        id: 'ratio-analysis',
        name: 'Financial Ratio Analysis',
        description: 'Comprehensive ratio analysis with industry benchmarking and trend analysis.',
        complexity: 'Beginner',
        estimatedTime: '30 minutes',
        features: ['Liquidity ratios', 'Profitability ratios', 'Leverage ratios', 'Efficiency ratios'],
        preview: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=300&h=200&fit=crop'
      }
    ],
    custom: [
      {
        id: 'blank-template',
        name: 'Blank Spreadsheet',
        description: 'Start from scratch with a clean spreadsheet and build your own model.',
        complexity: 'Any',
        estimatedTime: 'Variable',
        features: ['Clean slate', 'Full customization', 'No constraints', 'Maximum flexibility'],
        preview: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=300&h=200&fit=crop'
      }
    ]
  };

  const handleTemplateSelect = (template) => {
    setSelectedTemplate(template);
  };

const handleConfirmSelection = () => {
  if (selectedTemplate) {
    // Normalize to simple id/name expected upstream; seed assumptions/ranges come from templateData util
    const payload = {
      id: selectedTemplate.id,
      name: selectedTemplate.name,
    };
    onSelectTemplate(payload);
    onClose();
  }
};

  const getComplexityColor = (complexity) => {
    switch (complexity) {
      case 'Beginner':
        return 'text-success bg-success/10';
      case 'Intermediate':
        return 'text-warning bg-warning/10';
      case 'Advanced':
        return 'text-destructive bg-destructive/10';
      default:
        return 'text-muted-foreground bg-muted';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-lg shadow-elevated max-w-6xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Choose a Template</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Start with a pre-built model or create your own from scratch
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            iconName="X"
            iconSize={16}
            className="text-muted-foreground hover:text-foreground"
          />
        </div>

        <div className="flex h-[70vh]">
          {/* Category Sidebar */}
          <div className="w-64 border-r border-border p-4">
            <div className="space-y-2">
              {templateCategories?.map((category) => (
                <button
                  key={category?.id}
                  onClick={() => setActiveCategory(category?.id)}
                  className={`w-full flex items-center space-x-3 p-3 rounded-lg text-left transition-smooth ${
                    activeCategory === category?.id
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                >
                  <Icon name={category?.icon} size={16} />
                  <span className="text-sm font-medium">{category?.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Templates Grid */}
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {templates?.[activeCategory]?.map((template) => (
                <div
                  key={template?.id}
                  onClick={() => handleTemplateSelect(template)}
                  className={`p-4 rounded-lg border cursor-pointer transition-smooth ${
                    selectedTemplate?.id === template?.id
                      ? 'border-primary bg-primary/5' :'border-border hover:border-muted-foreground hover:bg-muted/50'
                  }`}
                >
                  {/* Template Preview */}
                  <div className="aspect-video rounded-lg overflow-hidden mb-4 bg-muted">
                    <img
                      src={template?.preview}
                      alt={template?.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Template Info */}
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <h3 className="text-lg font-semibold text-foreground">{template?.name}</h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${getComplexityColor(template?.complexity)}`}>
                        {template?.complexity}
                      </span>
                    </div>

                    <p className="text-sm text-muted-foreground">{template?.description}</p>

                    <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                      <div className="flex items-center space-x-1">
                        <Icon name="Clock" size={12} />
                        <span>{template?.estimatedTime}</span>
                      </div>
                    </div>

                    {/* Features */}
                    <div className="space-y-2">
                      <div className="text-xs font-medium text-foreground">Key Features:</div>
                      <div className="flex flex-wrap gap-1">
                        {template?.features?.map((feature, index) => (
                          <span
                            key={index}
                            className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded"
                          >
                            {feature}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-border">
          <div className="text-sm text-muted-foreground">
            {selectedTemplate ? `Selected: ${selectedTemplate?.name}` : 'Select a template to continue'}
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="default"
              onClick={handleConfirmSelection}
              disabled={!selectedTemplate}
              iconName="ArrowRight"
              iconPosition="right"
              iconSize={16}
            >
              Use Template
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModelTemplateModal;
