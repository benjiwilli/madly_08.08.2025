/**
 * ChartTheme
 * Shared Recharts theming aligned with dashboard design tokens and dark mode.
 * Use with BarChart/LineChart/AreaChart/etc. and prefer ThemedTooltip/ThemedLegend from AdvancedChart when available.
 */

/* Grid/axis colors will be resolved at runtime from CSS variables to support dark mode */
export const gridStroke = "rgb(var(--color-border))";
export const axisTick = { fontSize: 12, fill: "rgb(var(--color-muted-foreground))" };
export const barRadius = [4, 4, 0, 0];

/**
 * Returns a tokenized tooltip style using CSS variables.
 * Example: <Tooltip contentStyle={tooltipContentStyle()} />
 */
export function tooltipContentStyle() {
  return {
    background: "rgb(var(--color-card))",
    border: "1px solid rgb(var(--color-border))",
    borderRadius: "0.5rem",
    color: "rgb(var(--color-foreground))",
    boxShadow: "0 8px 24px rgba(0,0,0,0.25)"
  };
}

/**
 * Returns a tokenized legend wrapper style using CSS variables.
 * Example: <Legend wrapperStyle={legendWrapperStyle()} />
 */
export function legendWrapperStyle() {
  return {
    color: "rgb(var(--color-foreground))",
    fontSize: 12,
  };
}

/**
 * Convenience helpers for axes props.
 */
export function xAxisProps(overrides = {}) {
  return {
    tick: axisTick,
    stroke: gridStroke,
    axisLine: { stroke: gridStroke },
    tickLine: { stroke: gridStroke },
    ...overrides,
  };
}

export function yAxisProps(overrides = {}) {
  return {
    tick: axisTick,
    stroke: gridStroke,
    ...overrides,
  };
}

/**
 * Convenience helper for CartesianGrid props.
 */
export function gridProps(overrides = {}) {
  return {
    stroke: gridStroke,
    strokeDasharray: "3 3",
    ...overrides,
  };
}

/**
 * Apply default line props: hide dots unless explicitly enabled.
 */
export function lineProps(overrides = {}) {
  return {
    dot: false,
    activeDot: { r: 4 },
    ...overrides,
  };
}

/**
 * Apply default bar props with rounded corners.
 */
export function barProps(overrides = {}) {
  return {
    radius: barRadius,
    ...overrides,
  };
}
