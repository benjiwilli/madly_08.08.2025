import React from "react";
import PropTypes from 'prop-types';
import Icon from "../../../components/AppIcon";
import Button from "../../../components/ui/Button";
import Select from "../../../components/ui/Select";

/**
 * ScenarioToolbar
 * Controls for scenario assumptions that drive KPI recomputation in the comparison grid.
 * Props:
 *  - scenario: { currency, discountRate, riskTier, timeframe, normalization }
 *  - onChange: (partial) => void
 *  - onReset: () => void
 */
export default function ScenarioToolbar({ scenario, onChange, onReset }) {
  const currencyOptions = [
    { value: "USD", label: "USD $" },
    { value: "CAD", label: "CAD $" },
    { value: "EUR", label: "EUR €" }
  ];

  const timeframeOptions = [
    { value: "TTM", label: "TTM" },
    { value: "FY", label: "FY" },
    { value: "L3Y", label: "Last 3Y Avg" }
  ];

  const riskTierOptions = [
    { value: "low", label: "Low Risk" },
    { value: "medium", label: "Medium Risk" },
    { value: "high", label: "High Risk" }
  ];

  return (
    <div className="bg-card border border-border rounded-lg p-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <Icon name="DollarSign" size={16} className="text-muted-foreground" aria-hidden="true" />
          <Select
            options={currencyOptions}
            value={scenario.currency}
            onChange={(v) => onChange({ currency: v })}
            className="w-28"
            aria-label="Select currency for analysis"
            id="currency-select"
          />
        </div>

        <div className="flex items-center gap-2">
          <Icon name="Clock" size={16} className="text-muted-foreground" aria-hidden="true" />
          <Select
            options={timeframeOptions}
            value={scenario.timeframe}
            onChange={(v) => onChange({ timeframe: v })}
            className="w-36"
            aria-label="Select timeframe for analysis"
            id="timeframe-select"
          />
        </div>

        <div className="flex items-center gap-2">
          <Icon name="Shield" size={16} className="text-muted-foreground" aria-hidden="true" />
          <Select
            options={riskTierOptions}
            value={scenario.riskTier}
            onChange={(v) => onChange({ riskTier: v })}
            className="w-36"
            aria-label="Select risk tier for analysis"
            id="risk-tier-select"
          />
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="discount-rate-input" className="text-xs text-muted-foreground">Discount Rate</label>
          <input
            id="discount-rate-input"
            type="number"
            step="0.5"
            min="0"
            max="50"
            value={scenario.discountRate}
            onChange={(e) => onChange({ discountRate: Number(e.target.value) })}
            className="w-20 border rounded px-2 py-1 text-sm bg-background"
            aria-label="Discount rate percentage"
            aria-describedby="discount-rate-suffix"
          />
          <span id="discount-rate-suffix" className="text-xs text-muted-foreground">%</span>
        </div>

        <label className="inline-flex items-center gap-2 ml-auto">
          <input
            type="checkbox"
            checked={!!scenario.normalization}
            onChange={(e) => onChange({ normalization: e.target.checked })}
            className="accent-primary"
            aria-describedby="normalization-description"
          />
          <span id="normalization-description" className="text-xs text-muted-foreground">Normalize to per-location</span>
        </label>

        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onReset} 
          iconName="RotateCcw" 
          iconPosition="left" 
          iconSize={14}
          aria-label="Reset scenario settings to default values"
        >
          Reset
        </Button>
      </div>
    </div>
  );
}

ScenarioToolbar.propTypes = {
  scenario: PropTypes.shape({
    currency: PropTypes.string,
    timeframe: PropTypes.string,
    riskTier: PropTypes.string,
    discountRate: PropTypes.number,
    normalization: PropTypes.bool
  }).isRequired,
  onChange: PropTypes.func.isRequired,
  onReset: PropTypes.func.isRequired
};
