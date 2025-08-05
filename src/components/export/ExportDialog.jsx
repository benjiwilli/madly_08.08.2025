import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import Button from '../ui/Button';
import { Badge } from '../ui/Badge';
import { exportData, exportReport, EXPORT_FORMATS, EXPORT_PRESETS } from '../../utils/exportUtils';
import {
  Download,
  FileText,
  BarChart3,
  Table,
  Image,
  Settings,
  X,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react';

const ExportDialog = ({ 
  isOpen, 
  onClose, 
  data = [], 
  title = 'Export Data',
  chartElements = [],
  reportConfig = null 
}) => {
  const [selectedFormat, setSelectedFormat] = useState(EXPORT_FORMATS.PDF);
  const [selectedPreset, setSelectedPreset] = useState('EXECUTIVE_SUMMARY');
  const [customOptions, setCustomOptions] = useState({
    includeCharts: true,
    includeData: true,
    includeMetadata: true,
    filename: '',
    orientation: 'portrait',
    formatNumbers: true,
    includeHeaders: true
  });
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState(null);

  if (!isOpen) return null;

  const formatOptions = [
    {
      key: EXPORT_FORMATS.PDF,
      name: 'PDF Document',
      description: 'Professional report with charts and formatting',
      icon: FileText,
      recommended: true
    },
    {
      key: EXPORT_FORMATS.EXCEL,
      name: 'Excel Spreadsheet',
      description: 'Structured data for analysis and manipulation',
      icon: Table,
      recommended: false
    },
    {
      key: EXPORT_FORMATS.CSV,
      name: 'CSV File',
      description: 'Simple data format for import into other tools',
      icon: FileText,
      recommended: false
    },
    {
      key: EXPORT_FORMATS.PNG,
      name: 'PNG Image',
      description: 'High-quality image of charts only',
      icon: Image,
      recommended: false,
      chartsOnly: true
    }
  ];

  const presetOptions = [
    {
      key: 'EXECUTIVE_SUMMARY',
      name: 'Executive Summary',
      description: 'PDF with charts and key metrics',
      config: EXPORT_PRESETS.EXECUTIVE_SUMMARY
    },
    {
      key: 'DATA_ANALYSIS',
      name: 'Data Analysis',
      description: 'Excel with formatted data for analysis',
      config: EXPORT_PRESETS.DATA_ANALYSIS
    },
    {
      key: 'QUICK_DATA',
      name: 'Quick Data Export',
      description: 'CSV with raw data only',
      config: EXPORT_PRESETS.QUICK_DATA
    },
    {
      key: 'PRESENTATION',
      name: 'Presentation',
      description: 'PDF with charts for presentations',
      config: EXPORT_PRESETS.PRESENTATION
    },
    {
      key: 'CUSTOM',
      name: 'Custom Configuration',
      description: 'Configure export options manually',
      config: {}
    }
  ];

  const handlePresetChange = (presetKey) => {
    setSelectedPreset(presetKey);
    
    if (presetKey !== 'CUSTOM') {
      const preset = presetOptions.find(p => p.key === presetKey);
      if (preset) {
        setSelectedFormat(preset.config.format || EXPORT_FORMATS.PDF);
        setCustomOptions(prev => ({
          ...prev,
          ...preset.config
        }));
      }
    }
  };

  const handleExport = async () => {
    if (!data && !chartElements.length) {
      setExportStatus({ type: 'error', message: 'No data or charts to export' });
      return;
    }

    setIsExporting(true);
    setExportStatus(null);

    try {
      const exportOptions = {
        ...customOptions,
        title: title,
        chartElements: customOptions.includeCharts ? chartElements : [],
        filename: customOptions.filename || `${title.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}`
      };

      let success = false;

      if (reportConfig) {
        // Export custom report
        success = await exportReport(data, {
          ...exportOptions,
          format: selectedFormat,
          title: reportConfig.name || title,
          metadata: reportConfig
        });
      } else if (selectedFormat === EXPORT_FORMATS.PNG && chartElements.length > 0) {
        // Export chart as image
        const { exportChart } = await import('../../utils/exportUtils');
        success = await exportChart(chartElements[0], 'png', exportOptions.filename);
      } else {
        // Export data
        success = await exportData(data, selectedFormat, exportOptions);
      }

      if (success) {
        setExportStatus({ 
          type: 'success', 
          message: `Export completed successfully! File downloaded as ${selectedFormat.toUpperCase()}.` 
        });
        setTimeout(() => {
          onClose();
        }, 2000);
      }
    } catch (error) {
      console.error('Export error:', error);
      setExportStatus({ 
        type: 'error', 
        message: error.message || 'Export failed. Please try again.' 
      });
    } finally {
      setIsExporting(false);
    }
  };

  const getDataSummary = () => {
    const summary = [];
    
    if (data && data.length > 0) {
      summary.push(`${data.length} data records`);
    }
    
    if (chartElements && chartElements.length > 0) {
      summary.push(`${chartElements.length} chart${chartElements.length > 1 ? 's' : ''}`);
    }
    
    return summary.join(', ') || 'No data available';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Download className="w-5 h-5" />
              <span>Export {title}</span>
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="text-sm text-gray-600">
            Ready to export: {getDataSummary()}
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Export Status */}
          {exportStatus && (
            <div className={`p-3 rounded-lg flex items-center space-x-2 ${
              exportStatus.type === 'success' 
                ? 'bg-green-50 border border-green-200 text-green-800'
                : 'bg-red-50 border border-red-200 text-red-800'
            }`}>
              {exportStatus.type === 'success' ? (
                <CheckCircle className="w-5 h-5" />
              ) : (
                <AlertCircle className="w-5 h-5" />
              )}
              <span>{exportStatus.message}</span>
            </div>
          )}

          {/* Quick Presets */}
          <div>
            <h3 className="font-medium mb-3">Quick Export Presets</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {presetOptions.map((preset) => (
                <button
                  key={preset.key}
                  onClick={() => handlePresetChange(preset.key)}
                  className={`p-3 border rounded-lg text-left transition-all ${
                    selectedPreset === preset.key
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="font-medium text-sm">{preset.name}</div>
                  <div className="text-xs text-gray-600 mt-1">{preset.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Format Selection */}
          <div>
            <h3 className="font-medium mb-3">Export Format</h3>
            <div className="space-y-2">
              {formatOptions
                .filter(format => !format.chartsOnly || chartElements.length > 0)
                .map((format) => {
                  const IconComponent = format.icon;
                  return (
                    <label
                      key={format.key}
                      className={`flex items-center space-x-3 p-3 border rounded-lg cursor-pointer transition-all ${
                        selectedFormat === format.key
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="format"
                        value={format.key}
                        checked={selectedFormat === format.key}
                        onChange={(e) => setSelectedFormat(e.target.value)}
                        className="text-blue-500"
                      />
                      <IconComponent className="w-5 h-5 text-gray-400" />
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{format.name}</span>
                          {format.recommended && (
                            <Badge variant="secondary" className="text-xs">
                              Recommended
                            </Badge>
                          )}
                        </div>
                        <div className="text-sm text-gray-600">{format.description}</div>
                      </div>
                    </label>
                  );
                })}
            </div>
          </div>

          {/* Custom Options */}
          {selectedPreset === 'CUSTOM' && (
            <div>
              <h3 className="font-medium mb-3 flex items-center space-x-2">
                <Settings className="w-4 h-4" />
                <span>Custom Options</span>
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Filename (optional)</label>
                  <input
                    type="text"
                    value={customOptions.filename}
                    onChange={(e) => setCustomOptions(prev => ({ ...prev, filename: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    placeholder="Leave empty for auto-generated name"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {data && data.length > 0 && (
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={customOptions.includeData}
                        onChange={(e) => setCustomOptions(prev => ({ ...prev, includeData: e.target.checked }))}
                      />
                      <span className="text-sm">Include Data</span>
                    </label>
                  )}

                  {chartElements && chartElements.length > 0 && (
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={customOptions.includeCharts}
                        onChange={(e) => setCustomOptions(prev => ({ ...prev, includeCharts: e.target.checked }))}
                      />
                      <span className="text-sm">Include Charts</span>
                    </label>
                  )}

                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={customOptions.includeMetadata}
                      onChange={(e) => setCustomOptions(prev => ({ ...prev, includeMetadata: e.target.checked }))}
                    />
                    <span className="text-sm">Include Metadata</span>
                  </label>

                  {selectedFormat === EXPORT_FORMATS.EXCEL && (
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={customOptions.formatNumbers}
                        onChange={(e) => setCustomOptions(prev => ({ ...prev, formatNumbers: e.target.checked }))}
                      />
                      <span className="text-sm">Format Numbers</span>
                    </label>
                  )}
                </div>

                {selectedFormat === EXPORT_FORMATS.PDF && (
                  <div>
                    <label className="block text-sm font-medium mb-1">Page Orientation</label>
                    <select
                      value={customOptions.orientation}
                      onChange={(e) => setCustomOptions(prev => ({ ...prev, orientation: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    >
                      <option value="portrait">Portrait</option>
                      <option value="landscape">Landscape</option>
                    </select>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 border-t">
            <Button variant="outline" onClick={onClose} disabled={isExporting}>
              Cancel
            </Button>
            
            <Button 
              onClick={handleExport} 
              disabled={isExporting || (!data?.length && !chartElements?.length)}
              className="flex items-center space-x-2"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Exporting...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Export {selectedFormat.toUpperCase()}</span>
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ExportDialog;