import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const ReportExportDialog = ({ 
  report, 
  onExport, 
  onClose, 
  isOpen = false 
}) => {
  const [exportConfig, setExportConfig] = useState({
    format: 'pdf',
    quality: 'high',
    includeData: true,
    includeCharts: true,
    includeFilters: true,
    filename: report?.name || 'report',
    orientation: 'portrait',
    pageSize: 'a4'
  });

  const exportFormats = [
    { value: 'pdf', label: 'PDF Document', icon: 'FileText' },
    { value: 'excel', label: 'Excel Spreadsheet', icon: 'Table' },
    { value: 'powerpoint', label: 'PowerPoint Presentation', icon: 'Presentation' },
    { value: 'image', label: 'Image Files (PNG/JPG)', icon: 'Image' },
    { value: 'csv', label: 'CSV Data Export', icon: 'FileSpreadsheet' }
  ];

  const qualityOptions = [
    { value: 'low', label: 'Low (Fast)' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High (Slow)' }
  ];

  const orientationOptions = [
    { value: 'portrait', label: 'Portrait' },
    { value: 'landscape', label: 'Landscape' }
  ];

  const pageSizeOptions = [
    { value: 'a4', label: 'A4' },
    { value: 'letter', label: 'Letter' },
    { value: 'a3', label: 'A3' },
    { value: 'legal', label: 'Legal' }
  ];

  const handleConfigChange = (key, value) => {
    setExportConfig(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleExport = () => {
    onExport({
      ...exportConfig,
      reportId: report?.id,
      timestamp: new Date().toISOString()
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-card border border-border rounded-xl shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Export Report</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Export "{report?.name}" in your preferred format
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            iconName="X"
            iconSize={16}
            onClick={onClose}
          />
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          <div className="space-y-6">
            {/* Export Format */}
            <div>
              <h4 className="text-sm font-medium text-foreground mb-3">Export Format</h4>
              <div className="grid grid-cols-2 gap-3">
                {exportFormats.map((format) => (
                  <button
                    key={format.value}
                    onClick={() => handleConfigChange('format', format.value)}
                    className={`p-4 rounded-lg border text-left transition-all ${
                      exportConfig.format === format.value
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50 hover:bg-muted/50'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Icon name={format.icon} size={20} className="text-primary" />
                      <div>
                        <div className="text-sm font-medium text-foreground">{format.label}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* File Settings */}
            <div>
              <h4 className="text-sm font-medium text-foreground mb-3">File Settings</h4>
              <div className="space-y-3">
                <Input
                  label="Filename"
                  value={exportConfig.filename}
                  onChange={(e) => handleConfigChange('filename', e.target.value)}
                  placeholder="Enter filename"
                />
                
                {exportConfig.format === 'pdf' && (
                  <>
                    <Select
                      label="Page Orientation"
                      options={orientationOptions}
                      value={exportConfig.orientation}
                      onChange={(value) => handleConfigChange('orientation', value)}
                    />
                    <Select
                      label="Page Size"
                      options={pageSizeOptions}
                      value={exportConfig.pageSize}
                      onChange={(value) => handleConfigChange('pageSize', value)}
                    />
                  </>
                )}

                {exportConfig.format === 'image' && (
                  <Select
                    label="Quality"
                    options={qualityOptions}
                    value={exportConfig.quality}
                    onChange={(value) => handleConfigChange('quality', value)}
                  />
                )}
              </div>
            </div>

            {/* Content Options */}
            <div>
              <h4 className="text-sm font-medium text-foreground mb-3">Content Options</h4>
              <div className="space-y-3">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={exportConfig.includeCharts}
                    onChange={(e) => handleConfigChange('includeCharts', e.target.checked)}
                    className="rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="text-sm text-foreground">Include Charts & Visualizations</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={exportConfig.includeData}
                    onChange={(e) => handleConfigChange('includeData', e.target.checked)}
                    className="rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="text-sm text-foreground">Include Raw Data Tables</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={exportConfig.includeFilters}
                    onChange={(e) => handleConfigChange('includeFilters', e.target.checked)}
                    className="rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="text-sm text-foreground">Include Applied Filters</span>
                </label>
              </div>
            </div>

            {/* Export Preview */}
            <div>
              <h4 className="text-sm font-medium text-foreground mb-3">Export Preview</h4>
              <div className="p-4 bg-muted/20 rounded-lg border border-border">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-foreground">Report Summary</span>
                  <span className="text-xs text-muted-foreground">
                    {report?.charts?.length || 0} charts • {exportConfig.format.toUpperCase()}
                  </span>
                </div>
                <div className="text-xs text-muted-foreground space-y-1">
                  <div>• {report?.name}</div>
                  <div>• {report?.charts?.length || 0} visualizations included</div>
                  <div>• Data source: Portfolio Database</div>
                  <div>• Export format: {exportFormats.find(f => f.value === exportConfig.format)?.label}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-border">
          <div className="text-sm text-muted-foreground">
            Export will be processed in the background
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              variant="default"
              size="sm"
              iconName="Download"
              iconPosition="left"
              iconSize={16}
              onClick={handleExport}
            >
              Export Report
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportExportDialog; 