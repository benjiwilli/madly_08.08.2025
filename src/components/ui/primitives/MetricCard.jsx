import React from 'react';
import { cn } from '../../../utils/cn';

export default function MetricCard({
  label,
  value,
  delta,
  deltaAriaLabel,
  hint,
  className = '',
}) {
  const deltaNumber = typeof delta === 'number' ? delta : null;
  const sign = deltaNumber != null ? (deltaNumber > 0 ? '+' : deltaNumber < 0 ? '' : '') : '';
  const deltaText = deltaNumber != null ? `${sign}${deltaNumber.toFixed(1)}%` : delta;
  const deltaColor = deltaNumber != null ? (deltaNumber >= 0 ? 'text-success bg-success/10' : 'text-destructive bg-destructive/10') : 'text-muted-foreground bg-muted';

  return (
    <div className={cn('surface rounded-xl p-4 md:p-6', className)}>
      <div className="text-xs text-muted-foreground mb-1" aria-hidden>
        {label}
      </div>
      <div className="flex items-baseline justify-between">
        <div className="text-2xl md:text-3xl font-semibold text-foreground">{value}</div>
        {deltaText ? (
          <span
            className={cn('text-xs px-2 py-0.5 rounded-full font-medium', deltaColor)}
            aria-label={deltaAriaLabel || `Change ${deltaText}`}
          >
            {deltaText}
          </span>
        ) : null}
      </div>
      {hint ? <div className="text-xs text-muted-foreground mt-2">{hint}</div> : null}
    </div>
  );
}


