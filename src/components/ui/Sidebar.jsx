import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, FileText, Calculator, BarChart3, GitBranch, TrendingUp, CheckSquare, Settings, HelpCircle, Users, Target, Award, Building2, FolderOpen, DollarSign, Shield, Wrench, ChevronDown, ChevronRight, PieChart, Briefcase, Activity, Database, Brain, PanelLeftOpen, PanelLeftClose } from "lucide-react";
import { cn } from "../../utils/cn";

const navigationStructure = [
  {
    id: "dashboard",
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    description: "Portfolio overview and KPIs",
    standalone: true
  },
  {
    id: "enhanced-features",
    name: "Enhanced Features",
    href: "/enhanced-features-hub",
    icon: Brain,
    description: "Beta features and advanced capabilities",
    standalone: true,
    badge: "BETA"
  },
  {
    id: "deal-management",
    name: "Deal Management",
    icon: Briefcase,
    description: "Complete deal lifecycle workflow",
    items: [
      {
        name: "Pipeline & Sourcing Hub",
        href: "/pipeline-sourcing-hub",
        icon: Target,
        description: "Manage deal flow and prospects"
      },
      {
        name: "Deal Intake",
        href: "/deal-intake-wizard",
        icon: FileText,
        description: "Upload and map deal data"
      },
      {
        name: "Diligence Hub",
        href: "/diligence-hub",
        icon: CheckSquare,
        description: "Due diligence management"
      },
      {
        name: "Valuation Workbench",
        href: "/deal-valuation-workbench",
        icon: Calculator,
        description: "Multiple valuation methods"
      },
      {
        name: "IC Pack & Approvals",
        href: "/ic-pack",
        icon: Users,
        description: "Investment committee workflows"
      },
      {
        name: "Deal Comparison",
        href: "/deal-comparison-analysis",
        icon: BarChart3,
        description: "Compare multiple opportunities"
      }
    ]
  },
  {
    id: "portfolio-operations",
    name: "Portfolio Operations",
    icon: Building2,
    description: "Portfolio company management",
    items: [
      {
        name: "Portfolio Operations Hub",
        href: "/portfolio-operations-hub",
        icon: Building2,
        description: "Portfolio company management and KPIs"
      },
      {
        name: "Integration Tracker",
        href: "/integration-milestone-tracker",
        icon: CheckSquare,
        description: "Track post-acquisition progress"
      },
      {
        name: "Exit Readiness Pack",
        href: "/exit-readiness-pack",
        icon: Award,
        description: "Exit preparation and CIM generation"
      },
      {
        name: "Financial Models",
        href: "/financial-model-builder",
        icon: TrendingUp,
        description: "Build custom models"
      }
    ]
  },
  {
    id: "fund-administration",
    name: "Fund Administration",
    icon: DollarSign,
    description: "Fund operations and LP management",
    items: [
      {
        name: "Fund Administration",
        href: "/fund-administration",
        icon: DollarSign,
        description: "NAV calculations, capital calls, and LP reporting"
      },
      {
        name: "Fund Formation & Legal",
        href: "/fund-formation",
        icon: FileText,
        description: "Legal entity management and fund formation"
      },
      {
        name: "Investor Relations",
        href: "/investor-relations",
        icon: Users,
        description: "LP portal, quarterly reporting, and relationship management"
      },
      {
        name: "Risk Management",
        href: "/risk-management",
        icon: Shield,
        description: "Portfolio risk monitoring and compliance"
      }
    ]
  },
  {
    id: "intelligence-analytics",
    name: "Intelligence & Analytics",
    icon: Activity,
    description: "Market insights and reporting",
    items: [
      {
        name: "Market Intelligence",
        href: "/market-intelligence",
        icon: TrendingUp,
        description: "Industry trends, deal database, and competitive analysis"
      },
      {
        name: "Reports & Analytics",
        href: "/reporting-analytics-hub",
        icon: BarChart3,
        description: "Generate custom reports"
      },
      {
        name: "Scenario Planning",
        href: "/scenario-planning",
        icon: PieChart,
        description: "Monte Carlo simulations and financial modeling"
      },
      {
        name: "Data Room Automation",
        href: "/data-room-automation",
        icon: FolderOpen,
        description: "Automated data room generation and management"
      }
    ]
  },
  {
    id: "platform-tools",
    name: "Platform Tools",
    icon: Database,
    description: "System management and support",
    items: [
      {
        name: "Service Provider Management",
        href: "/service-provider-management",
        icon: Wrench,
        description: "Vendor database, performance tracking, and cost optimization"
      },
      {
        name: "Audit & Version Control",
        href: "/audit-trail-version-control",
        icon: GitBranch,
        description: "Track changes and compliance"
      }
    ]
  }
];

