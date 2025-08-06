/**
 * Accessible Button component.
 * Falls back to shim export when needed across the app, but provides
 * a local, higher-contrast, a11y-friendly default implementation.
 */
import React from "react";

/**
 * Props:
 * - variant: "primary" | "secondary" | "ghost"
 * - size: "xs" | "sm" | "md" | "lg"
 * - aria-label or children text is required for accessibility
 * - type defaults to "button" to avoid accidental form submit
 */
export default function Button({
  className = "",
  children,
  "aria-label": ariaLabel,
  title,
  type = "button",
  variant = "primary",
  size = "xs",
  disabled = false,
  ...props
}) {
  const base =
    "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";
  // Higher-contrast defaults for light theme; dark theme handled by tokens
  const variants = {
    primary:
      "bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-primary ring-offset-background",
    secondary:
      "bg-secondary text-secondary-foreground hover:bg-secondary/80 focus-visible:ring-secondary ring-offset-background",
    ghost:
      "bg-transparent text-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-accent ring-offset-background",
    outline:
      "border border-border bg-transparent hover:bg-accent hover:text-accent-foreground focus-visible:ring-accent ring-offset-background",
  };
  const sizes = {
    xs: "h-8 px-3 text-xs",
    sm: "h-9 px-3 text-sm",
    md: "h-10 px-4 text-sm",
    lg: "h-11 px-5 text-base",
  };

  // Require accessible name if no visible text
  const hasText = React.Children.toArray(children).some(
    (c) => typeof c === "string" && c.trim().length > 0
  );
  const computedAriaLabel = ariaLabel || (!hasText ? title : undefined);

  return (
    <button
      type={type}
      aria-label={computedAriaLabel}
      className={[base, variants[variant] || variants.primary, sizes[size] || sizes.xs, className]
        .filter(Boolean)
        .join(" ")}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
