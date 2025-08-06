import React, { useState, useMemo } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { cellFormatter, CellFormats, CurrencySymbols } from '../../../utils/cellFormatting';

const CellFormatPanel = ({ 
  isOpen, 
  onClose, 
  selectedCells, 
  onApplyFormat,
  currentFormat 
}) => {
  const [activeTab, setActiveTab] = useState('number');
  const [formatOptions, setFormatOptions] = useState({
    type: CellFormats.GENERAL,
    decimals: 2,
    thousandsSeparator: true,
    currency: 'USD',
    negativeStyle: 'minus',
    prefix: '',
    suffix: '',
    textCase: 'none'
  });

  const presetFormats = useMemo(() => {
    return cellFormatter.getPresetFormats();
  }, []);

  const formatCategories = {
    number: [
      'General', 'Number', 'Currency', 'Accounting', 
      'Percentage', 'Thousands', 'Millions', 'Billions', 'Basis Points'
    ],
    date: ['Date Short', 'Date Long'],
    text: ['Text'],
    special: ['Fraction', 'Scientific']
  };

  const handlePresetSelect = (presetKey) => {
    const preset = presetFormats[presetKey];
    setFormatOptions({
      ...formatOptions,
      type: preset.type,
      ...preset.options
    });
  };

  const handleApplyFormat = () => {
    onApplyFormat(selectedCells, formatOptions);
    onClose();
  };

  const getPreviewValue = () => {
    const sampleValue = 1234567.89;
    return cellFormatter.formatValue(sampleValue, formatOptions.type, formatOptions);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-lg shadow-elevated max-w-2xl w-full max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Format Cells</h2>
            <p className="text-sm text-muted-foreground mt-1">
              {selectedCells?.length === 1 
                ? `Formatting cell ${selectedCells[0]}`
                : `Formatting ${selectedCells?.length || 0} cells`
              }
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            iconName="X"
            iconSize={16}
            className="text-muted-foreground hover:text-foreground"
          />
        </div>

        <div className="flex h-[60vh]">
          {/* Category Tabs */}
          <div className="w-48 border-r border-border p-4">
            <div className="space-y-1">
              {Object.entries(formatCategories).map(([category, formats]) => (
                <button
                  key={category}
                  onClick={() => setActiveTab(category)}
                  className={`w-full text-left p-2 rounded-lg text-sm transition-smooth capitalize ${
                    activeTab === category
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Format Options */}
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="space-y-6">
              {/* Preset Formats */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Format Types</h3>
                <div className="grid grid-cols-1 gap-2">
                  {formatCategories[activeTab]?.map((presetKey) => {
                    const preset = presetFormats[presetKey];
                    return (
                      <button
                        key={presetKey}
                        onClick={() => handlePresetSelect(presetKey)}
                        className={`flex items-center justify-between p-3 rounded-lg border text-left transition-smooth ${
                          formatOptions.type === preset.type
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-muted-foreground hover:bg-muted/50'
                        }`}
                      >
                        <div>
                          <div className="font-medium text-foreground">{preset.name}</div>
                          <div className="text-sm text-muted-foreground font-mono">
                            {preset.example}
                          </div>
                        </div>
                        {formatOptions.type === preset.type && (
                          <Icon name="Check" size={16} className="text-primary" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Format Options */}
              {(activeTab === 'number' || formatOptions.type === CellFormats.CURRENCY) && (
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-3">Options</h4>
                  <div className="space-y-4">
                    {/* Decimal Places */}
                    <div className="flex items-center justify-between">
                      <label className="text-sm text-muted-foreground">Decimal places</label>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setFormatOptions(prev => ({ 
                            ...prev, 
                            decimals: Math.max(0, prev.decimals - 1) 
                          }))}
                          iconName="Minus"
                          iconSize={12}
                        />
                        <span className="w-8 text-center text-sm">{formatOptions.decimals}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setFormatOptions(prev => ({ 
                            ...prev, 
                            decimals: Math.min(10, prev.decimals + 1) 
                          }))}
                          iconName="Plus"
                          iconSize={12}
                        />
                      </div>
                    </div>

                    {/* Thousands Separator */}
                    <div className="flex items-center justify-between">
                      <label className="text-sm text-muted-foreground">Use thousands separator</label>
                      <button
                        onClick={() => setFormatOptions(prev => ({ 
                          ...prev, 
                          thousandsSeparator: !prev.thousandsSeparator 
                        }))}
                        className={`w-12 h-6 rounded-full transition-smooth ${
                          formatOptions.thousandsSeparator 
                            ? 'bg-primary' 
                            : 'bg-gray-300'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded-full bg-white transition-transform ${
                          formatOptions.thousandsSeparator ? 'translate-x-6' : 'translate-x-1'
                        }`} />
                      </button>
                    </div>

                    {/* Currency */}
                    {formatOptions.type === CellFormats.CURRENCY && (
                      <div className="flex items-center justify-between">
                        <label className="text-sm text-muted-foreground">Currency</label>
                        <select
                          value={formatOptions.currency}
                          onChange={(e) => setFormatOptions(prev => ({ 
                            ...prev, 
                            currency: e.target.value 
                          }))}
                          className="px-3 py-1 border border-border rounded text-sm bg-background"
                        >
                          {Object.entries(CurrencySymbols).map(([code, symbol]) => (
                            <option key={code} value={code}>
                              {symbol} {code}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Negative Numbers */}
                    <div>
                      <label className="text-sm text-muted-foreground mb-2 block">Negative numbers</label>
                      <div className="space-y-2">
                        {[
                          { value: 'minus', label: '-1,234', example: '-1,234.56' },
                          { value: 'parentheses', label: '(1,234)', example: '(1,234.56)' },
                          { value: 'red', label: 'Red -1,234', example: '-1,234.56' }
                        ].map((option) => (
                          <button
                            key={option.value}
                            onClick={() => setFormatOptions(prev => ({ 
                              ...prev, 
                              negativeStyle: option.value 
                            }))}
                            className={`w-full p-2 rounded border text-left text-sm transition-smooth ${
                              formatOptions.negativeStyle === option.value
                                ? 'border-primary bg-primary/5'
                                : 'border-border hover:bg-muted/50'
                            }`}
                          >
                            <span className={option.value === 'red' ? 'text-destructive' : ''}>
                              {option.example}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Text Options */}
              {formatOptions.type === CellFormats.TEXT && (
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-3">Text Options</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm text-muted-foreground mb-2 block">Text case</label>
                      <select
                        value={formatOptions.textCase}
                        onChange={(e) => setFormatOptions(prev => ({ 
                          ...prev, 
                          textCase: e.target.value 
                        }))}
                        className="w-full px-3 py-2 border border-border rounded text-sm bg-background"
                      >
                        <option value="none">No change</option>
                        <option value="upper">UPPERCASE</option>
                        <option value="lower">lowercase</option>
                        <option value="title">Title Case</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-sm text-muted-foreground mb-2 block">Prefix</label>
                      <input
                        type="text"
                        value={formatOptions.prefix}
                        onChange={(e) => setFormatOptions(prev => ({ 
                          ...prev, 
                          prefix: e.target.value 
                        }))}
                        className="w-full px-3 py-2 border border-border rounded text-sm bg-background"
                        placeholder="Text before value"
                      />
                    </div>

                    <div>
                      <label className="text-sm text-muted-foreground mb-2 block">Suffix</label>
                      <input
                        type="text"
                        value={formatOptions.suffix}
                        onChange={(e) => setFormatOptions(prev => ({ 
                          ...prev, 
                          suffix: e.target.value 
                        }))}
                        className="w-full px-3 py-2 border border-border rounded text-sm bg-background"
                        placeholder="Text after value"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Preview */}
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-3">Preview</h4>
                <div className="p-4 bg-muted rounded-lg">
                  <div className="text-sm text-muted-foreground mb-1">Sample:</div>
                  <div className="font-mono text-lg text-foreground">
                    {getPreviewValue()}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-border">
          <div className="text-sm text-muted-foreground">
            Format will be applied to {selectedCells?.length || 0} cell{selectedCells?.length !== 1 ? 's' : ''}
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleApplyFormat}>
              Apply Format
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CellFormatPanel;