function CollapsibleSection({ section, location, collapsed }) {
  const [isExpanded, setIsExpanded] = useState(true);
  const Icon = section.icon;
  
  // Check if any item in this section is active
  const hasActiveItem = section.items?.some(item => location.pathname === item.href);
  
  // Auto-expand if section contains active item
  React.useEffect(() => {
    if (hasActiveItem) {
      setIsExpanded(true);
    }
  }, [hasActiveItem]);

  return (
    <div className="space-y-1">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={cn(
          "w-full flex items-center justify-between px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 group",
          hasActiveItem 
            ? "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400" 
            : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50"
        )}
      >
        <div className="flex items-center min-w-0 flex-1">
          <Icon className={cn(
            "w-5 h-5 mr-3 flex-shrink-0 transition-colors",
            hasActiveItem ? "text-indigo-600 dark:text-indigo-400" : "text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-200"
          )} />
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <div className="font-semibold truncate">{section.name}</div>
              <div className={cn(
                "text-xs mt-1 transition-colors leading-tight",
                hasActiveItem ? "text-indigo-700 dark:text-indigo-300" : "text-gray-600 dark:text-gray-500"
              )}>
                {section.description}
              </div>
            </div>
          )}
        </div>
        {!collapsed && (isExpanded ? (
          <ChevronDown className="w-4 h-4 text-gray-400" />
        ) : (
          <ChevronRight className="w-4 h-4 text-gray-400" />
        ))}
      </button>
      
      {!collapsed && isExpanded && (
        <div className="ml-4 space-y-1">
          {section.items?.map((item) => {
            const ItemIcon = item.icon;
            const isActive = location.pathname === item.href;

            return (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  "flex items-center px-4 py-2 text-sm rounded-lg transition-all duration-200 group",
                  isActive
                    ? "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 shadow-sm" 
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-gray-100"
                )}
              >
                <ItemIcon className={cn(
                  "w-4 h-4 mr-3 flex-shrink-0 transition-colors",
                  isActive ? "text-indigo-700 dark:text-indigo-300" : "text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-300"
                )} />
                {!collapsed && (
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{item.name}</div>
                    <div className={cn(
                      "text-xs mt-0.5 transition-colors leading-tight",
                      isActive ? "text-indigo-700 dark:text-indigo-300" : "text-gray-600 dark:text-gray-500"
                    )}>
                      {item.description}
                    </div>
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function Sidebar() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("sidebar_collapsed") || "false");
    } catch {
      return false;
    }
  });

  useEffect(() => {
    localStorage.setItem("sidebar_collapsed", JSON.stringify(collapsed));
    // Add a body class to allow main layout to shift/expand via CSS if needed
    if (collapsed) {
      document.body.classList.add("sidebar-collapsed");
    } else {
      document.body.classList.remove("sidebar-collapsed");
    }
    // Keyboard shortcut: Cmd/Ctrl + B (like many IDEs)
    const onKey = (e) => {
      const isMod = e.metaKey || e.ctrlKey;
      if (isMod && (e.key === "b" || e.key === "B")) {
        e.preventDefault();
        setCollapsed((c) => !c);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [collapsed]);

  return (
    <div className={cn(
      "bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col h-screen sticky top-0 transition-all duration-200",
      collapsed ? "w-16" : "w-64"
    )}>
      {/* Header / Collapse toggle */}
      <div className="px-3 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <button
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={() => setCollapsed(!collapsed)}
          className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100"
        >
          {collapsed ? <PanelLeftOpen className="w-5 h-5" /> : <PanelLeftClose className="w-5 h-5" />}
          {!collapsed && <span className="text-sm font-medium">Collapse</span>}
        </button>
      </div>

      {/* Navigation */}
      <nav aria-label="Main navigation" className={cn("flex-1 space-y-3 overflow-y-auto", collapsed ? "px-2 py-4" : "px-6 py-8")}>
        {navigationStructure.map((section) => {
          if (section.standalone) {
            // Handle standalone items like Dashboard
            const Icon = section.icon;
            const isActive = location.pathname === section.href;

            return (
              <Link
                key={section.id}
                to={section.href}
                className={cn(
                  "flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 group",
                  isActive
                    ? "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 shadow-sm" 
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-gray-100"
                )}
              >
                <Icon className={cn(
                  "w-5 h-5 mr-3 flex-shrink-0 transition-colors",
                  isActive ? "text-indigo-600 dark:text-indigo-400" : "text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-200"
                )} />
                {!collapsed && (
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <div className="font-medium truncate">{section.name}</div>
                      {section.badge && (
                        <span className="px-1.5 py-0.5 text-xs font-medium bg-orange-100 text-orange-800 rounded">
                          {section.badge}
                        </span>
                      )}
                    </div>
                    <div className={cn(
                      "text-xs mt-1 transition-colors leading-tight",
                      isActive ? "text-indigo-700 dark:text-indigo-300" : "text-gray-600 dark:text-gray-500"
                    )}>
                      {section.description}
                    </div>
                  </div>
                )}
              </Link>
            );
          } else {
            // Handle collapsible sections
            return (
              <CollapsibleSection
                key={section.id}
                section={section}
                location={location}
                collapsed={collapsed}
              />
            );
          }
        })}
      </nav>
      
      {/* Bottom Links */}
      <div className={cn("border-t border-gray-200 dark:border-gray-700 space-y-1", collapsed ? "px-2 py-4" : "px-6 py-6")}>
        <Link
          to="/settings"
          className="flex items-center px-4 py-3 text-sm font-medium text-gray-600 dark:text-gray-400 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-gray-100 transition-colors group"
        >
          <Settings className="w-5 h-5 mr-3 group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors" />
          {!collapsed && "Settings"}
        </Link>
        <Link
          to="/help"
          className="flex items-center px-4 py-3 text-sm font-medium text-gray-600 dark:text-gray-400 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-gray-100 transition-colors group"
        >
          <HelpCircle className="w-5 h-5 mr-3 group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors" />
          {!collapsed && "Help & Support"}
        </Link>
      </div>
    </div>
  );
}

export default Sidebar;
