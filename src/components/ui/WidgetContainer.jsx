import React from 'react';
import Button from './Button.jsx';

/**
 * WidgetContainer
 * - Accepts react-query result or explicit flags
 * - Renders loading, error with retry, empty, updating banners
 */
export default function WidgetContainer({
  title,
  query, // result from useQuery or compatible shape
  isLoading: loadingProp,
  isError: errorProp,
  error: errorObj,
  isFetching: fetchingProp,
  isEmpty, // boolean or function(data) => boolean
  onRetry,
  footer,
  children,
}) {
  const isLoading = query ? query.isLoading : !!loadingProp;
  const isError = query ? query.isError : !!errorProp;
  const error = query ? query.error : errorObj;
  const isFetching = query ? query.isFetching : !!fetchingProp;
  const data = query ? query.data : undefined;
  const empty = typeof isEmpty === 'function' ? isEmpty(data) : !!isEmpty;

  return (
    <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
      <div className="px-4 py-3 border-b border-border flex items-center justify-between">
        <h3 className="text-sm font-medium text-card-foreground">{title}</h3>
        {isFetching && !isLoading && (
          <span className="text-xs text-muted-foreground">Updating…</span>
        )}
      </div>

      <div className="p-4">
        {isLoading ? (
          <div className="text-sm text-muted-foreground">Loading…</div>
        ) : isError ? (
          <div className="flex items-start justify-between gap-3">
            <div className="text-sm text-destructive">
              {error?.message || 'Something went wrong.'}
            </div>
            {onRetry && (
              <Button size="sm" variant="outline" onClick={onRetry}>Retry</Button>
            )}
          </div>
        ) : empty ? (
          <div className="text-sm text-muted-foreground">No data to display.</div>
        ) : (
          children
        )}
      </div>

      {footer && (
        <div className="px-4 py-2 border-t border-border bg-muted/30 text-xs text-muted-foreground">
          {footer}
        </div>
      )}
    </div>
  );
}
