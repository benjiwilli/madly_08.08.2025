import React from 'react';
import { cn } from '../../utils/cn';

const Textarea = React.forwardRef(({ 
  className, 
  variant = "default",
  size = "default",
  ...props 
}, ref) => {
  const baseClasses = "flex w-full rounded-md border border-border bg-background text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";
  
  const variants = {
    default: "border-border",
    error: "border-destructive focus-visible:ring-destructive",
    success: "border-green-500 focus-visible:ring-green-500"
  };
  
  const sizes = {
    sm: "px-3 py-2 text-sm",
    default: "px-3 py-2",
    lg: "px-4 py-3 text-lg"
  };

  return (
    <textarea
      className={cn(
        baseClasses,
        variants[variant],
        sizes[size],
        className
      )}
      ref={ref}
      {...props}
    />
  );
});

Textarea.displayName = "Textarea";

export { Textarea }; 