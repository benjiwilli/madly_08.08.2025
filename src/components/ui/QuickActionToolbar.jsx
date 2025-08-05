import React, { useState } from 'react';

import Button from './Button';

const QuickActionToolbar = ({ context = 'default' }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getContextActions = () => {
    switch (context) {
      case 'deal-valuation':
        return [
          { id: 'save', label: 'Save Model', icon: 'Save', variant: 'default', primary: true },
          { id: 'export', label: 'Export', icon: 'Download', variant: 'outline', primary: true },
          { id: 'compare', label: 'Compare', icon: 'GitCompare', variant: 'outline', primary: true },
          { id: 'share', label: 'Share', icon: 'Share2', variant: 'ghost', primary: false },
          { id: 'duplicate', label: 'Duplicate', icon: 'Copy', variant: 'ghost', primary: false },
          { id: 'history', label: 'Version History', icon: 'History', variant: 'ghost', primary: false },
        ];
      case 'financial-model':
        return [
          { id: 'save', label: 'Save', icon: 'Save', variant: 'default', primary: true },
          { id: 'validate', label: 'Validate', icon: 'CheckCircle', variant: 'outline', primary: true },
          { id: 'export', label: 'Export to Excel', icon: 'FileSpreadsheet', variant: 'outline', primary: true },
          { id: 'template', label: 'Save as Template', icon: 'Bookmark', variant: 'ghost', primary: false },
          { id: 'share', label: 'Share', icon: 'Share2', variant: 'ghost', primary: false },
        ];
      case 'reporting':
        return [
          { id: 'generate', label: 'Generate Report', icon: 'FileText', variant: 'default', primary: true },
          { id: 'schedule', label: 'Schedule', icon: 'Calendar', variant: 'outline', primary: true },
          { id: 'export', label: 'Export', icon: 'Download', variant: 'outline', primary: true },
          { id: 'customize', label: 'Customize', icon: 'Settings', variant: 'ghost', primary: false },
          { id: 'share', label: 'Share', icon: 'Share2', variant: 'ghost', primary: false },
        ];
      default:
        return [
          { id: 'save', label: 'Save', icon: 'Save', variant: 'default', primary: true },
          { id: 'export', label: 'Export', icon: 'Download', variant: 'outline', primary: true },
          { id: 'share', label: 'Share', icon: 'Share2', variant: 'outline', primary: true },
          { id: 'more', label: 'More', icon: 'MoreHorizontal', variant: 'ghost', primary: false },
        ];
    }
  };

  const actions = getContextActions();
  const primaryActions = actions?.filter(action => action?.primary);
  const secondaryActions = actions?.filter(action => !action?.primary);

  const handleAction = (actionId) => {
    console.log(`Action triggered: ${actionId}`);
    
    switch (actionId) {
      case 'save':
        // Handle save logic
        break;
      case 'export':
        // Handle export logic
        break;
      case 'share':
        // Handle share logic
        break;
      case 'compare':
        // Handle compare logic
        break;
      case 'validate':
        // Handle validation logic
        break;
      case 'generate':
        // Handle report generation
        break;
      case 'schedule':
        // Handle scheduling logic
        break;
      default:
        console.log(`Unhandled action: ${actionId}`);
    }
    
    if (secondaryActions?.some(action => action?.id === actionId)) {
      setIsExpanded(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-40">
      <div className="flex flex-col items-end space-y-2">
        {/* Secondary Actions (when expanded) */}
        {isExpanded && secondaryActions?.length > 0 && (
          <div className="flex flex-col space-y-2 mb-2">
            {secondaryActions?.map((action) => (
              <Button
                key={action?.id}
                variant={action?.variant}
                size="sm"
                onClick={() => handleAction(action?.id)}
                iconName={action?.icon}
                iconPosition="left"
                iconSize={16}
                className="shadow-elevated transition-spring"
              >
                {action?.label}
              </Button>
            ))}
          </div>
        )}

        {/* Primary Actions */}
        <div className="flex items-center space-x-2">
          {primaryActions?.map((action) => (
            <Button
              key={action?.id}
              variant={action?.variant}
              size="sm"
              onClick={() => handleAction(action?.id)}
              iconName={action?.icon}
              iconPosition="left"
              iconSize={16}
              className="shadow-elevated transition-smooth"
            >
              <span className="hidden sm:inline">{action?.label}</span>
            </Button>
          ))}

          {/* More Actions Toggle */}
          {secondaryActions?.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              iconName={isExpanded ? "X" : "MoreVertical"}
              iconSize={16}
              className="shadow-elevated transition-smooth"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default QuickActionToolbar;