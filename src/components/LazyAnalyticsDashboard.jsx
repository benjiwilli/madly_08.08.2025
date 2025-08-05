import React, { Suspense } from 'react';
import LoadingSpinner from './ui/LoadingSpinner';
import ErrorBoundary from './ErrorBoundary';

// Lazy load the heavy analytics dashboard
const InteractiveAnalyticsDashboard = React.lazy(() => 
  import('./analytics/InteractiveAnalyticsDashboard')
);

/**
 * Lazy wrapper for analytics dashboard to reduce initial bundle size
 * Provides loading states and error boundaries for better UX
 */
export default function LazyAnalyticsDashboard(props) {
  return (
    <ErrorBoundary>
      <Suspense 
        fallback={
          <div className="flex items-center justify-center min-h-[400px]">
            <LoadingSpinner 
              size="lg" 
              text="Loading analytics dashboard..." 
            />
          </div>
        }
      >
        <InteractiveAnalyticsDashboard {...props} />
      </Suspense>
    </ErrorBoundary>
  );
}
