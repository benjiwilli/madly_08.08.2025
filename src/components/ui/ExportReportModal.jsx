import React, { useState } from 'react';
import Modal from './Modal';
import Button from './Button';
import Select from './Select';
import Input from './Input';
import { Checkbox } from './Checkbox';
import { Download, FileText, AlertCircle } from 'lucide-react';

/**
 * Export Report Modal - Phase 2 Implementation
 * Replaces the prompt-based report export with accessible modal UI
 */
const ExportReportModal = ({ 
  isOpen, 
  onClose, 
  onExport,
  reportTypes = ['PDF', 'Excel', 'PowerPoint'],
  className = ''
}) => {
  const [selectedType, setSelectedType] = useState('PDF');
  const [includeCharts, setIncludeCharts] = useState(true);
  const [includeData, setIncludeData] = useState(true);
  const [includeAnalysis, setIncludeAnalysis] = useState(true);
  const [reportName, setReportName] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState('');

  const handleExport = async () => {
    if (!reportName.trim()) {
      setError('Please provide a report name');
      return;
    }

    try {
      setIsExporting(true);
      setError('');
      
      const exportConfig = {
        type: selectedType,
        name: reportName.trim(),
        options: {
          includeCharts,
          includeData,
          includeAnalysis
        }
      };

      await onExport(exportConfig);
      
      // Reset form and close
      setReportName('');
      setSelectedType('PDF');
      setIncludeCharts(true);
      setIncludeData(true);
      setIncludeAnalysis(true);
      onClose();
    } catch (err) {
      setError(err.message || 'Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleClose = () => {
    if (!isExporting) {
      setError('');
      onClose();
    }
  };

  const getFileIcon = () => {
    switch (selectedType) {
      case 'PDF':
        return <FileText className="w-5 h-5 text-red-600" />;
      case 'Excel':
        return <FileText className="w-5 h-5 text-green-600" />;
      case 'PowerPoint':
        return <FileText className="w-5 h-5 text-orange-600" />;
      default:
        return <Download className="w-5 h-5" />;
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Export Report"
      size="default"
      className={className}
      closeOnOverlayClick={!isExporting}
    >
      <div className="p-6 space-y-6">
        {/* Report Type Selection */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground">
            Report Format
          </label>
          <Select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            disabled={isExporting}
          >
            {reportTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </Select>
        </div>

        {/* Report Name */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground">
            Report Name
          </label>
          <Input
            value={reportName}
            onChange={(e) => setReportName(e.target.value)}
            placeholder="Enter report name..."
            disabled={isExporting}
            className="w-full"
          />
        </div>

        {/* Export Options */}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-foreground">
            Include in Export
          </label>
          
          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <Checkbox
                checked={includeCharts}
                onChange={(e) => setIncludeCharts(e.target.checked)}
                disabled={isExporting}
              />
              <span className="text-sm">Charts and Visualizations</span>
            </label>
            
            <label className="flex items-center gap-2">
              <Checkbox
                checked={includeData}
                onChange={(e) => setIncludeData(e.target.checked)}
                disabled={isExporting}
              />
              <span className="text-sm">Raw Data Tables</span>
            </label>
            
            <label className="flex items-center gap-2">
              <Checkbox
                checked={includeAnalysis}
                onChange={(e) => setIncludeAnalysis(e.target.checked)}
                disabled={isExporting}
              />
              <span className="text-sm">AI Analysis & Insights</span>
            </label>
          </div>
        </div>

        {/* Preview */}
        <div className="bg-muted p-4 rounded-lg">
          <div className="flex items-center gap-3">
            {getFileIcon()}
            <div>
              <p className="text-sm font-medium">
                {reportName || 'Untitled Report'}.{selectedType.toLowerCase()}
              </p>
              <p className="text-xs text-muted-foreground">
                {[
                  includeCharts && 'Charts',
                  includeData && 'Data',
                  includeAnalysis && 'Analysis'
                ].filter(Boolean).join(', ')}
              </p>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
            <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0" />
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-border">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isExporting}
          >
            Cancel
          </Button>
          <Button
            onClick={handleExport}
            disabled={isExporting || !reportName.trim()}
            className="flex items-center gap-2"
          >
            {isExporting ? (
              <>
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                <span>Exporting...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Export Report</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ExportReportModal;
