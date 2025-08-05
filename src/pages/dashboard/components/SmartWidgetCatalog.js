/**
 * SmartWidgetCatalog - Institutional Grade
 * Comprehensive widget catalog for enterprise private equity operations
 * Enhanced with advanced analytics, risk management, and institutional features
 */
export const SmartWidgetCatalog = [
  // Executive & Core Analytics
  { 
    id: "executive-summary", 
    title: "Executive Summary", 
    tags: ["executive", "kpi", "summary", "portfolio"], 
    size: { w: 12, h: 6 },
    category: "executive",
    priority: "critical"
  },
  { 
    id: "portfolio-performance", 
    title: "Portfolio Performance", 
    tags: ["portfolio", "performance", "irr", "moic"], 
    size: { w: 8, h: 6 },
    category: "portfolio",
    priority: "high"
  },
  { 
    id: "deal-pipeline", 
    title: "Deal Pipeline", 
    tags: ["deals", "pipeline", "funnel", "sourcing"], 
    size: { w: 8, h: 5 },
    category: "deals",
    priority: "high"
  },
  { 
    id: "risk-dashboard", 
    title: "Risk Dashboard", 
    tags: ["risk", "compliance", "monitoring", "alerts"], 
    size: { w: 6, h: 5 },
    category: "risk",
    priority: "high"
  },

  // Advanced Analytics
  { 
    id: "market-intelligence", 
    title: "Market Intelligence", 
    tags: ["market", "trends", "competitive", "intelligence"], 
    size: { w: 6, h: 5 },
    category: "intelligence",
    priority: "high"
  },
  { 
    id: "predictive-analytics", 
    title: "Predictive Analytics", 
    tags: ["ai", "ml", "predictive", "forecasting"], 
    size: { w: 6, h: 4 },
    category: "analytics",
    priority: "medium"
  },
  { 
    id: "esg-metrics", 
    title: "ESG Metrics", 
    tags: ["esg", "sustainability", "governance", "compliance"], 
    size: { w: 6, h: 4 },
    category: "esg",
    priority: "medium"
  },
  { 
    id: "fund-performance", 
    title: "Fund Performance", 
    tags: ["fund", "performance", "nav", "distributions"], 
    size: { w: 8, h: 5 },
    category: "fund",
    priority: "high"
  },

  // Deal Management
  { 
    id: "recent-deals", 
    title: "Recent Transactions", 
    tags: ["deals", "timeline", "recent", "activity"], 
    size: { w: 6, h: 4 },
    category: "deals",
    priority: "medium"
  },
  { 
    id: "deal-sourcing", 
    title: "Deal Sourcing", 
    tags: ["sourcing", "prospects", "targets", "origination"], 
    size: { w: 6, h: 4 },
    category: "sourcing",
    priority: "medium"
  },
  { 
    id: "due-diligence", 
    title: "Due Diligence Tracker", 
    tags: ["dd", "diligence", "tracking", "progress"], 
    size: { w: 6, h: 4 },
    category: "operations",
    priority: "medium"
  },
  { 
    id: "exit-planning", 
    title: "Exit Planning", 
    tags: ["exits", "planning", "valuation", "timing"], 
    size: { w: 6, h: 4 },
    category: "exits",
    priority: "medium"
  },

  // Risk & Compliance
  { 
    id: "risk-management", 
    title: "Risk Management", 
    tags: ["risk", "management", "dashboard", "monitoring"], 
    size: { w: 6, h: 5 },
    category: "risk",
    priority: "high"
  },
  { 
    id: "compliance-center", 
    title: "Compliance Center", 
    tags: ["compliance", "regulatory", "certification", "audit"], 
    size: { w: 6, h: 5 },
    category: "compliance",
    priority: "high"
  },
  { 
    id: "risk-heatmap", 
    title: "Risk Heatmap", 
    tags: ["risk", "heatmap", "exposure", "monitoring"], 
    size: { w: 6, h: 4 },
    category: "risk",
    priority: "medium"
  },
  { 
    id: "compliance-monitor", 
    title: "Compliance Monitor", 
    tags: ["compliance", "regulatory", "monitoring", "status"], 
    size: { w: 6, h: 4 },
    category: "compliance",
    priority: "medium"
  },
  { 
    id: "stress-testing", 
    title: "Stress Testing", 
    tags: ["stress", "testing", "scenarios", "risk"], 
    size: { w: 6, h: 4 },
    category: "risk",
    priority: "low"
  },

  // System & Integration Management
  { 
    id: "integration-status", 
    title: "Integration Hub", 
    tags: ["integration", "systems", "monitoring", "health"], 
    size: { w: 6, h: 5 },
    category: "operations",
    priority: "high"
  },
  { 
    id: "system-performance", 
    title: "System Performance", 
    tags: ["performance", "monitoring", "uptime", "metrics"], 
    size: { w: 6, h: 4 },
    category: "operations",
    priority: "medium"
  },

  // Operations & Team
  { 
    id: "team-performance", 
    title: "Team Performance", 
    tags: ["team", "performance", "productivity", "kpi"], 
    size: { w: 6, h: 4 },
    category: "team",
    priority: "medium"
  },
  { 
    id: "workflow-status", 
    title: "Workflow Status", 
    tags: ["workflow", "automation", "status", "efficiency"], 
    size: { w: 6, h: 4 },
    category: "operations",
    priority: "low"
  },
  { 
    id: "tasks-management", 
    title: "Task Management", 
    tags: ["tasks", "management", "assignments", "tracking"], 
    size: { w: 6, h: 4 },
    category: "operations",
    priority: "low"
  },

  // Financial & Reporting
  { 
    id: "financial-metrics", 
    title: "Financial Metrics", 
    tags: ["financial", "metrics", "analysis", "performance"], 
    size: { w: 6, h: 4 },
    category: "financial",
    priority: "medium"
  },
  { 
    id: "cash-flow", 
    title: "Cash Flow Analysis", 
    tags: ["cash", "flow", "liquidity", "projections"], 
    size: { w: 6, h: 4 },
    category: "financial",
    priority: "medium"
  },
  { 
    id: "investor-relations", 
    title: "Investor Relations", 
    tags: ["lp", "investors", "communications", "reporting"], 
    size: { w: 6, h: 4 },
    category: "reporting",
    priority: "low"
  },

  // Legacy widgets (maintained for compatibility)
  { 
    id: "kpi-overview", 
    title: "KPI Overview", 
    tags: ["kpi", "summary", "legacy"], 
    size: { w: 6, h: 4 },
    category: "legacy",
    priority: "low"
  },
  { 
    id: "pipeline-funnel", 
    title: "Pipeline Funnel", 
    tags: ["pipeline", "funnel", "legacy"], 
    size: { w: 6, h: 4 },
    category: "legacy", 
    priority: "low"
  },
  { 
    id: "tasks-quicklook", 
    title: "Tasks Quicklook", 
    tags: ["tasks", "legacy"], 
    size: { w: 6, h: 4 },
    category: "legacy",
    priority: "low"
  },
  { 
    id: "diligence-status", 
    title: "Diligence Status", 
    tags: ["diligence", "tracking", "compliance", "legacy"], 
    size: { w: 6, h: 4 },
    category: "legacy",
    priority: "low"
  }
];

