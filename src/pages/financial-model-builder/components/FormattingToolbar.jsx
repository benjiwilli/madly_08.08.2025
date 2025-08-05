import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import CellFormatPanel from './CellFormatPanel';
import { cellFormatter, CellFormats } from '../../../utils/cellFormatting';

const FormattingToolbar = ({ 
  selectedCells = [], 
  onFormatCells,
  onMergeCells,
  onAlignmentChange,
  onBorderChange,
  onFontChange
}) => {
  const [isFormatPanelOpen, setIsFormatPanelOpen] = useState(false);
  const [currentAlignment, setCurrentAlignment] = useState('left');
  const [currentFontWeight, setCurrentFontWeight] = useState('normal');
  const [currentFontStyle, setCurrentFontStyle] = useState('normal');

  const quickFormatButtons = [
    {
      key: 'currency',
      icon: 'DollarSign',
      tooltip: 'Currency ($)',
      format: { type: CellFormats.CURRENCY, options: { currency: 'USD', decimals: 2 } }
    },
    {
      key: 'percentage',
      icon: 'Percent',
      tooltip: 'Percentage (%)',
      format: { type: CellFormats.PERCENTAGE, options: { decimals: 2, multiply: true } }
    },
    {
      key: 'thousands',
      icon: 'Hash',
      tooltip: 'Thousands (K)',
      format: { type: CellFormats.THOUSANDS, options: { decimals: 1 } }
    },
    {
      key: 'accounting',
      icon: 'Calculator',
      tooltip: 'Accounting',
      format: { type: CellFormats.ACCOUNTING, options: { currency: 'USD', decimals: 2 } }
    }
  ];

  const alignmentOptions = [
    { key: 'left', icon: 'AlignLeft', tooltip: 'Align Left' },
    { key: 'center', icon: 'AlignCenter', tooltip: 'Align Center' },
    { key: 'right', icon: 'AlignRight', tooltip: 'Align Right' }
  ];

  const handleQuickFormat = (format) => {
    if (selectedCells.length > 0) {
      onFormatCells(selectedCells, format);
    }
  };

  const handleIncreaseDecimals = () => {
    if (selectedCells.length > 0) {
      onFormatCells(selectedCells, {
        type: CellFormats.NUMBER,
        options: { decimals: 3, thousandsSeparator: true }
      });
    }
  };

  const handleDecreaseDecimals = () => {
    if (selectedCells.length > 0) {
      onFormatCells(selectedCells, {
        type: CellFormats.NUMBER,
        options: { decimals: 0, thousandsSeparator: true }
      });
    }
  };

  const handleAlignment = (alignment) => {
    setCurrentAlignment(alignment);
    onAlignmentChange?.(selectedCells, alignment);
  };

  const handleFontWeight = () => {
    const newWeight = currentFontWeight === 'normal' ? 'bold' : 'normal';
    setCurrentFontWeight(newWeight);
    onFontChange?.(selectedCells, { fontWeight: newWeight });
  };

  const handleFontStyle = () => {
    const newStyle = currentFontStyle === 'normal' ? 'italic' : 'normal';
    setCurrentFontStyle(newStyle);
    onFontChange?.(selectedCells, { fontStyle: newStyle });
  };

  const handleBorder = (borderType) => {
    onBorderChange?.(selectedCells, borderType);
  };

  return (
    <div className="bg-card border-b border-border px-4 py-2">
      <div className="flex items-center space-x-1">
        {/* Quick Format Buttons */}
        <div className="flex items-center space-x-1 pr-3 border-r border-border">
          {quickFormatButtons.map((button) => (
            <Button
              key={button.key}
              variant="ghost"
              size="icon"
              onClick={() => handleQuickFormat(button.format)}
              iconName={button.icon}
              iconSize={14}
              className="text-muted-foreground hover:text-foreground"
              title={button.tooltip}
              disabled={selectedCells.length === 0}
            />
          ))}
        </div>

        {/* Decimal Controls */}
        <div className="flex items-center space-x-1 pr-3 border-r border-border">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleIncreaseDecimals}
            iconName="Plus"
            iconSize={12}
            className="text-muted-foreground hover:text-foreground"
            title="Increase Decimal Places"
            disabled={selectedCells.length === 0}
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDecreaseDecimals}
            iconName="Minus"
            iconSize={12}
            className="text-muted-foreground hover:text-foreground"
            title="Decrease Decimal Places"
            disabled={selectedCells.length === 0}
          />
        </div>

        {/* Font Style */}
        <div className="flex items-center space-x-1 pr-3 border-r border-border">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleFontWeight}
            iconName="Bold"
            iconSize={14}
            className={`${
              currentFontWeight === 'bold' 
                ? 'bg-primary/20 text-primary' 
                : 'text-muted-foreground hover:text-foreground'
            }`}
            title="Bold"
            disabled={selectedCells.length === 0}
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={handleFontStyle}
            iconName="Italic"
            iconSize={14}
            className={`${
              currentFontStyle === 'italic' 
                ? 'bg-primary/20 text-primary' 
                : 'text-muted-foreground hover:text-foreground'
            }`}
            title="Italic"
            disabled={selectedCells.length === 0}
          />
        </div>

        {/* Alignment */}
        <div className="flex items-center space-x-1 pr-3 border-r border-border">
          {alignmentOptions.map((option) => (
            <Button
              key={option.key}
              variant="ghost"
              size="icon"
              onClick={() => handleAlignment(option.key)}
              iconName={option.icon}
              iconSize={14}
              className={`${
                currentAlignment === option.key 
                  ? 'bg-primary/20 text-primary' 
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              title={option.tooltip}
              disabled={selectedCells.length === 0}
            />
          ))}
        </div>

        {/* Borders */}
        <div className="flex items-center space-x-1 pr-3 border-r border-border">
          <div className="relative group">
            <Button
              variant="ghost"
              size="icon"
              iconName="Grid3x3"
              iconSize={14}
              className="text-muted-foreground hover:text-foreground"
              title="Borders"
              disabled={selectedCells.length === 0}
            />
            
            {/* Border Dropdown */}
            <div className="absolute top-full left-0 mt-1 bg-card border border-border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
              <div className="p-2 space-y-1 min-w-[120px]">
                <button
                  onClick={() => handleBorder('all')}
                  className="w-full text-left px-2 py-1 text-sm hover:bg-muted rounded flex items-center space-x-2"
                >
                  <Icon name="Grid3x3" size={12} />
                  <span>All Borders</span>
                </button>
                <button
                  onClick={() => handleBorder('outline')}
                  className="w-full text-left px-2 py-1 text-sm hover:bg-muted rounded flex items-center space-x-2"
                >
                  <Icon name="Square" size={12} />
                  <span>Outline</span>
                </button>
                <button
                  onClick={() => handleBorder('none')}
                  className="w-full text-left px-2 py-1 text-sm hover:bg-muted rounded flex items-center space-x-2"
                >
                  <Icon name="X" size={12} />
                  <span>No Border</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Merge Cells */}
        <div className="flex items-center space-x-1 pr-3 border-r border-border">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onMergeCells?.(selectedCells)}
            iconName="Combine"
            iconSize={14}
            className="text-muted-foreground hover:text-foreground"
            title="Merge Cells"
            disabled={selectedCells.length < 2}
          />
        </div>

        {/* More Formats */}
        <div className="flex items-center space-x-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsFormatPanelOpen(true)}
            iconName="Palette"
            iconPosition="left"
            iconSize={14}
            className="text-xs"
            disabled={selectedCells.length === 0}
          >
            More Formats
          </Button>
        </div>

        {/* Cell Count Indicator */}
        {selectedCells.length > 0 && (
          <div className="ml-auto text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
            {selectedCells.length} cell{selectedCells.length !== 1 ? 's' : ''} selected
          </div>
        )}
      </div>

      {/* Format Panel */}
      <CellFormatPanel
        isOpen={isFormatPanelOpen}
        onClose={() => setIsFormatPanelOpen(false)}
        selectedCells={selectedCells}
        onApplyFormat={(cells, format) => {
          onFormatCells(cells, format);
          setIsFormatPanelOpen(false);
        }}
      />
    </div>
  );
};

export default FormattingToolbar;