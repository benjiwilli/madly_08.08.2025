import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

/**
 * Wrapper to standardize widget loading, error, and empty states.
 * Usage:
 * <WidgetContainer title="KPI Overview" queryStatus={status} onRetry={refetch}>
 *   {data ? <Chart data={data}/> : null}
 * </WidgetContainer>
 */
export default function WidgetContainer({ title, subtitle, queryStatus, onRetry, children, footer, actions }) {
  const { isLoading, isError, error, isFetching, isSuccess } = normalize(queryStatus);

  return (
    <section className="bg-card border border-border rounded-xl shadow-sm p-4 flex flex-col min-h-[220px]">
      <header className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold text-card-foreground">{title}</h3>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">{actions}</div>
      </header>

      <div className="flex-1 relative">
        {isLoading && (
          <div className="animate-pulse space-y-3">
            <div className="h-4 w-1/3 bg-muted rounded" />
            <div className="h-40 bg-muted rounded" />
          </div>
        )}

        {isError && (
          <div className="flex flex-col items-center justify-center text-center gap-2 py-8">
            <AlertTriangle className="w-5 h-5 text-destructive" />
            <p className="text-sm text-muted-foreground">{humanizeError(error)}</p>
            {onRetry && (
              <button
                className="inline-flex items-center gap-2 text-sm px-3 py-2 rounded-md border border-border hover:bg-muted"
                onClick={onRetry}
              >
                <RefreshCw className="w-4 h-4" /> Retry
              </button>
            )}
          </div>
        )}

        {isSuccess && children}
      </div>

      {footer && <div className="mt-3 pt-3 border-t border-border text-xs text-muted-foreground">{footer}</div>}

      {isFetching && !isLoading && (
        <div className="absolute top-3 right-3 text-[10px] text-muted-foreground">Updating…</div>
      )}
    </section>
  );
}

function normalize(status) {
  if (!status) return { isLoading: false, isError: false, error: null, isFetching: false, isSuccess: true };
  // Support TanStack Query result-like or simple flags
  if (typeof status === 'object') return status;
  return { isLoading: !!status, isError: false, error: null, isFetching: false, isSuccess: !status };
}

function humanizeError(error) {
  if (!error) return 'Something went wrong.';
  if (typeof error === 'string') return error;
  return error.message || 'Something went wrong.';
}
