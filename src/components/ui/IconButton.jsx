import React from 'react';
import { cn } from '../../utils/cn';

/**
 * Reusable icon button component with proper hit areas and accessibility
 */
function IconButton({
  icon: Icon,
  onClick,
  label,
  badge,
  className,
  variant = 'ghost',
  size = 'default',
  disabled = false,
  ...props
}) {
  const variants = {
    ghost: 'hover:bg-gray-100 dark:hover:bg-gray-800',
    outline: 'border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
  };

  const sizes = {
    sm: 'h-8 w-8',
    default: 'h-10 w-10',
    lg: 'h-12 w-12'
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={cn(
        'relative inline-flex items-center justify-center rounded-lg transition-colors',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      <Icon className="h-5 w-5 text-gray-600 dark:text-gray-300" />
      {badge && (
        <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
          {badge}
        </span>
      )}
    </button>
  );
}

export default IconButton;
export { IconButton };
