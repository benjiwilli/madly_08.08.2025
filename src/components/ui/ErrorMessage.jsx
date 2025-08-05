import React from 'react';
import Icon from '../AppIcon';
import Button from './Button';

const ErrorMessage = ({ 
  title = 'Something went wrong',
  message = 'An unexpected error occurred. Please try again.',
  onRetry,
  onDismiss,
  variant = 'default',
  className = ''
}) => {
  const variantClasses = {
    default: 'bg-destructive/10 border-destructive/20 text-destructive',
    warning: 'bg-warning/10 border-warning/20 text-warning',
    info: 'bg-blue-50 border-blue-200 text-blue-800'
  };

  const iconMap = {
    default: 'AlertCircle',
    warning: 'AlertTriangle',
    info: 'Info'
  };

  return (
    <div className={`rounded-lg border p-4 ${variantClasses[variant]} ${className}`}>
      <div className="flex items-start space-x-3">
        <Icon name={iconMap[variant]} size={20} className="flex-shrink-0 mt-0.5" />
        
        <div className="flex-1 min-w-0">
          <h3 className="font-medium mb-1">{title}</h3>
          <p className="text-sm opacity-90">{message}</p>
          
          {(onRetry || onDismiss) && (
            <div className="flex items-center space-x-2 mt-3">
              {onRetry && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onRetry}
                  iconName="RefreshCw"
                  iconPosition="left"
                  iconSize={14}
                >
                  Try Again
                </Button>
              )}
              {onDismiss && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onDismiss}
                  iconName="X"
                  iconSize={14}
                >
                  Dismiss
                </Button>
              )}
            </div>
          )}
        </div>
        
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="text-current hover:opacity-70 transition-opacity"
          >
            <Icon name="X" size={16} />
          </button>
        )}
      </div>
    </div>
  );
};

export default ErrorMessage;