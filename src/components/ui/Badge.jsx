import React from "react";

export function Badge({ 
  children, 
  className = "", 
  variant = "default", 
  ...props 
}) {
  const variants = {
    default: "bg-secondary text-secondary-foreground",
    secondary: "bg-secondary/30 text-secondary-foreground",
    outline: "border border-border bg-transparent text-foreground",
    destructive: "bg-destructive/15 text-destructive",
    success: "bg-success/15 text-success",
    warning: "bg-warning/15 text-warning",
  };
  
  const classes = [
    "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
    variants[variant] || variants.default,
    className
  ].filter(Boolean).join(" ");
  
  return (
    <span className={classes} {...props}>
      {children}
    </span>
  );
}
