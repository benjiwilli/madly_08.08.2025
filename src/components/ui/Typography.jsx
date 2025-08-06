import React from "react";
import { cn } from "../../utils/cn";

export function H1({ className = "", children, ...props }) {
  return (
    <h1 
      className={cn("text-3xl font-bold text-foreground", className)} 
      {...props}
    >
      {children}
    </h1>
  );
}

export function H2({ className = "", children, ...props }) {
  return (
    <h2 
      className={cn("text-2xl font-semibold text-foreground", className)} 
      {...props}
    >
      {children}
    </h2>
  );
}

export function H3({ className = "", children, ...props }) {
  return (
    <h3 
      className={cn("text-lg font-medium text-foreground", className)} 
      {...props}
    >
      {children}
    </h3>
  );
}

export function H4({ className = "", children, ...props }) {
  return (
    <h4 
      className={cn("text-base font-medium text-foreground", className)} 
      {...props}
    >
      {children}
    </h4>
  );
}

export function Body({ className = "", children, size = "default", ...props }) {
  const sizes = {
    sm: "text-sm",
    default: "text-base",
    lg: "text-lg"
  };
  
  return (
    <p 
      className={cn(sizes[size], "text-foreground", className)} 
      {...props}
    >
      {children}
    </p>
  );
}

export function Caption({ className = "", children, ...props }) {
  return (
    <p 
      className={cn("text-xs text-muted-foreground", className)} 
      {...props}
    >
      {children}
    </p>
  );
}

export function Label({ className = "", children, ...props }) {
  return (
    <label 
      className={cn("text-sm font-medium text-foreground", className)} 
      {...props}
    >
      {children}
    </label>
  );
}

export function Muted({ className = "", children, size = "default", ...props }) {
  const sizes = {
    xs: "text-xs",
    sm: "text-sm", 
    default: "text-base"
  };
  
  return (
    <span 
      className={cn(sizes[size], "text-muted-foreground", className)} 
      {...props}
    >
      {children}
    </span>
  );
}