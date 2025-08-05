import React, { useState, useRef, useEffect } from "react";
import Button from "../ui/Button";
import Icon from "../AppIcon";
import { cn } from "../../utils/cn";

/**
 * PageToolbar
 * API:
 * - title?: string | ReactNode
 * - tabs?: Array<{ id: string, label: string, icon?: string }>
 * - activeTab?: string
 * - onTabChange?: (id: string) => void
 * - primaryActions?: Array<{ key: string, label: string, icon?: string, onClick?: () => void, disabled?: boolean, ariaLabel?: string }>
 * - secondaryActions?: Array<{ key: string, label: string, icon?: string, onClick?: () => void, disabled?: boolean }>
 * - overflowItems?: Array<{ key: string, label: string, icon?: string, onClick?: () => void, disabled?: boolean }>
 * - rightNode?: ReactNode // any custom node to render on the far right
 * - className?: string
 * 
 * Behavior:
 * - Primary actions are visible as buttons.
 * - Secondary actions are visible when space allows; otherwise consider passing them as overflowItems.
 * - Overflow collapses into a quiet menu popover.
 * - Tabs render quietly with clear active state and tokenized focus ring.
 */
const PageToolbar = ({
  title = null,
  tabs = [],
  activeTab = null,
  onTabChange = () => {},
  primaryActions = [],
  secondaryActions = [],
  overflowItems = [],
  rightNode = null,
  className,
}) => {
  const [overflowOpen, setOverflowOpen] = useState(false);
  const overflowRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (!overflowRef.current) return;
      if (!overflowRef.current.contains(e.target)) setOverflowOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  return (
    <div className={cn("bg-card border-b border-border", className)}>
      {/* Top Row: Title + Actions */}
      <div className="px-4 md:px-6 py-2.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          {title ? (
            typeof title === "string" ? <h2 className="h2 truncate">{title}</h2> : title
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          {/* Primary actions */}
          {primaryActions.map((a) => (
            <Button
              key={a.key}
              variant="default"
              size="sm"
              onClick={a.onClick}
              disabled={a.disabled}
              iconName={a.icon}
              aria-label={a.ariaLabel || a.label}
            >
              {a.label}
            </Button>
          ))}

          {/* Secondary actions (quiet) */}
          {secondaryActions.map((a) => (
            <Button
              key={a.key}
              variant="outline"
              size="sm"
              onClick={a.onClick}
              disabled={a.disabled}
              iconName={a.icon}
              aria-label={a.label}
            >
              {a.label}
            </Button>
          ))}

          {/* Overflow */}
          {overflowItems.length > 0 && (
            <div className="relative" ref={overflowRef}>
              <Button
                variant="ghost"
                size="sm"
                iconName="MoreHorizontal"
                aria-haspopup="menu"
                aria-expanded={overflowOpen}
                onClick={() => setOverflowOpen((s) => !s)}
              >
                More
              </Button>
              {overflowOpen && (
                <div
                  role="menu"
                  aria-label="More actions"
                  className="absolute right-0 mt-2 w-56 bg-card border border-border rounded-lg shadow-lg z-20 overflow-hidden fade-in"
                >
                  {overflowItems.map((it) => (
                    <button
                      key={it.key}
                      role="menuitem"
                      onClick={() => {
                        setOverflowOpen(false);
                        it.onClick && it.onClick();
                      }}
                      disabled={it.disabled}
                      className={cn(
                        "w-full flex items-center gap-2 px-3 py-2 text-sm text-card-foreground hover:bg-muted transition-colors",
                        it.disabled && "opacity-50 cursor-not-allowed"
                      )}
                    >
                      {it.icon ? <Icon name={it.icon} size={16} /> : null}
                      <span className="truncate">{it.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {rightNode}
        </div>
      </div>

      {/* Tabs Row */}
      {tabs.length > 0 && (
        <div className="px-4 md:px-6 pb-2">
          <div className="flex items-center gap-1">
            {tabs.map((t) => {
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => onTabChange(t.id)}
                  className={
                    "flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium focus-ring transition-colors " +
                    (isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary")
                  }
                  aria-pressed={isActive}
                >
                  {t.icon ? <Icon name={t.icon} size={14} /> : null}
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default PageToolbar;
