import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card.jsx';
import Button from '../../../components/ui/Button.jsx';
import Input from '../../../components/ui/Input.jsx';
import Select from '../../../components/ui/Select.jsx';
import { Checkbox } from '../../../components/ui/Checkbox.jsx';
import Icon from '../../../components/AppIcon.jsx';

/**
 * Enhanced Node Inspector with rich configuration options
 * Provides detailed node editing capabilities for the workflow designer
 */
const NodeInspector = ({ selectedNode, onNodeUpdate, onClose, validationErrors = [] }) => {
  const [localConfig, setLocalConfig] = useState(selectedNode?.config || {});
  const [activeTab, setActiveTab] = useState('basic');

  // Node-specific configuration schemas
  const configSchemas = useMemo(() => ({
    Start: {
      basic: [
        { key: 'name', label: 'Node Name', type: 'text', required: true, default: 'Start Process' },
        { key: 'description', label: 'Description', type: 'textarea', default: 'Initial node to start the workflow' }
      ],
      advanced: [
        { key: 'triggerCondition', label: 'Trigger Condition', type: 'select', 
          options: [
            { value: 'manual', label: 'Manual Start' },
            { value: 'scheduled', label: 'Scheduled' },
            { value: 'event', label: 'Event-based' }
          ], default: 'manual' }
      ]
    },
    Task: {
      basic: [
        { key: 'name', label: 'Task Name', type: 'text', required: true, default: 'New Task' },
        { key: 'description', label: 'Description', type: 'textarea', default: 'Task description' },
        { key: 'assignee', label: 'Assignee', type: 'select',
          options: [
            { value: 'auto', label: 'Auto-assign' },
            { value: 'user1', label: 'John Doe' },
            { value: 'user2', label: 'Jane Smith' },
            { value: 'team1', label: 'Deal Team' }
          ], default: 'auto' }
      ],
      advanced: [
        { key: 'estimatedHours', label: 'Estimated Hours', type: 'number', min: 0, max: 1000, default: 1 },
        { key: 'priority', label: 'Priority', type: 'select',
          options: [
            { value: 'low', label: 'Low' },
            { value: 'medium', label: 'Medium' },
            { value: 'high', label: 'High' },
            { value: 'critical', label: 'Critical' }
          ], default: 'medium' },
        { key: 'autoComplete', label: 'Auto-complete when all subtasks done', type: 'checkbox', default: false },
        { key: 'requiresApproval', label: 'Requires approval to complete', type: 'checkbox', default: false }
      ],
      dependencies: [
        { key: 'blockedBy', label: 'Blocked by tasks', type: 'multiselect', options: [] },
        { key: 'blocks', label: 'Blocks tasks', type: 'multiselect', options: [] }
      ]
    },
    Wait: {
      basic: [
        { key: 'name', label: 'Wait Name', type: 'text', required: true, default: 'Wait Step' },
        { key: 'waitType', label: 'Wait Type', type: 'select',
          options: [
            { value: 'duration', label: 'Fixed Duration' },
            { value: 'condition', label: 'Until Condition Met' },
            { value: 'manual', label: 'Manual Continue' }
          ], default: 'duration' }
      ],
      advanced: [
        { key: 'duration', label: 'Duration (hours)', type: 'number', min: 0, default: 24, 
          condition: { field: 'waitType', value: 'duration' } },
        { key: 'condition', label: 'Wait Condition', type: 'textarea',
          placeholder: 'e.g., deal.status === "approved"',
          condition: { field: 'waitType', value: 'condition' } },
        { key: 'timeout', label: 'Timeout (hours)', type: 'number', min: 1, default: 168 },
        { key: 'notifyOnTimeout', label: 'Notify on timeout', type: 'checkbox', default: true }
      ]
    },
    Approval: {
      basic: [
        { key: 'name', label: 'Approval Name', type: 'text', required: true, default: 'Approval Required' },
        { key: 'approver', label: 'Approver', type: 'select',
          options: [
            { value: 'manager', label: 'Direct Manager' },
            { value: 'senior', label: 'Senior Partner' },
            { value: 'committee', label: 'Investment Committee' },
            { value: 'custom', label: 'Custom Approver' }
          ], default: 'manager' }
      ],
      advanced: [
        { key: 'approvalType', label: 'Approval Type', type: 'select',
          options: [
            { value: 'single', label: 'Single Approver' },
            { value: 'majority', label: 'Majority Vote' },
            { value: 'unanimous', label: 'Unanimous' }
          ], default: 'single' },
        { key: 'escalationHours', label: 'Escalate after (hours)', type: 'number', min: 1, default: 48 },
        { key: 'allowDelegation', label: 'Allow delegation', type: 'checkbox', default: true },
        { key: 'requireComments', label: 'Require approval comments', type: 'checkbox', default: false }
      ]
    },
    Webhook: {
      basic: [
        { key: 'name', label: 'Webhook Name', type: 'text', required: true, default: 'API Call' },
        { key: 'url', label: 'Webhook URL', type: 'url', required: true, placeholder: 'https://api.example.com/webhook' },
        { key: 'method', label: 'HTTP Method', type: 'select',
          options: [
            { value: 'GET', label: 'GET' },
            { value: 'POST', label: 'POST' },
            { value: 'PUT', label: 'PUT' },
            { value: 'DELETE', label: 'DELETE' }
          ], default: 'POST' }
      ],
      advanced: [
        { key: 'headers', label: 'Custom Headers', type: 'keyvalue', default: {} },
        { key: 'payload', label: 'Request Payload', type: 'textarea', 
          placeholder: '{"dealId": "{{deal.id}}", "status": "{{deal.status}}"}' },
        { key: 'timeout', label: 'Timeout (seconds)', type: 'number', min: 1, max: 300, default: 30 },
        { key: 'retries', label: 'Max Retries', type: 'number', min: 0, max: 5, default: 3 },
        { key: 'retryOnFailure', label: 'Retry on failure', type: 'checkbox', default: true }
      ]
    },
    End: {
      basic: [
        { key: 'name', label: 'End Name', type: 'text', required: true, default: 'Process Complete' },
        { key: 'endType', label: 'End Type', type: 'select',
          options: [
            { value: 'success', label: 'Successful Completion' },
            { value: 'cancelled', label: 'Cancelled' },
            { value: 'failed', label: 'Failed' }
          ], default: 'success' }
      ],
      advanced: [
        { key: 'finalActions', label: 'Final Actions', type: 'multiselect',
          options: [
            { value: 'notify', label: 'Send Notifications' },
            { value: 'archive', label: 'Archive Deal' },
            { value: 'report', label: 'Generate Report' },
            { value: 'cleanup', label: 'Cleanup Resources' }
          ], default: ['notify'] },
        { key: 'successMessage', label: 'Success Message', type: 'textarea', 
          default: 'Workflow completed successfully' }
      ]
    }
  }), []);

  const tabs = [
    { id: 'basic', label: 'Basic', icon: 'Settings' },
    { id: 'advanced', label: 'Advanced', icon: 'Cog' },
    { id: 'dependencies', label: 'Dependencies', icon: 'GitBranch' },
    { id: 'validation', label: 'Validation', icon: 'AlertTriangle' }
  ];

  const currentSchema = configSchemas[selectedNode?.type] || {};
  const currentFields = currentSchema[activeTab] || [];

  // Handle field value changes
  const handleFieldChange = (key, value) => {
    setLocalConfig(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Handle key-value pair changes (for headers, etc.)
  const handleKeyValueChange = (key, newPairs) => {
    setLocalConfig(prev => ({
      ...prev,
      [key]: newPairs
    }));
  };

  // Save changes
  const handleSave = () => {
    const updatedNode = {
      ...selectedNode,
      config: localConfig,
      label: localConfig.name || selectedNode.label
    };
    onNodeUpdate(updatedNode);
  };

  // Reset to defaults
  const handleReset = () => {
    const defaults = {};
    Object.values(currentSchema).flat().forEach(field => {
      if (field.default !== undefined) {
        defaults[field.key] = field.default;
      }
    });
    setLocalConfig(defaults);
  };

  // Get field value with fallback to default
  const getFieldValue = (field) => {
    return localConfig[field.key] !== undefined ? localConfig[field.key] : field.default;
  };

  // Check if field should be shown based on conditions
  const shouldShowField = (field) => {
    if (!field.condition) return true;
    const conditionValue = localConfig[field.condition.field];
    return conditionValue === field.condition.value;
  };

  // Render field based on type
  const renderField = (field) => {
    if (!shouldShowField(field)) return null;

    const value = getFieldValue(field);
    const hasError = validationErrors.some(error => error.field === field.key);

    switch (field.type) {
      case 'text':
      case 'url':
      case 'number':
        return (
          <Input
            key={field.key}
            type={field.type}
            label={field.label}
            value={value || ''}
            onChange={(e) => handleFieldChange(field.key, e.target.value)}
            placeholder={field.placeholder}
            required={field.required}
            min={field.min}
            max={field.max}
            error={hasError ? `Invalid ${field.label}` : null}
            className="w-full"
          />
        );

      case 'textarea':
        return (
          <div key={field.key} className="space-y-1">
            <label className="text-sm font-medium">{field.label}</label>
            <textarea
              value={value || ''}
              onChange={(e) => handleFieldChange(field.key, e.target.value)}
              placeholder={field.placeholder}
              className="w-full p-2 border rounded-md text-sm min-h-[80px] resize-y"
              required={field.required}
            />
          </div>
        );

      case 'select':
        return (
          <Select
            key={field.key}
            label={field.label}
            value={value}
            onChange={(selectedValue) => handleFieldChange(field.key, selectedValue)}
            options={field.options}
            required={field.required}
            error={hasError ? `Invalid ${field.label}` : null}
          />
        );

      case 'multiselect':
        return (
          <Select
            key={field.key}
            label={field.label}
            value={value || []}
            onChange={(selectedValues) => handleFieldChange(field.key, selectedValues)}
            options={field.options}
            multiple={true}
            required={field.required}
          />
        );

      case 'checkbox':
        return (
          <Checkbox
            key={field.key}
            label={field.label}
            checked={!!value}
            onChange={(e) => handleFieldChange(field.key, e.target.checked)}
          />
        );

      case 'keyvalue':
        return (
          <div key={field.key} className="space-y-2">
            <label className="text-sm font-medium">{field.label}</label>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {Object.entries(value || {}).map(([k, v], index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder="Key"
                    value={k}
                    onChange={(e) => {
                      const newPairs = { ...value };
                      delete newPairs[k];
                      newPairs[e.target.value] = v;
                      handleKeyValueChange(field.key, newPairs);
                    }}
                    className="flex-1"
                  />
                  <Input
                    placeholder="Value"
                    value={v}
                    onChange={(e) => {
                      handleKeyValueChange(field.key, { ...value, [k]: e.target.value });
                    }}
                    className="flex-1"
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      const newPairs = { ...value };
                      delete newPairs[k];
                      handleKeyValueChange(field.key, newPairs);
                    }}
                  >
                    <Icon name="X" size={14} />
                  </Button>
                </div>
              ))}
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  handleKeyValueChange(field.key, { ...value, '': '' });
                }}
                className="w-full"
              >
                <Icon name="Plus" size={14} className="mr-1" />
                Add Pair
              </Button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (!selectedNode) {
    return (
      <Card className="w-80 h-96 flex items-center justify-center text-muted-foreground">
        <div className="text-center">
          <Icon name="MousePointer" size={48} className="mx-auto mb-2 text-gray-300" />
          <p>Select a node to configure</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="w-80 h-96 flex flex-col">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Icon name="Settings" size={18} />
            {selectedNode.type} Node
          </CardTitle>
          <Button size="sm" variant="ghost" onClick={onClose}>
            <Icon name="X" size={14} />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0">
        {/* Tabs */}
        <div className="flex border-b">
          {tabs.map(tab => {
            const hasContent = activeTab === 'validation' ? validationErrors.length > 0 : currentSchema[tab.id]?.length > 0;
            if (!hasContent && tab.id !== 'validation') return null;
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1 px-3 py-2 text-xs font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary text-primary bg-primary/5'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon name={tab.icon} size={12} />
                {tab.label}
                {tab.id === 'validation' && validationErrors.length > 0 && (
                  <span className="bg-destructive/50 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                    {validationErrors.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {activeTab === 'validation' ? (
            <div className="space-y-2">
              {validationErrors.length === 0 ? (
                <div className="text-center text-success">
                  <Icon name="CheckCircle" size={24} className="mx-auto mb-2" />
                  <p className="text-sm">No validation errors</p>
                </div>
              ) : (
                validationErrors.map((error, index) => (
                  <div key={index} className="flex items-start gap-2 p-2 bg-destructive/5 border border-destructive/20 rounded">
                    <Icon name="AlertTriangle" size={16} className="text-destructive mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-red-800">{error.message}</p>
                      {error.field && (
                        <p className="text-xs text-destructive">Field: {error.field}</p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            currentFields.map(renderField)
          )}
        </div>

        {/* Actions */}
        <div className="border-t p-4 space-y-2">
          <div className="flex gap-2">
            <Button onClick={handleSave} className="flex-1">
              <Icon name="Save" size={14} className="mr-1" />
              Save
            </Button>
            <Button variant="outline" onClick={handleReset}>
              <Icon name="RotateCcw" size={14} />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default NodeInspector;
