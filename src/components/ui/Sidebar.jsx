import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, FileText, Calculator, BarChart3, GitBranch, TrendingUp, CheckSquare, Settings, HelpCircle, Users, Target, Award, Building2, FolderOpen, DollarSign, Shield, Wrench, ChevronDown, ChevronRight, PieChart, Briefcase, Activity, Database, Brain, PanelLeftOpen, PanelLeftClose, MoreHorizontal, Star, Clock } from "lucide-react";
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
  const [showDropdown, setShowDropdown] = useState(false);
  const Icon = section.icon;

  // compute defaultHref for section navigation (first child by default)
  const defaultHref = section.defaultHref || section.items?.[0]?.href;

  // Check if any item in this section is active
  const hasActiveItem = section.items?.some((item) => location.pathname === item.href);

  // Auto-expand if section contains active item
  React.useEffect(() => {
    if (hasActiveItem) {
      setIsExpanded(true);
    }
  }, [hasActiveItem]);

  // Handle section header click
  const handleSectionClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (collapsed) {
      // When collapsed, show dropdown menu
      setShowDropdown((s) => !s);
    } else if (defaultHref) {
      // Navigate to section's default page when clicking header icon/label
      window.dispatchEvent(new CustomEvent("sidebar:navigate", { detail: { href: defaultHref } }));
    } else {
      // Fallback: toggle if no default route available
      setIsExpanded((s) => !s);
    }
  };

  // Close dropdown when clicking outside
  React.useEffect(() => {
    if (showDropdown) {
      const handleClickOutside = () => setShowDropdown(false);
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [showDropdown]);

  return (
    <div className="space-y-1 relative">
      <div
        className={cn(
          "w-full flex items-center justify-between px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 group cursor-pointer",
          hasActiveItem
            ? "bg-primary/10 text-primary"
            : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50"
        )}
        title={
          collapsed
            ? `${section.name} - Click for menu`
            : defaultHref
            ? `Open ${section.name} (click chevron to ${isExpanded ? "collapse" : "expand"})`
            : `${isExpanded ? "Collapse" : "Expand"} ${section.name}`
        }
      >
        {/* Header clickable area to navigate */}
        <button
          onClick={handleSectionClick}
          className="flex items-center min-w-0 flex-1 text-left"
        >
          <Icon
            className={cn(
              "w-5 h-5 mr-3 flex-shrink-0 transition-colors",
              hasActiveItem
                ? "text-primary"
                : "text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-200"
            )}
          />
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <div className="font-semibold truncate">{section.name}</div>
              <div
                className={cn(
                  "text-xs mt-1 transition-colors leading-tight",
                  hasActiveItem
                    ? "text-primary/90"
                    : "text-gray-600 dark:text-gray-500"
                )}
              >
                {section.description}
              </div>
            </div>
          )}
        </button>

        {/* Separate chevron to toggle expand/collapse when not collapsed */}
        {!collapsed && (
          <button
            aria-label={isExpanded ? "Collapse section" : "Expand section"}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsExpanded((s) => !s);
            }}
          >
            {isExpanded ? (
              <ChevronDown className="w-4 h-4 text-gray-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-400" />
            )}
          </button>
        )}
        {collapsed && <MoreHorizontal className="w-4 h-4 text-gray-400" />}
      </div>
      
      {/* Dropdown menu for collapsed state */}
      {collapsed && showDropdown && (
        <div className="absolute left-full top-0 ml-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 min-w-48">
          <div className="px-3 py-2 border-b border-gray-200 dark:border-gray-700">
            <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">{section.name}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">{section.description}</div>
          </div>
          <div className="py-1">
            {section.items?.map((item) => {
              const ItemIcon = item.icon;
              const isActive = location.pathname === item.href;

              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setShowDropdown(false)}
                  className={cn(
                    "flex items-center px-3 py-2 text-sm transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50",
                    isActive
                      ? "bg-primary/10 text-primary" 
                      : "text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100"
                  )}
                >
                  <ItemIcon className={cn(
                    "w-4 h-4 mr-3 flex-shrink-0",
                    isActive ? "text-primary" : "text-gray-400 dark:text-gray-500"
                  )} />
                  <div>
                    <div className="font-medium">{item.name}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{item.description}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
      
      {/* Show section items when expanded (not collapsed) */}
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
                    ? "bg-primary/15 text-primary shadow-sm" 
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-gray-100"
                )}
              >
                <ItemIcon className={cn(
                  "w-4 h-4 mr-3 flex-shrink-0 transition-colors",
                  isActive ? "text-primary" : "text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-300"
                )} />
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{item.name}</div>
                  <div className={cn(
                    "text-xs mt-0.5 transition-colors leading-tight",
                    isActive ? "text-primary/90" : "text-gray-600 dark:text-gray-500"
                  )}>
                    {item.description}
                  </div>
                </div>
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
  const navigate = useNavigate();
  const [recents, setRecents] = React.useState(() => {
    try { return JSON.parse(localStorage.getItem('nav_recents') || '[]'); } catch { return []; }
  });
  const [favorites] = React.useState(() => {
    // Seed with Dashboard if nothing persisted yet
    try {
      const raw = JSON.parse(localStorage.getItem('nav_favorites') || '[]');
      return Array.isArray(raw) && raw.length ? raw : ['/dashboard'];
    } catch {
      return ['/dashboard'];
    }
  });
  const [collapsed, setCollapsed] = useState(() => {
    try {
      const stored = localStorage.getItem("sidebar_collapsed");
      if (stored != null) return JSON.parse(stored);
      // Default: collapsed on smaller screens for reduced visual noise
      return typeof window !== 'undefined' ? window.innerWidth < 1280 : false;
    } catch {
      return typeof window !== 'undefined' ? window.innerWidth < 1280 : false;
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

    // Listen for programmatic navigation requests from CollapsibleSection
    const onNavigate = (e) => {
      const { href } = e.detail || {};
      if (href) {
        navigate(href);
      }
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("sidebar:navigate", onNavigate);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("sidebar:navigate", onNavigate);
    };
  }, [collapsed, navigate]);

  // Track recents based on navigation
  useEffect(() => {
    const path = location.pathname;
    setRecents((prev) => {
      const next = [path, ...prev.filter((p) => p !== path)].slice(0, 6);
      try { localStorage.setItem('nav_recents', JSON.stringify(next)); } catch {}
      return next;
    });
  }, [location.pathname]);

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

      {/* Quick access */}
      <nav aria-label="Quick access" className={cn("border-b border-gray-200 dark:border-gray-700", collapsed ? "px-2 py-3" : "px-6 py-4")}> 
        {/* Favorites */}
        <div className="mb-2">
          {!collapsed && <div className="text-xs uppercase tracking-wide text-muted-foreground">Favorites</div>}
          <div className="mt-1 space-y-1">
            {favorites.slice(0, 6).map((p) => {
              const isActive = location.pathname === p;
              return (
                <Link key={p} to={p} title={p} className={cn("flex items-center px-3 py-2 text-sm rounded-md",
                  isActive ? "bg-primary/10 text-primary" : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50")}> 
                  <span className="sr-only">Favorite:</span>
                  <Star className={cn("w-4 h-4 mr-2", isActive ? "text-primary" : "text-gray-400")} />
                  {!collapsed && <span className="truncate">{p.replace(/\//g, ' ').trim() || 'Home'}</span>}
                </Link>
              );
            })}
          </div>
        </div>
        {/* Recents */}
        <div>
          {!collapsed && <div className="text-xs uppercase tracking-wide text-muted-foreground">Recents</div>}
          <div className="mt-1 space-y-1">
            {recents.slice(0, 6).map((p) => {
              const isActive = location.pathname === p;
              return (
                <Link key={p} to={p} title={p} className={cn("flex items-center px-3 py-2 text-sm rounded-md",
                  isActive ? "bg-primary/10 text-primary" : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50")}> 
                  <Clock className={cn("w-4 h-4 mr-2", isActive ? "text-primary" : "text-gray-400")} />
                  {!collapsed && <span className="truncate">{p.replace(/\//g, ' ').trim() || 'Page'}</span>}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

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
                    ? "bg-primary/10 text-primary shadow-sm" 
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-gray-100"
                )}
                title={collapsed ? section.name : undefined}
              >
                <Icon className={cn(
                  "w-5 h-5 mr-3 flex-shrink-0 transition-colors",
                  isActive ? "text-primary" : "text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-200"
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
                      isActive ? "text-primary/90" : "text-gray-600 dark:text-gray-500"
                    )}>
                      {section.description}
                    </div>
                  </div>
                )}
                {collapsed && section.badge && (
                  <span className="absolute -top-1 -right-1 px-1.5 py-0.5 text-xs font-medium bg-orange-100 text-orange-800 rounded-full">
                    {section.badge}
                  </span>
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
          className="flex items-center px-4 py-3 text-sm font-medium text-gray-600 dark:text-gray-400 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-gray-100 transition-colors group relative"
          title={collapsed ? "Settings" : undefined}
        >
          <Settings className="w-5 h-5 mr-3 group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors" />
          {!collapsed && "Settings"}
        </Link>
        <Link
          to="/help"
          className="flex items-center px-4 py-3 text-sm font-medium text-gray-600 dark:text-gray-400 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-gray-100 transition-colors group relative"
          title={collapsed ? "Help & Support" : undefined}
        >
          <HelpCircle className="w-5 h-5 mr-3 group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors" />
          {!collapsed && "Help & Support"}
        </Link>
      </div>
    </div>
  );
}

export default Sidebar;
