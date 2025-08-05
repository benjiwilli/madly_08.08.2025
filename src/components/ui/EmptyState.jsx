import React from 'react';
import Icon from '../AppIcon';
import Button from './Button';

const EmptyState = ({
  icon = 'FileX',
  title = 'No data available',
  description = 'There is no data to display at the moment.',
  actionLabel,
  onAction,
  className = ''
}) => {
  return (
    <div className={`text-center py-12 ${className}`}>
      <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
        <Icon name={icon} size={32} className="text-muted-foreground" />
      </div>
      
      <h3 className="text-lg font-medium text-foreground mb-2">{title}</h3>
      <p className="text-muted-foreground mb-6 max-w-md mx-auto">{description}</p>
      
      {actionLabel && onAction && (
        <Button
          variant="default"
          onClick={onAction}
          iconName="Plus"
          iconPosition="left"
          iconSize={16}
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;