import React from "react";
import { cn } from "../../utils/cn";

export function Card({ className = "", children, variant = "default", ...props }) {
  const variants = {
    default: "bg-card border border-border rounded-xl shadow-sm",
    elevated: "surface-elevated rounded-xl border border-border/50",
    floating: "surface-floating rounded-2xl border border-border/30",
    ghost: "bg-transparent border-0"
  };
  
  return (
    <div 
      className={cn(variants[variant], className)} 
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className = "", children, ...props }) {
  return (
    <div 
      className={cn("padding-rhythm-md border-b border-border/50", className)} 
      {...props}
    >
      {children}
    </div>
  );
}

export function CardTitle({ className = "", children, size = "default", ...props }) {
  const sizes = {
    sm: "text-sm font-semibold",
    default: "text-base font-semibold",
    lg: "text-lg font-semibold"
  };
  
  return (
    <h3 
      className={cn(sizes[size], "text-foreground", className)} 
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardContent({ className = "", children, ...props }) {
  return (
    <div 
      className={cn("padding-rhythm-md", className)} 
      {...props}
    >
      {children}
    </div>
  );
}

export function CardFooter({ className = "", children, ...props }) {
  return (
    <div 
      className={cn("padding-rhythm-md border-t border-border/50", className)} 
      {...props}
    >
      {children}
    </div>
  );
}