// Enhanced widget catalog utilities
export const SmartWidgetIndex = Object.fromEntries(
  (SmartWidgetCatalog || []).map(w => [w.id, w])
);

// Widget categorization for institutional views
export const WidgetCategories = {
  executive: { label: "Executive Dashboard", priority: 1, color: "blue" },
  portfolio: { label: "Portfolio Management", priority: 2, color: "green" },
  deals: { label: "Deal Management", priority: 3, color: "purple" },
  risk: { label: "Risk Management", priority: 4, color: "red" },
  compliance: { label: "Compliance & Governance", priority: 4, color: "orange" },
  intelligence: { label: "Market Intelligence", priority: 5, color: "indigo" },
  analytics: { label: "Advanced Analytics", priority: 6, color: "pink" },
  sourcing: { label: "Deal Sourcing", priority: 7, color: "orange" },
  operations: { label: "System Operations", priority: 8, color: "cyan" },
  team: { label: "Team Management", priority: 9, color: "emerald" },
  financial: { label: "Financial Analysis", priority: 10, color: "emerald" },
  reporting: { label: "Reporting & LP Relations", priority: 11, color: "violet" },
  legacy: { label: "Legacy Widgets", priority: 99, color: "gray" }
};

// Get widgets by category for institutional layouts
export function getWidgetsByCategory(category) {
  return SmartWidgetCatalog.filter(w => w.category === category);
}

// Get high-priority widgets for executive views
export function getExecutiveWidgets() {
  return SmartWidgetCatalog.filter(w => 
    w.priority === "critical" || 
    (w.priority === "high" && ["executive", "portfolio", "deals", "risk"].includes(w.category))
  ).sort((a, b) => {
    const priorityOrder = { critical: 1, high: 2, medium: 3, low: 4 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });
}

// Get default institutional layout (executive focus)
export function getDefaultLayoutFromCatalog(limit = 8) {
  const executiveWidgets = getExecutiveWidgets().slice(0, Math.min(limit, 8));
  return executiveWidgets.map((w, i) => ({
    id: w.id,
    x: (i % 2) * 6,
    y: Math.floor(i / 2) * (w.size?.h ?? 4),
    w: w.size?.w ?? 6,
    h: w.size?.h ?? 4,
    hidden: false,
    category: w.category,
    priority: w.priority
  }));
}

// Enhanced layout validation with category awareness
export function sanitizeLayout(layout = []) {
  const index = new Set(SmartWidgetCatalog.map(w => w.id));
  return (layout || []).filter(w => index.has(w.id)).map(w => ({
    ...w,
    category: SmartWidgetIndex[w.id]?.category || "legacy",
    priority: SmartWidgetIndex[w.id]?.priority || "low"
  }));
}

// Role-based widget recommendations
export function getRecommendedWidgets(role = "analyst", currentWidgets = []) {
  const currentIds = new Set(currentWidgets.map(w => w.id));
  
  const roleRecommendations = {
    executive: ["executive-summary", "portfolio-performance", "risk-management", "market-intelligence"],
    analyst: ["deal-pipeline", "financial-metrics", "predictive-analytics", "due-diligence"],
    partner: ["fund-performance", "investor-relations", "exit-planning", "team-performance"],
    associate: ["recent-deals", "tasks-management", "deal-sourcing", "workflow-status"],
    compliance: ["compliance-center", "risk-management", "esg-metrics", "stress-testing"],
    cto: ["integration-status", "system-performance", "risk-management", "compliance-center"]
  };
  
  const recommended = roleRecommendations[role] || roleRecommendations.analyst;
  return SmartWidgetCatalog.filter(w => 
    recommended.includes(w.id) && !currentIds.has(w.id)
  );
}
