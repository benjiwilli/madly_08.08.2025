import React from 'react';
import { Shield, ShieldAlert, ShieldCheck, Eye, EyeOff, Lock } from 'lucide-react';

const DATA_CLASSIFICATIONS = {
  public: {
    label: 'Public',
    color: 'bg-green-100 text-green-800 border-green-200',
    icon: ShieldCheck,
    description: 'Public information'
  },
  internal: {
    label: 'Internal',
    color: 'bg-blue-100 text-blue-800 border-blue-200',
    icon: Shield,
    description: 'Internal use only'
  },
  confidential: {
    label: 'Confidential',
    color: 'bg-orange-100 text-orange-800 border-orange-200',
    icon: Eye,
    description: 'Confidential business information'
  },
  restricted: {
    label: 'Restricted',
    color: 'bg-red-100 text-red-800 border-red-200',
    icon: ShieldAlert,
    description: 'Restricted financial data'
  },
  secret: {
    label: 'Secret',
    color: 'bg-purple-100 text-purple-800 border-purple-200',
    icon: Lock,
    description: 'Highly sensitive deal information'
  }
};

const DataClassificationBadge = ({ 
  classification = 'internal', 
  size = 'sm',
  showIcon = true,
  showTooltip = true,
  className = ''
}) => {
  const config = DATA_CLASSIFICATIONS[classification];
  const IconComponent = config.icon;
  
  const sizeClasses = {
    xs: 'px-1.5 py-0.5 text-xs',
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base'
  };

  const iconSizes = {
    xs: 'h-3 w-3',
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5'
  };

  return (
    <div className="relative inline-block group">
      <span 
        className={`
          inline-flex items-center font-medium rounded-full border
          ${config.color}
          ${sizeClasses[size]}
          ${className}
        `}
      >
        {showIcon && (
          <IconComponent className={`${iconSizes[size]} mr-1`} />
        )}
        {config.label}
      </span>
      
      {showTooltip && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 
                      opacity-0 group-hover:opacity-100 transition-opacity duration-200
                      bg-gray-900 text-white text-xs rounded py-1 px-2 whitespace-nowrap
                      pointer-events-none z-10">
          {config.description}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 
                        border-4 border-transparent border-t-gray-900"></div>
        </div>
      )}
    </div>
  );
};

export const DataClassificationHeader = ({ classification, title, children }) => {
  return (
    <div className="flex items-center justify-between mb-4 p-3 bg-gray-50 rounded-lg border">
      <div className="flex items-center space-x-3">
        <h3 className="font-medium text-gray-900">{title}</h3>
        <DataClassificationBadge classification={classification} />
      </div>
      {children}
    </div>
  );
};

export default DataClassificationBadge;