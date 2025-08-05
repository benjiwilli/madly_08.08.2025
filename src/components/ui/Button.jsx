import React, { forwardRef } from 'react';
/** TODO(TypeScript): This component will be migrated to .tsx.
 *  - We'll add typed props and forwardRef generics.
 *  - Keeping runtime behavior identical during migration.
 */
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "../../utils/cn";
import Icon from '../AppIcon';

/** Note: Types added in JSDoc to ease future .tsx conversion. */
const buttonVariants = cva(
  // Base: refined minimalist design with perfect spacing and subtle interactions
  "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 ease-out focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 gap-2",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm hover:shadow-md",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-border",
        outline: "border border-input bg-background hover:bg-secondary hover:border-border/60",
        ghost: "hover:bg-secondary/60 text-foreground",
        link: "text-primary underline-offset-4 hover:underline p-0 h-auto",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-sm hover:shadow-md",
      },
      size: {
        xs: "h-7 px-2 text-xs rounded-md gap-1",
        sm: "h-8 px-3 text-xs gap-1.5",
        default: "h-10 px-4 text-sm",
        lg: "h-11 px-5 text-sm",
        xl: "h-12 px-6 text-base gap-3",
        icon: "h-10 w-10 p-0",
      },
      fullWidth: {
        true: "w-full",
        false: "",
      },
      subtlePress: {
        true: "active:translate-y-px active:scale-[0.98]",
        false: "",
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      fullWidth: false,
      subtlePress: true,
    },
  }
);

/**
 * @typedef {'default'|'destructive'|'outline'|'secondary'|'ghost'|'link'} ButtonVariant
 * @typedef {'default'|'sm'|'lg'|'icon'|'xs'|'xl'} ButtonSize
 * 
 * @typedef {Object} ButtonProps
 * @property {string} [className]
 * @property {ButtonVariant} [variant]
 * @property {ButtonSize} [size]
 * @property {boolean} [asChild]
 * @property {boolean} [loading]
 * @property {string|null} [iconName]
 * @property {'left'|'right'} [iconPosition]
 * @property {number|null} [iconSize]
 * @property {boolean} [fullWidth]
 * @property {boolean} [disabled]
 * @property {boolean} [subtlePress] // use translate-y press instead of scale
 * @property {*} [children]
 */
const Button = forwardRef(({
    className,
    variant,
    size,
    asChild = false,
    children,
    loading = false,
    iconName = null,
    iconPosition = 'left',
    iconSize = null,
    fullWidth = false,
    disabled = false,
    subtlePress = true,
    ...props
}, ref) => {
    const Comp = asChild ? Slot : "button";

    // Icon size mapping based on button size
    const iconSizeMap = {
        xs: 12,
        sm: 14,
        default: 16,
        lg: 18,
        xl: 20,
        icon: 16,
    };

    const calculatedIconSize = iconSize || iconSizeMap?.[size] || 16;

    // Loading spinner
    const LoadingSpinner = () => (
      <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
      </svg>
    );

    // Icon rendering
    const renderIcon = () => {
        if (!iconName) return null;

        return (
            <Icon
                name={iconName}
                size={calculatedIconSize}
                className={cn(
                    children && iconPosition === 'left' && "mr-2",
                    children && iconPosition === 'right' && "ml-2"
                )}
            />
        );
    };

    return (
        <Comp
          className={cn(
            buttonVariants({ variant, size, fullWidth, subtlePress }),
            className,
            // Minimalist focus ring
            "focus-visible:[box-shadow:0_0_0_2px_rgba(var(--color-ring),1)]"
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
            {loading && <LoadingSpinner />}
            {iconName && iconPosition === 'left' && renderIcon()}
            {children}
            {iconName && iconPosition === 'right' && renderIcon()}
        </Comp>
    );
});

Button.displayName = "Button";

export default Button;
