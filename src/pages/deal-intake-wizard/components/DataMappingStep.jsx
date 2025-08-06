import React, { useState } from 'react';
import { AlertCircle, CheckCircle, ArrowRight } from 'lucide-react';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';

const DataMappingStep = ({ files, onMappingChange, mappingData = {}, extractedData = {} }) => {
  const [selectedFile, setSelectedFile] = useState(files[0]?.id || null);
  const [autoMappingApplied, setAutoMappingApplied] = useState(false);

  const standardFields = [
    { id: 'revenue', label: 'Revenue', required: true, category: 'Income Statement' },
    { id: 'cogs', label: 'Cost of Goods Sold', required: false, category: 'Income Statement' },
    { id: 'gross_profit', label: 'Gross Profit', required: false, category: 'Income Statement' },
    { id: 'opex', label: 'Operating Expenses', required: true, category: 'Income Statement' },
    { id: 'ebitda', label: 'EBITDA', required: true, category: 'Income Statement' },
    { id: 'capex', label: 'Capital Expenditures', required: false, category: 'Cash Flow' },
    { id: 'working_capital', label: 'Working Capital', required: false, category: 'Balance Sheet' },
    { id: 'net_debt', label: 'Net Debt', required: false, category: 'Balance Sheet' },
    { id: 'patient_volume', label: 'Patient Volume', required: false, category: 'Operational' },
    { id: 'avg_revenue_per_patient', label: 'Avg Revenue per Patient', required: false, category: 'Operational' }
  ];

  // Enhanced detected columns with AI-extracted data
  const mockDetectedColumns = {
    'financial_statements.xlsx': [
      'Period', 'Total Revenue', 'Product Sales', 'Service Revenue', 
      'Cost of Sales', 'Gross Margin', 'Operating Expenses', 'EBITDA',
      'Depreciation', 'Interest Expense', 'Net Income'
    ],
    'patient_data.csv': [
      'Month', 'New Patients', 'Returning Patients', 'Total Visits',
      'Average Spend', 'Service Type', 'Location'
    ]
  };

  const selectedFileData = files.find(f => f.id === selectedFile);
  
  // Use extracted data if available
  const enhancedColumns = extractedData?.financial_metrics ? [
    'Period', 'Total Revenue', 'EBITDA', 'EBITDA Margin', 'Growth Rate',
    'Cost of Sales', 'Operating Expenses', 'Net Income', 'Cash Flow'
  ] : mockDetectedColumns[selectedFileData?.name] || [];

  const detectedColumns = selectedFileData ? 
    enhancedColumns : [];

  const columnOptions = detectedColumns.map(col => ({
    value: col,
    label: col
  }));

  const applyAutoMapping = () => {
    const autoMapping = {};
    
    // Simple auto-mapping logic based on column name similarity
    standardFields.forEach(field => {
      const matchingColumn = detectedColumns.find(col => 
        col.toLowerCase().includes(field.label.toLowerCase().split(' ')[0]) ||
        field.id.toLowerCase().includes(col.toLowerCase().replace(/[^a-z]/g, ''))
      );
      
      if (matchingColumn) {
        autoMapping[field.id] = matchingColumn;
      }
    });

    onMappingChange(autoMapping);
    setAutoMappingApplied(true);
  };

  const handleFieldMapping = (fieldId, columnName) => {
    onMappingChange({
      ...mappingData,
      [fieldId]: columnName
    });
  };

  const getMappingStatus = () => {
    const requiredFields = standardFields.filter(f => f.required);
    const mappedRequired = requiredFields.filter(f => mappingData[f.id]);
    return {
      total: standardFields.length,
      mapped: Object.keys(mappingData).length,
      required: requiredFields.length,
      mappedRequired: mappedRequired.length
    };
  };

  const status = getMappingStatus();
  const isComplete = status.mappedRequired === status.required;

  const groupedFields = standardFields.reduce((acc, field) => {
    if (!acc[field.category]) {
      acc[field.category] = [];
    }
    acc[field.category].push(field);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-foreground mb-2">Data Mapping</h2>
        <p className="text-muted-foreground">
          Map your data columns to our standard schema for accurate analysis
        </p>
      </div>

      {/* File Selection */}
      <div className="bg-card border border-border rounded-lg p-4">
        <h3 className="font-medium text-foreground mb-3">Select File to Map</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {files.map(file => (
            <button
              key={file.id}
              onClick={() => setSelectedFile(file.id)}
              className={`p-3 rounded-lg border text-left transition-smooth ${
                selectedFile === file.id
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <div className="font-medium text-foreground">{file.name}</div>
              <div className="text-sm text-muted-foreground">
                {detectedColumns.length} columns detected
              </div>
            </button>
          ))}
        </div>
      </div>

      {selectedFile && (
        <>
          {/* Auto-mapping */}
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-primary mt-0.5" />
              <div className="flex-1">
                <h3 className="font-medium text-blue-800">Smart Mapping Available</h3>
                <p className="text-primary text-sm mt-1">
                  Our AI can automatically suggest field mappings based on column names and data patterns.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={applyAutoMapping}
                  disabled={autoMappingApplied}
                  className="mt-3"
                >
                  {autoMappingApplied ? 'Auto-mapping Applied' : 'Apply Auto-mapping'}
                </Button>
              </div>
            </div>
          </div>

          {/* Mapping Status */}
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-foreground">Mapping Progress</h3>
                <p className="text-sm text-muted-foreground">
                  {status.mapped} of {status.total} fields mapped • {status.mappedRequired} of {status.required} required fields
                </p>
              </div>
              <div className={`flex items-center space-x-2 ${isComplete ? 'text-success' : 'text-warning'}`}>
                {isComplete ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                <span className="font-medium">
                  {isComplete ? 'Ready to proceed' : 'Missing required fields'}
                </span>
              </div>
            </div>
          </div>

          {/* Field Mapping */}
          <div className="space-y-6">
            {Object.entries(groupedFields).map(([category, fields]) => (
              <div key={category} className="bg-card border border-border rounded-lg p-4">
                <h3 className="font-medium text-foreground mb-4">{category}</h3>
                <div className="space-y-3">
                  {fields.map(field => (
                    <div key={field.id} className="flex items-center space-x-4">
                      <div className="w-1/3">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium text-foreground">{field.label}</span>
                          {field.required && (
                            <span className="text-destructive text-xs">*</span>
                          )}
                        </div>
                      </div>
                      
                      <ArrowRight className="w-4 h-4 text-muted-foreground" />
                      
                      <div className="flex-1">
                        <Select
                          options={[
                            { value: '', label: 'Select column...' },
                            ...columnOptions
                          ]}
                          value={mappingData[field.id] || ''}
                          onChange={(value) => handleFieldMapping(field.id, value)}
                          placeholder="Select column"
                        />
                      </div>
                      
                      <div className="w-8">
                        {mappingData[field.id] && (
                          <CheckCircle className="w-4 h-4 text-success" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Preview */}
          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="font-medium text-foreground mb-3">Mapping Preview</h3>
            <div className="text-sm space-y-2">
              {Object.entries(mappingData).map(([fieldId, columnName]) => {
                const field = standardFields.find(f => f.id === fieldId);
                return (
                  <div key={fieldId} className="flex items-center justify-between p-2 bg-muted/30 rounded">
                    <span className="text-foreground">{field?.label}</span>
                    <span className="text-muted-foreground font-mono">{columnName}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default DataMappingStep;