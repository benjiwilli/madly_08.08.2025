import React from 'react';
import { cn } from '../../../utils/cn';

export default function Progress({
  value = 0,
  className = '',
  color = 'primary',
  size = 'md',
  ariaLabel,
}) {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));

  const heightClass = {
    sm: 'h-1.5',
    md: 'h-2',
    lg: 'h-3',
  }[size] || 'h-2';

  const colorClass = {
    primary: 'bg-primary',
    success: 'bg-success',
    warning: 'bg-warning',
    destructive: 'bg-destructive',
    info: 'bg-info',
    muted: 'bg-muted-foreground',
  }[color] || 'bg-primary';

  return (
    <div
      className={cn('w-full rounded-full bg-muted/60', heightClass, className)}
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
    >
      <div
        className={cn('rounded-full transition-[width] duration-300 ease-out', heightClass, colorClass)}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}


