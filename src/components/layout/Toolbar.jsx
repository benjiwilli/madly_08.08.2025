import React from "react";
import PropTypes from "prop-types";
import { cn } from "../../utils/cn";

/**
 * Toolbar
 * Sticky/translucent header or control bar surface.
 *
 * Default classes implement:
 * - bg-card/95 translucent surface with backdrop blur
 * - sticky top bar with border and appropriate z-layer
 *
 * Usage:
 * <Toolbar className="z-30">
 *   <div className="flex items-center justify-between">
 *     <h2 className="h2">Page Title</h2>
 *     <div className="flex items-center gap-2">...</div>
 *   </div>
 * </Toolbar>
 */
export default function Toolbar({ children, className }) {
  return (
    <div
      className={cn(
        "bg-card/95 backdrop-blur border-b border-border sticky top-0 z-30",
        "supports-[backdrop-filter]:bg-card/80",
        className
      )}
    >
      <div className="container mx-auto px-4 md:px-6 lg:px-8 py-3">
        {children}
      </div>
    </div>
  );
}

Toolbar.propTypes = {
  children: PropTypes.node,
  className: PropTypes.string,
};
