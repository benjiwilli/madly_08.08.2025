import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ModelToolbar = ({ onTemplateSelect, onSave, onExport, onUndo, onRedo, canUndo, canRedo, onImportCSV, onExportCSV, onSaveSnapshot, onLoadSnapshot }) => {
  const [activeTab, setActiveTab] = useState('home');
  const [overflowOpen, setOverflowOpen] = useState(false);

  const toolbarTabs = [
    { id: 'home', label: 'Home', icon: 'Home' },
    { id: 'formulas', label: 'Formulas', icon: 'Calculator' },
    { id: 'data', label: 'Data', icon: 'Database' },
    { id: 'review', label: 'Review', icon: 'Eye' }
  ];

  const templates = [
    { id: 'dcf-basic', name: 'DCF Model - Basic', icon: 'TrendingUp' },
    { id: 'dcf-advanced', name: 'DCF Model - Advanced', icon: 'TrendingUp' },
    { id: 'lbo-model', name: 'LBO Model', icon: 'DollarSign' },
    { id: 'comps-analysis', name: 'Comparable Analysis', icon: 'BarChart3' },
    { id: 'blank-template', name: 'Blank', icon: 'File' }
  ];

  const formulaCategories = [
    { id: 'financial', name: 'Financial', functions: ['NPV', 'IRR', 'XIRR', 'WACC'] },
    { id: 'statistical', name: 'Statistical', functions: ['AVERAGE', 'MEDIAN', 'STDEV', 'CORREL'] },
    { id: 'logical', name: 'Logical', functions: ['IF', 'AND', 'OR', 'NOT'] },
    { id: 'lookup', name: 'Lookup', functions: ['VLOOKUP', 'INDEX', 'MATCH', 'XLOOKUP'] }
  ];

  const handleTemplateClick = (templateId) => {
    onTemplateSelect(templateId);
  };

  const handleFormulaInsert = (formula) => {
    // This would insert the formula into the active cell
    console.log(`Inserting formula: ${formula}`);
  };

  const renderHomeTab = () => (
    <div className="flex items-center justify-between gap-3">
      {/* Primary cluster: Undo/Redo + Save + Run + Export */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 pr-3 border-r border-border">
          <Button
            variant="outline"
            size="sm"
            onClick={onUndo}
            disabled={!canUndo}
            iconName="Undo"
            iconSize={16}
            aria-label="Undo"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={onRedo}
            disabled={!canRedo}
            iconName="Redo"
            iconSize={16}
            aria-label="Redo"
          />
        </div>

        <Button
          variant="default"
          size="sm"
          onClick={onSave}
          iconName="Save"
          iconPosition="left"
          iconSize={16}
        >
          Save
        </Button>

        {/* Treat Export as primary secondary action */}
        <Button
          variant="outline"
          size="sm"
          onClick={onExport}
          iconName="Download"
          iconPosition="left"
          iconSize={16}
        >
          Export
        </Button>
      </div>

      {/* Secondary cluster: condensed Templates into a quiet popover */}
      <div className="flex items-center gap-2">
        <div className="relative">
          <Button
            variant="ghost"
            size="sm"
            iconName="LayoutTemplate"
            iconPosition="left"
            aria-haspopup="menu"
            aria-expanded={overflowOpen}
            onClick={() => setOverflowOpen(!overflowOpen)}
          >
            Templates
          </Button>
          {overflowOpen && (
            <div
              role="menu"
              aria-label="Templates"
              className="absolute right-0 mt-2 w-56 bg-card border border-border rounded-lg shadow-lg z-20 overflow-hidden fade-in"
            >
              {templates?.map((template) => (
                <button
                  key={template?.id}
                  role="menuitem"
                  onClick={() => { handleTemplateClick(template?.id); setOverflowOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-card-foreground hover:bg-muted transition-colors"
                >
                  <Icon name={template?.icon} size={14} />
                  <span className="truncate">{template?.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderFormulasTab = () => (
    <div className="flex items-center gap-6">
      {formulaCategories?.map((category) => (
        <div key={category?.id} className="flex flex-col">
          <span className="text-xs font-medium text-muted-foreground mb-1">{category?.name}</span>
          <div className="flex items-center gap-1">
            {category?.functions?.map((func) => (
              <Button
                key={func}
                variant="ghost"
                size="xs"
                onClick={() => handleFormulaInsert(func)}
                className="text-xs font-mono"
              >
                {func}
              </Button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  const renderDataTab = () => (
    <div className="flex items-center gap-3">
      <Button
        variant="outline"
        size="sm"
        iconName="Upload"
        iconPosition="left"
        iconSize={16}
        onClick={onImportCSV}
      >
        Import CSV
      </Button>
      <Button
        variant="outline"
        size="sm"
        iconName="Download"
        iconPosition="left"
        iconSize={16}
        onClick={onExportCSV}
      >
        Export CSV
      </Button>
      <div className="w-px h-6 bg-border" />
      <Button
        variant="outline"
        size="sm"
        iconName="Save"
        iconPosition="left"
        iconSize={16}
        onClick={onSaveSnapshot}
      >
        Save Snapshot
      </Button>
      <Button
        variant="outline"
        size="sm"
        iconName="FolderOpen"
        iconPosition="left"
        iconSize={16}
        onClick={onLoadSnapshot}
      >
        Load Snapshot
      </Button>
    </div>
  );

  const renderReviewTab = () => (
    <div className="flex items-center gap-3">
      <Button
        variant="outline"
        size="sm"
        iconName="MessageSquare"
        iconPosition="left"
        iconSize={16}
      >
        Comments
      </Button>
      <Button
        variant="outline"
        size="sm"
        iconName="Lock"
        iconPosition="left"
        iconSize={16}
      >
        Protect
      </Button>
      <Button
        variant="outline"
        size="sm"
        iconName="Users"
        iconPosition="left"
        iconSize={16}
      >
        Share
      </Button>
      <Button
        variant="outline"
        size="sm"
        iconName="History"
        iconPosition="left"
        iconSize={16}
      >
        Version History
      </Button>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'home':
        return renderHomeTab();
      case 'formulas':
        return renderFormulasTab();
      case 'data':
        return renderDataTab();
      case 'review':
        return renderReviewTab();
      default:
        return renderHomeTab();
    }
  };

  return (
    <div className="bg-card border-b border-border">
      {/* Tab Navigation (quiet, clear active) */}
      <div className="flex items-center gap-1 px-4 py-2 border-b border-border">
        {toolbarTabs?.map((tab) => {
          const isActive = activeTab === tab?.id;
          return (
            <button
              key={tab?.id}
              onClick={() => setActiveTab(tab?.id)}
              className={
                "flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium focus-ring transition-colors " +
                (isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary")
              }
              aria-pressed={isActive}
            >
              <Icon name={tab?.icon} size={14} />
              <span>{tab?.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="px-4 py-3">
        {renderTabContent()}
      </div>
    </div>
  );
};

export default ModelToolbar;
