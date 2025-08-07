import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type PopoverProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger: React.ReactNode;
  children: React.ReactNode;
  className?: string;
};

/**
 * Popover
 * Minimal, accessible popover with controlled/uncontrolled API.
 * - Trigger normalization: ensures a button with aria-haspopup="dialog" and aria-expanded reflects state.
 * - Click outside and Escape close behavior provided. No focus trap (documented limitation).
 * - Bubble chrome normalized to rounded-2xl shadow-sm bg-white/95 dark:bg-slate-900/95 p-2
 *
 * Limitations:
 * - No focus trap to keep footprint minimal. Consumers should ensure keyboard handling if needed.
 * - Positioning: simple placement below the trigger (can be customized by wrapping with utility CSS).
 */
const Popover: React.FC<PopoverProps> = ({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  children,
  className = "",
}) => {
  const isControlled = typeof open === "boolean";
  const [internalOpen, setInternalOpen] = useState(!!defaultOpen);
  const actualOpen = isControlled ? (open as boolean) : internalOpen;

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const bubbleRef = useRef<HTMLDivElement | null>(null);

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange]
  );

  const toggle = useCallback(() => setOpen(!actualOpen), [actualOpen, setOpen]);

  // Normalize trigger to a button with proper aria attributes
  const normalizedTrigger = useMemo(() => {
    if (React.isValidElement(trigger)) {
      const elType = (trigger.type as any);
      const isButton = typeof elType === "string" && elType.toLowerCase() === "button";
      if (isButton) {
        return React.cloneElement(trigger as React.ReactElement, {
          ref: (node: HTMLButtonElement) => {
            // Preserve original ref if any
            const { ref } = (trigger as any);
            if (typeof ref === "function") ref(node);
            else if (ref && typeof ref === "object") (ref as any).current = node;
            triggerRef.current = node;
          },
          "aria-haspopup": "dialog",
          "aria-expanded": actualOpen,
          onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
            (trigger as any).props?.onClick?.(e);
            toggle();
          },
        });
      }
    }
    // Wrap non-button triggers
    return (
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={actualOpen}
        onClick={toggle}
        ref={triggerRef}
        className="inline-flex items-center justify-center"
      >
        {trigger}
      </button>
    );
  }, [trigger, actualOpen, toggle]);

  // Click outside handler
  useEffect(() => {
    if (!actualOpen) return;
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (triggerRef.current?.contains(target)) return;
      if (bubbleRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [actualOpen, setOpen]);

  // Simple positioning: below the trigger, left-aligned
  const [position, setPosition] = useState<{ top: number; left: number; width: number }>({
    top: 0,
    left: 0,
    width: 0,
  });

  useEffect(() => {
    if (!actualOpen || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setPosition({
      top: rect.bottom + 8,
      left: rect.left,
      width: rect.width,
    });
  }, [actualOpen]);

  return (
    <div className="relative inline-block">
      {normalizedTrigger}
      {actualOpen ? (
        <div
          ref={bubbleRef}
          role="dialog"
          style={{
            position: "fixed",
            top: position.top,
            left: position.left,
            zIndex: 60,
          }}
          className={`rounded-2xl shadow-sm bg-white/95 dark:bg-slate-900/95 p-2 ${className}`.trim()}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
};

export default Popover;