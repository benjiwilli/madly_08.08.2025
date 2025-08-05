import React from "react";
import { cn } from "../../utils/cn";

/**
 * Generic skeleton block. Use width/height classes to shape.
 */
export default function Skeleton({ className = "", rounded = "rounded-md" }) {
  return <div className={cn("animate-pulse bg-gray-200 dark:bg-gray-700", rounded, className)} />;
}
