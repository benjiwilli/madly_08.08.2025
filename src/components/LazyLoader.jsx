import React, { Suspense } from 'react';
import { Loader2 } from 'lucide-react';

const LazyLoader = ({ children, fallback }) => {
  const defaultFallback = (
    <div className="flex items-center justify-center py-8">
      <Loader2 className="h-5 w-5 animate-spin text-primary" />
    </div>
  );

  return (
    <Suspense fallback={fallback || defaultFallback}>
      {children}
    </Suspense>
  );
};

export default LazyLoader;