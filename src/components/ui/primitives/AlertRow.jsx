import React from 'react';
import { cn } from '../../../utils/cn';

export default function AlertRow({
  color = 'warning', // 'success' | 'warning' | 'destructive' | 'info'
  title,
  meta,
  trailing,
  className = '',
  ...props
}) {
  const colorClass = {
    success: 'bg-success/20',
    warning: 'bg-warning/20',
    destructive: 'bg-destructive/20',
    info: 'bg-info/20',
  }[color] || 'bg-muted';

  return (
    <div className={cn('relative flex items-center justify-between rounded-md', 'px-3 py-2', className)} {...props}>
      <div className={cn('absolute left-0 top-0 bottom-0 w-1 rounded-l-md', colorClass)} aria-hidden />
      <div className="pl-3 flex-1 min-w-0">
        <div className="text-sm font-medium text-foreground truncate">{title}</div>
        {meta ? <div className="text-xs text-muted-foreground truncate">{meta}</div> : null}
      </div>
      {trailing ? <div className="ml-3 shrink-0">{trailing}</div> : null}
    </div>
  );
}


