import React from 'react';
import { useTheme } from '../contexts/ThemeContext';

const ThemeDebugger = () => {
  const { theme, systemTheme, isDark, isSystem } = useTheme();

  // Get computed CSS variables
  const getComputedCSSVariable = (variable) => {
    if (typeof window !== 'undefined') {
      return window.getComputedStyle(document.documentElement).getPropertyValue(variable);
    }
    return 'N/A';
  };

  return (
    <div className="fixed bottom-4 right-4 bg-card border border-border rounded-lg p-4 shadow-lg z-50 max-w-sm">
      <h3 className="text-sm font-semibold text-foreground mb-2">Theme Debugger</h3>
      <div className="space-y-1 text-xs">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Theme:</span>
          <span className="text-foreground">{theme}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">System Theme:</span>
          <span className="text-foreground">{systemTheme}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Is Dark:</span>
          <span className="text-foreground">{isDark ? 'Yes' : 'No'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Is System:</span>
          <span className="text-foreground">{isSystem ? 'Yes' : 'No'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Background:</span>
          <span className="text-foreground">{getComputedCSSVariable('--color-background')}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Foreground:</span>
          <span className="text-foreground">{getComputedCSSVariable('--color-foreground')}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Primary:</span>
          <span className="text-foreground">{getComputedCSSVariable('--color-primary')}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Card BG:</span>
          <span className="text-foreground">{getComputedCSSVariable('--color-card')}</span>
        </div>
      </div>
      
      {/* Color swatches */}
      <div className="mt-3 space-y-2">
        <div className="flex space-x-2">
          <div 
            className="w-6 h-6 rounded border border-border"
            style={{ backgroundColor: `rgb(${getComputedCSSVariable('--color-background')})` }}
          />
          <div 
            className="w-6 h-6 rounded border border-border"
            style={{ backgroundColor: `rgb(${getComputedCSSVariable('--color-card')})` }}
          />
          <div 
            className="w-6 h-6 rounded border border-border"
            style={{ backgroundColor: `rgb(${getComputedCSSVariable('--color-primary')})` }}
          />
          <div 
            className="w-6 h-6 rounded border border-border"
            style={{ backgroundColor: `rgb(${getComputedCSSVariable('--color-secondary')})` }}
          />
        </div>
      </div>
    </div>
  );
};

export default ThemeDebugger; 