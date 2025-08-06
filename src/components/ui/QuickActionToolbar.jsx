/**
 * Local accessible QuickActionToolbar wrapper.
 * Provides aria-labels and toolbar role while preserving shim compatibility.
 */
import React from "react";
import { QuickActionToolbar as ShimQuickActionToolbar } from "../../components/shims/index.jsx";

export default function QuickActionToolbar(props) {
  const { ["aria-label"]: ariaLabel = "Quick actions", ...rest } = props || {};
  // If shim renders actual buttons, the wrapper provides a landmark and a11y label.
  return (
    <div role="toolbar" aria-label={ariaLabel}>
      <ShimQuickActionToolbar {...rest} />
    </div>
  );
}

export { QuickActionToolbar as defaultExport } from "../../components/shims/index.jsx";
