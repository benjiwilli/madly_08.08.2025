import React from 'react';
import { cn } from '../../utils/cn';
import { Loader2, Clock, CheckCircle, AlertCircle } from 'lucide-react';

// Skeleton Components
export const Skeleton = ({ className, ...props }) => (
  <div
    className={cn("animate-pulse rounded-md bg-muted", className)}
    {...props}
  />
);

export const SkeletonText = ({ lines = 1, className, ...props }) => (
  <div className={cn("space-y-2", className)} {...props}>
    {Array.from({ length: lines }).map((_, i) => (
      <Skeleton key={i} className="h-4 w-full" />
    ))}
  </div>
);

export const SkeletonCard = ({ className, ...props }) => (
  <div className={cn("card p-6 space-y-4", className)} {...props}>
    <div className="flex items-center space-x-4">
      <Skeleton className="h-12 w-12 rounded-full" />
      <div className="space-y-2 flex-1">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
    <SkeletonText lines={3} />
  </div>
);

export const SkeletonTable = ({ rows = 5, columns = 4, className, ...props }) => (
  <div className={cn("space-y-3", className)} {...props}>
    {/* Header */}
    <div className="flex space-x-4">
      {Array.from({ length: columns }).map((_, i) => (
        <Skeleton key={i} className="h-4 flex-1" />
      ))}
    </div>
    {/* Rows */}
    {Array.from({ length: rows }).map((_, rowIndex) => (
      <div key={rowIndex} className="flex space-x-4">
        {Array.from({ length: columns }).map((_, colIndex) => (
          <Skeleton key={colIndex} className="h-4 flex-1" />
        ))}
      </div>
    ))}
  </div>
);

// Loading Spinner Components
export const LoadingSpinner = ({ 
  size = "default", 
  className, 
  text = "Loading...",
  showText = false,
  ...props 
}) => {
  const sizeClasses = {
    sm: "w-4 h-4",
    default: "w-6 h-6",
    lg: "w-8 h-8",
    xl: "w-12 h-12"
  };

  return (
    <div className={cn("flex items-center justify-center", className)} {...props}>
      <Loader2 className={cn("animate-spin text-primary", sizeClasses[size])} />
      {showText && text && (
        <span className="ml-2 text-sm text-muted-foreground">{text}</span>
      )}
    </div>
  );
};

export const LoadingOverlay = ({ 
  isLoading, 
  children, 
  text = "Loading...",
  className,
  ...props 
}) => {
  if (!isLoading) return children;

  return (
    <div className={cn("relative", className)} {...props}>
      {children}
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-2 text-sm text-muted-foreground">{text}</p>
        </div>
      </div>
    </div>
  );
};

// Progress Components
export const ProgressBar = ({ 
  progress = 0, 
  max = 100, 
  size = "default",
  showLabel = true,
  className,
  ...props 
}) => {
  const percentage = Math.min(Math.max((progress / max) * 100, 0), 100);
  
  const sizeClasses = {
    sm: "h-1",
    default: "h-2",
    lg: "h-3"
  };

  return (
    <div className={cn("w-full", className)} {...props}>
      {showLabel && (
        <div className="flex justify-between text-sm text-muted-foreground mb-1">
          <span>Progress</span>
          <span>{Math.round(percentage)}%</span>
        </div>
      )}
      <div className={cn("w-full bg-muted rounded-full overflow-hidden", sizeClasses[size])}>
        <div 
          className="h-full bg-primary transition-all duration-300 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

export const CircularProgress = ({ 
  progress = 0, 
  size = "default",
  strokeWidth = 2,
  showLabel = true,
  className,
  ...props 
}) => {
  const percentage = Math.min(Math.max(progress, 0), 100);
  
  const sizeClasses = {
    sm: "w-8 h-8",
    default: "w-12 h-12",
    lg: "w-16 h-16",
    xl: "w-24 h-24"
  };

  const radius = {
    sm: 12,
    default: 18,
    lg: 24,
    xl: 36
  }[size];

  const circumference = 2 * Math.PI * radius;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)} {...props}>
      <svg className={cn("transform -rotate-90", sizeClasses[size])}>
        <circle
          cx={radius + strokeWidth}
          cy={radius + strokeWidth}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="transparent"
          className="text-muted"
        />
        <circle
          cx={radius + strokeWidth}
          cy={radius + strokeWidth}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="transparent"
          className="text-primary transition-all duration-300 ease-out"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
        />
      </svg>
      {showLabel && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-medium text-foreground">
            {Math.round(percentage)}%
          </span>
        </div>
      )}
    </div>
  );
};

// Status Components
export const StatusIndicator = ({ 
  status = "loading", 
  size = "default",
  showText = false,
  className,
  ...props 
}) => {
  const statusConfig = {
    loading: {
      icon: Loader2,
      color: "text-primary",
      bgColor: "bg-primary/10",
      text: "Loading"
    },
    success: {
      icon: CheckCircle,
      color: "text-success",
      bgColor: "bg-success/10",
      text: "Success"
    },
    error: {
      icon: AlertCircle,
      color: "text-destructive",
      bgColor: "bg-destructive/10",
      text: "Error"
    },
    pending: {
      icon: Clock,
      color: "text-warning",
      bgColor: "bg-warning/10",
      text: "Pending"
    }
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  const sizeClasses = {
    sm: "w-4 h-4",
    default: "w-5 h-5",
    lg: "w-6 h-6"
  };

  return (
    <div className={cn("flex items-center space-x-2", className)} {...props}>
      <div className={cn("p-1 rounded-full", config.bgColor)}>
        <Icon className={cn("animate-spin", config.color, sizeClasses[size])} />
      </div>
      {showText && (
        <span className="text-sm text-muted-foreground">{config.text}</span>
      )}
    </div>
  );
};

// Page Loading Component
export const PageLoader = ({ 
  text = "Loading page...",
  showProgress = false,
  progress = 0,
  className,
  ...props 
}) => (
  <div className={cn("min-h-screen flex items-center justify-center", className)} {...props}>
    <div className="text-center space-y-4">
      <LoadingSpinner size="xl" />
      <div className="space-y-2">
        <h3 className="text-lg font-medium text-foreground">{text}</h3>
        {showProgress && (
          <ProgressBar progress={progress} className="w-64" />
        )}
      </div>
    </div>
  </div>
);

// Content Loading Component
export const ContentLoader = ({ 
  type = "card",
  count = 1,
  className,
  ...props 
}) => {
  const loaders = {
    card: SkeletonCard,
    text: SkeletonText,
    table: SkeletonTable
  };

  const LoaderComponent = loaders[type];

  return (
    <div className={cn("space-y-4", className)} {...props}>
      {Array.from({ length: count }).map((_, i) => (
        <LoaderComponent key={i} />
      ))}
    </div>
  );
};