import React, { useMemo } from 'react';
import PropTypes from 'prop-types';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

const Field = ({ label, value, onChange, type = 'number', step = '0.1', suffix }) => (
  <div className="flex items-center justify-between gap-3">
    <label className="text-sm text-muted-foreground flex-1">{label}</label>
    <div className="flex items-center gap-2">
      <input
        type={type}
        step={step}
        className="w-28 px-2 py-1 rounded border border-border bg-background text-foreground text-sm"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
      />
      {suffix ? <span className="text-xs text-muted-foreground">{suffix}</span> : null}
    </div>
  </div>
);

Field.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  onChange: PropTypes.func.isRequired,
  type: PropTypes.string,
  step: PropTypes.string,
  suffix: PropTypes.string
};

export default function AssumptionsPanel({ assumptions, onChange, onApplyToGrid, onReset }) {
  const normalized = useMemo(() => ({
    wacc: assumptions?.wacc ?? 10,
    revenueGrowth: assumptions?.revenueGrowth ?? 12,
    ebitdaMargin: assumptions?.ebitdaMargin ?? 20,
    exitMultiple: assumptions?.exitMultiple ?? 8.5,
    taxRate: assumptions?.taxRate ?? 25,
    workingCapitalPct: assumptions?.workingCapitalPct ?? 5
  }), [assumptions]);

  return (
    <div className="w-full lg:w-72 xl:w-80 border border-border rounded-xl bg-card p-3 lg:p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon name="SlidersHorizontal" size={16} />
          <h3 className="font-semibold">Assumptions</h3>
        </div>
        <Button size="sm" variant="ghost" onClick={onReset}>
          Reset
        </Button>
      </div>

      <div className="space-y-3">
        <Field
          label="WACC"
          value={normalized.wacc}
          suffix="%"
          onChange={(v) => onChange({ ...normalized, wacc: Number(v) })}
        />
        <Field
          label="Revenue growth"
          value={normalized.revenueGrowth}
          suffix="%"
          onChange={(v) => onChange({ ...normalized, revenueGrowth: Number(v) })}
        />
        <Field
          label="EBITDA margin"
          value={normalized.ebitdaMargin}
          suffix="%"
          onChange={(v) => onChange({ ...normalized, ebitdaMargin: Number(v) })}
        />
        <Field
          label="Exit multiple"
          value={normalized.exitMultiple}
          step="0.1"
          onChange={(v) => onChange({ ...normalized, exitMultiple: Number(v) })}
        />
        <Field
          label="Tax rate"
          value={normalized.taxRate}
          suffix="%"
          onChange={(v) => onChange({ ...normalized, taxRate: Number(v) })}
        />
        <Field
          label="Working capital"
          value={normalized.workingCapitalPct}
          suffix="% of sales"
          onChange={(v) => onChange({ ...normalized, workingCapitalPct: Number(v) })}
        />
      </div>

      <div className="pt-2">
        <Button onClick={() => onApplyToGrid(normalized)} className="w-full" iconName="CheckCircle">
          Apply to Sheet (Named Ranges)
        </Button>
      </div>

      <div className="text-xs text-muted-foreground mt-1">
        Tip: Use names in formulas, e.g. =EBITDA_MARGIN * Revenue, =XNPV(WACC, cashflows, dates)
      </div>
    </div>
  );
}

AssumptionsPanel.propTypes = {
  assumptions: PropTypes.object,
  onChange: PropTypes.func.isRequired,
  onApplyToGrid: PropTypes.func.isRequired,
  onReset: PropTypes.func.isRequired
};
