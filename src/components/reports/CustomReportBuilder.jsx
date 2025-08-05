import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import Button from '../ui/Button';
import { Badge } from '../ui/Badge';
import Icon from '../AppIcon';
import { supabase } from '../../utils/supabase';
import { useAuth } from '../../contexts/AuthContext';
import {
  BarChart3,
  PieChart,
  TrendingUp,
  Filter,
  Download,
  Save,
  Play,
  Settings,
  Plus,
  X,
  Eye,
  Calendar,
  DollarSign,
  Users,
  Building,
  FileText
} from 'lucide-react';

const CustomReportBuilder = ({ onSave, onCancel, existingReport = null }) => {
  const { user } = useAuth();
  const [reportConfig, setReportConfig] = useState({
    name: '',
    description: '',
    report_type: 'deal_analysis',
    data_sources: [],
    filters: [],
    groupBy: [],
    metrics: [],
    visualization_config: {
      chart_type: 'table',
      layout: 'vertical',
      show_totals: true,
      show_percentages: false
    },
    is_public: false,
    tags: []
  });

  const [availableDataSources, setAvailableDataSources] = useState([]);
  const [availableFields, setAvailableFields] = useState({});
  const [previewData, setPreviewData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  // Load existing report if editing
  useEffect(() => {
    if (existingReport) {
      setReportConfig({
        ...existingReport,
        configuration: existingReport.configuration || reportConfig
      });
    }
  }, [existingReport]);

  // Initialize available data sources
  useEffect(() => {
    loadAvailableDataSources();
  }, []);

  const loadAvailableDataSources = async () => {
    const dataSources = [
      {
        id: 'deals',
        name: 'Deals',
        description: 'Deal information and status',
        icon: Building,
        fields: [
          { name: 'name', label: 'Deal Name', type: 'text' },
          { name: 'target_company', label: 'Target Company', type: 'text' },
          { name: 'status', label: 'Status', type: 'category' },
          { name: 'deal_size_usd', label: 'Deal Size (USD)', type: 'currency' },
          { name: 'expected_close_date', label: 'Expected Close', type: 'date' },
          { name: 'location', label: 'Location', type: 'text' },
          { name: 'created_at', label: 'Created Date', type: 'date' }
        ]
      },
      {
        id: 'financial_data',
        name: 'Financial Data',
        description: 'Revenue, EBITDA, and financial metrics',
        icon: DollarSign,
        fields: [
          { name: 'revenue_ttm', label: 'Revenue (TTM)', type: 'currency' },
          { name: 'ebitda_ttm', label: 'EBITDA (TTM)', type: 'currency' },
          { name: 'revenue_growth', label: 'Revenue Growth %', type: 'percentage' },
          { name: 'year', label: 'Year', type: 'number' },
          { name: 'quarter', label: 'Quarter', type: 'number' }
        ]
      },
      {
        id: 'valuations',
        name: 'Valuations',
        description: 'Deal valuations and multiples',
        icon: TrendingUp,
        fields: [
          { name: 'enterprise_value', label: 'Enterprise Value', type: 'currency' },
          { name: 'revenue_multiple', label: 'Revenue Multiple', type: 'number' },
          { name: 'ebitda_multiple', label: 'EBITDA Multiple', type: 'number' },
          { name: 'valuation_method', label: 'Valuation Method', type: 'category' },
          { name: 'valuation_date', label: 'Valuation Date', type: 'date' }
        ]
      },
      {
        id: 'user_profiles',
        name: 'Team Members',
        description: 'User and team information',
        icon: Users,
        fields: [
          { name: 'full_name', label: 'Full Name', type: 'text' },
          { name: 'role', label: 'Role', type: 'category' },
          { name: 'department', label: 'Department', type: 'text' },
          { name: 'created_at', label: 'Join Date', type: 'date' }
        ]
      }
    ];

    setAvailableDataSources(dataSources);
    
    // Create field mappings
    const fieldMap = {};
    dataSources.forEach(source => {
      fieldMap[source.id] = source.fields;
    });
    setAvailableFields(fieldMap);
  };

  const handleDataSourceToggle = (sourceId) => {
    setReportConfig(prev => ({
      ...prev,
      data_sources: prev.data_sources.includes(sourceId)
        ? prev.data_sources.filter(id => id !== sourceId)
        : [...prev.data_sources, sourceId]
    }));
  };

  const addFilter = () => {
    setReportConfig(prev => ({
      ...prev,
      filters: [...prev.filters, {
        field: '',
        operator: 'equals',
        value: '',
        data_source: prev.data_sources[0] || ''
      }]
    }));
  };

  const updateFilter = (index, field, value) => {
    setReportConfig(prev => ({
      ...prev,
      filters: prev.filters.map((filter, i) => 
        i === index ? { ...filter, [field]: value } : filter
      )
    }));
  };

  const removeFilter = (index) => {
    setReportConfig(prev => ({
      ...prev,
      filters: prev.filters.filter((_, i) => i !== index)
    }));
  };

  const addMetric = (field, dataSource) => {
    const metric = {
      field,
      data_source: dataSource,
      aggregation: 'sum',
      label: field.replace('_', ' ').toUpperCase()
    };
    
    setReportConfig(prev => ({
      ...prev,
      metrics: [...prev.metrics, metric]
    }));
  };

  const removeMetric = (index) => {
    setReportConfig(prev => ({
      ...prev,
      metrics: prev.metrics.filter((_, i) => i !== index)
    }));
  };

  const generatePreview = async () => {
    setIsLoading(true);
    try {
      // Simulate data generation - in production, this would query the actual data
      const mockData = [
        { deal: 'Acquisition A', status: 'Due Diligence', value: 50000000, expected_close: '2025-03-15' },
        { deal: 'Acquisition B', status: 'LOI Signed', value: 75000000, expected_close: '2025-04-20' },
        { deal: 'Acquisition C', status: 'Closed', value: 30000000, expected_close: '2025-02-10' }
      ];
      
      setPreviewData(mockData);
    } catch (error) {
      console.error('Error generating preview:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveReport = async () => {
    if (!reportConfig.name) {
      alert('Please enter a report name');
      return;
    }

    setIsLoading(true);
    try {
      const reportData = {
        ...reportConfig,
        configuration: reportConfig,
        created_by: user.id,
        updated_at: new Date().toISOString()
      };

      let result;
      if (existingReport) {
        result = await supabase
          .from('custom_reports')
          .update(reportData)
          .eq('id', existingReport.id)
          .select();
      } else {
        result = await supabase
          .from('custom_reports')
          .insert(reportData)
          .select();
      }

      if (result.error) throw result.error;

      onSave?.(result.data[0]);
    } catch (error) {
      console.error('Error saving report:', error);
      alert('Error saving report: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Report Name</label>
              <input
                type="text"
                value={reportConfig.name}
                onChange={(e) => setReportConfig(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter report name..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <textarea
                value={reportConfig.description}
                onChange={(e) => setReportConfig(prev => ({ ...prev, description: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                rows={3}
                placeholder="Describe what this report shows..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Report Type</label>
              <select
                value={reportConfig.report_type}
                onChange={(e) => setReportConfig(prev => ({ ...prev, report_type: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="deal_analysis">Deal Analysis</option>
                <option value="portfolio_summary">Portfolio Summary</option>
                <option value="financial_model">Financial Model</option>
                <option value="team_performance">Team Performance</option>
                <option value="custom">Custom Report</option>
              </select>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-medium">Select Data Sources</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {availableDataSources.map((source) => {
                const IconComponent = source.icon;
                return (
                  <Card
                    key={source.id}
                    className={`cursor-pointer transition-all ${
                      reportConfig.data_sources.includes(source.id)
                        ? 'ring-2 ring-blue-500 bg-blue-50'
                        : 'hover:shadow-md'
                    }`}
                    onClick={() => handleDataSourceToggle(source.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-3">
                        <IconComponent className="w-6 h-6 text-blue-500" />
                        <div>
                          <h4 className="font-medium">{source.name}</h4>
                          <p className="text-sm text-gray-600">{source.description}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Configure Filters</h3>
              <Button onClick={addFilter} size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Add Filter
              </Button>
            </div>

            {reportConfig.filters.map((filter, index) => (
              <Card key={index} className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                  <div>
                    <label className="block text-sm font-medium mb-1">Data Source</label>
                    <select
                      value={filter.data_source}
                      onChange={(e) => updateFilter(index, 'data_source', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    >
                      <option value="">Select source...</option>
                      {reportConfig.data_sources.map(sourceId => {
                        const source = availableDataSources.find(s => s.id === sourceId);
                        return (
                          <option key={sourceId} value={sourceId}>
                            {source?.name}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Field</label>
                    <select
                      value={filter.field}
                      onChange={(e) => updateFilter(index, 'field', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    >
                      <option value="">Select field...</option>
                      {availableFields[filter.data_source]?.map(field => (
                        <option key={field.name} value={field.name}>
                          {field.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Operator</label>
                    <select
                      value={filter.operator}
                      onChange={(e) => updateFilter(index, 'operator', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    >
                      <option value="equals">Equals</option>
                      <option value="not_equals">Not Equals</option>
                      <option value="contains">Contains</option>
                      <option value="greater_than">Greater Than</option>
                      <option value="less_than">Less Than</option>
                      <option value="between">Between</option>
                    </select>
                  </div>

                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={filter.value}
                      onChange={(e) => updateFilter(index, 'value', e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                      placeholder="Value..."
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeFilter(index)}
                      className="p-2"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-medium">Select Metrics</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {reportConfig.data_sources.map(sourceId => {
                const source = availableDataSources.find(s => s.id === sourceId);
                if (!source) return null;

                return (
                  <Card key={sourceId}>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">{source.name}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {source.fields
                          .filter(field => ['currency', 'number', 'percentage'].includes(field.type))
                          .map(field => (
                            <div key={field.name} className="flex items-center justify-between">
                              <span className="text-sm">{field.label}</span>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => addMetric(field.name, sourceId)}
                                disabled={reportConfig.metrics.some(m => m.field === field.name && m.data_source === sourceId)}
                              >
                                <Plus className="w-4 h-4" />
                              </Button>
                            </div>
                          ))}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {reportConfig.metrics.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Selected Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {reportConfig.metrics.map((metric, index) => (
                      <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                        <span className="text-sm">{metric.label}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeMetric(index)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-medium">Visualization Settings</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">Chart Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: 'table', label: 'Table', icon: FileText },
                    { value: 'bar', label: 'Bar Chart', icon: BarChart3 },
                    { value: 'pie', label: 'Pie Chart', icon: PieChart },
                    { value: 'line', label: 'Line Chart', icon: TrendingUp }
                  ].map(({ value, label, icon: IconComponent }) => (
                    <button
                      key={value}
                      onClick={() => setReportConfig(prev => ({
                        ...prev,
                        visualization_config: { ...prev.visualization_config, chart_type: value }
                      }))}
                      className={`p-3 border rounded-md flex flex-col items-center space-y-2 ${
                        reportConfig.visualization_config.chart_type === value
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <IconComponent className="w-5 h-5" />
                      <span className="text-sm">{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={reportConfig.visualization_config.show_totals}
                      onChange={(e) => setReportConfig(prev => ({
                        ...prev,
                        visualization_config: { ...prev.visualization_config, show_totals: e.target.checked }
                      }))}
                    />
                    <span className="text-sm">Show Totals</span>
                  </label>
                </div>

                <div>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={reportConfig.visualization_config.show_percentages}
                      onChange={(e) => setReportConfig(prev => ({
                        ...prev,
                        visualization_config: { ...prev.visualization_config, show_percentages: e.target.checked }
                      }))}
                    />
                    <span className="text-sm">Show Percentages</span>
                  </label>
                </div>

                <div>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={reportConfig.is_public}
                      onChange={(e) => setReportConfig(prev => ({ ...prev, is_public: e.target.checked }))}
                    />
                    <span className="text-sm">Make Public</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="border-t pt-6">
              <Button onClick={generatePreview} disabled={isLoading} className="mr-4">
                <Eye className="w-4 h-4 mr-2" />
                {isLoading ? 'Generating...' : 'Preview Report'}
              </Button>
            </div>

            {previewData && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Preview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-2">Deal</th>
                          <th className="text-left p-2">Status</th>
                          <th className="text-left p-2">Value</th>
                          <th className="text-left p-2">Expected Close</th>
                        </tr>
                      </thead>
                      <tbody>
                        {previewData.map((row, index) => (
                          <tr key={index} className="border-b">
                            <td className="p-2">{row.deal}</td>
                            <td className="p-2">
                              <Badge variant="outline">{row.status}</Badge>
                            </td>
                            <td className="p-2">${row.value.toLocaleString()}</td>
                            <td className="p-2">{row.expected_close}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>
              {existingReport ? 'Edit Report' : 'Create Custom Report'}
            </CardTitle>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">
                Step {currentStep} of 5
              </span>
            </div>
          </div>
          
          {/* Step Navigation */}
          <div className="flex items-center space-x-4 mt-4">
            {[
              { step: 1, label: 'Basic Info' },
              { step: 2, label: 'Data Sources' },
              { step: 3, label: 'Filters' },
              { step: 4, label: 'Metrics' },
              { step: 5, label: 'Visualization' }
            ].map(({ step, label }) => (
              <button
                key={step}
                onClick={() => setCurrentStep(step)}
                className={`px-3 py-1 rounded text-sm ${
                  currentStep === step
                    ? 'bg-blue-500 text-white'
                    : currentStep > step
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                {step}. {label}
              </button>
            ))}
          </div>
        </CardHeader>

        <CardContent>
          {renderStepContent()}

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between pt-6 border-t">
            <div>
              {currentStep > 1 && (
                <Button
                  variant="outline"
                  onClick={() => setCurrentStep(currentStep - 1)}
                >
                  Previous
                </Button>
              )}
            </div>

            <div className="flex space-x-2">
              <Button variant="outline" onClick={onCancel}>
                Cancel
              </Button>
              
              {currentStep < 5 ? (
                <Button onClick={() => setCurrentStep(currentStep + 1)}>
                  Next
                </Button>
              ) : (
                <Button onClick={saveReport} disabled={isLoading}>
                  <Save className="w-4 h-4 mr-2" />
                  {isLoading ? 'Saving...' : 'Save Report'}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CustomReportBuilder;