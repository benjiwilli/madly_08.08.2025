import React from 'react';
import { cn } from '../../utils/cn';

const Card = React.forwardRef(({ className, variant = "default", ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-lg border border-border bg-card text-card-foreground transition-all duration-200",
      {
        "shadow-sm hover:shadow-md": variant === "default",
        "shadow-md hover:shadow-lg": variant === "elevated",
        "shadow-none border-dashed": variant === "outline",
        "shadow-none border-0 bg-transparent": variant === "ghost",
      },
      className
    )}
    {...props}
  />
));
Card.displayName = "Card";

const CardHeader = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-2 p-6 pb-4", className)}
    {...props}
  />
));
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef(({ as: Tag = "h2", className, size = "default", children, ...props }, ref) => {
  // Ensure accessibility compliance by providing fallback content
  const titleContent = children || props['aria-label'] || 'Card title';
  
  return (
    <Tag
      ref={ref}
      className={cn(
        "font-semibold leading-tight tracking-tight",
        {
          "text-lg": size === "sm",
          "text-xl": size === "default", 
          "text-2xl": size === "lg",
          "text-3xl": size === "xl",
        },
        className
      )}
      {...props}
    >
      {titleContent}
    </Tag>
  );
});
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-muted-foreground leading-relaxed", className)}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef(({ className, noPadding = false, ...props }, ref) => (
  <div 
    ref={ref} 
    className={cn(
      noPadding ? "" : "p-6 pt-0", 
      className
    )} 
    {...props} 
  />
));
CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center gap-3 p-6 pt-4", className)}
    {...props}
  />
));
CardFooter.displayName = "CardFooter";

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent };
