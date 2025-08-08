/**
 * Centralized UI component exports
 * Single source of truth for all UI components
 */

export { default as Button } from './Button';
export { Badge } from './Badge';
export { Card, CardHeader, CardContent, CardTitle, CardFooter } from './Card';
export { Breadcrumb } from './Breadcrumb';
export { H1, H2, H3, H4, Body, Caption, Label, Muted } from './Typography';
export { Popover } from './Popover';
export { 
  QuickActionsPanel,
  FloatingQuickActions,
  PageToolbar,
  QuickActionToolbar,
  RealSearchModal,
  ExportReportModal,
  CommandPalette
} from '../shims/index.jsx';
export { Sidebar } from './Sidebar';

// New primitives
export { default as MetricCard } from './primitives/MetricCard';
export { default as AlertRow } from './primitives/AlertRow';
export { default as CompactTable } from './primitives/CompactTable';
export { default as Progress } from './primitives/Progress';