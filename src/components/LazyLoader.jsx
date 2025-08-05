import React, { Suspense } from 'react';
import { Loader2 } from 'lucide-react';

const LazyLoader = ({ children, fallback }) => {
  const defaultFallback = (
    <div className="flex items-center justify-center min-h-[200px]">
      <div className="flex items-center space-x-2">
        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
        <span className="text-gray-600">Loading...</span>
      </div>
    </div>
  );

  return (
    <Suspense fallback={fallback || defaultFallback}>
      {children}
    </Suspense>
  );
};

export default LazyLoader;