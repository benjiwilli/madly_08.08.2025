import React from "react";
import PageToolbar from "../../components/layout/PageToolbar";
import Button from "../../components/ui/Button";
import { cn } from "../../utils/cn";

const TokenSwatch = ({ label, className }) => (
  <div className="flex items-center gap-3">
    <div className={cn("w-10 h-10 rounded-md border", className)} />
    <span className="text-sm text-muted-foreground">{label}</span>
  </div>
);

const SurfaceBlock = ({ title, className, children }) => (
  <div className={cn("rounded-lg p-4", className)}>
    <div className="text-sm font-medium mb-2">{title}</div>
    <div className="text-sm text-muted-foreground">{children}</div>
  </div>
);

function Styleguide() {
  return (
    <div className="p-6">
      <PageToolbar
        title="Styleguide"
        tabs={[
          { id: "tokens", label: "Tokens", icon: "Palette" },
          { id: "components", label: "Components", icon: "Boxes" },
          { id: "typography", label: "Typography", icon: "Type" },
          { id: "spacing", label: "Spacing", icon: "Grid" }
        ]}
        activeTab={"tokens"}
        onTabChange={(id) => {
          const el = document.getElementById(`sg-${id}`);
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
        primaryActions={[
          { key: "refresh", label: "Refresh", icon: "RefreshCw", onClick: () => window.location.reload() },
        ]}
        secondaryActions={[
          { key: "docs", label: "Docs", icon: "BookOpen", onClick: () => console.log("Open docs") },
        ]}
        overflowItems={[
          { key: "theme", label: "Toggle Theme", icon: "Sun", onClick: () => document.documentElement.classList.toggle("dark") },
        ]}
        className="rounded-md mb-6"
      />

      {/* Tokens */}
      <div id="sg-tokens" className="surface rounded-lg p-6 mb-8">
        <h3 className="h3 mb-4">Design Tokens</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="text-sm font-semibold mb-3">Colors</div>
            <div className="space-y-2">
              <TokenSwatch label="Background (bg-background)" className="bg-background" />
              <TokenSwatch label="Card (bg-card)" className="bg-card" />
              <TokenSwatch label="Muted (bg-muted)" className="bg-muted" />
              <TokenSwatch label="Primary (bg-primary)" className="bg-primary" />
              <TokenSwatch label="Primary FG (bg-primary-foreground)" className="bg-primary-foreground" />
              <TokenSwatch label="Border (bg-border)" className="bg-border" />
            </div>
          </div>
          <div>
            <div className="text-sm font-semibold mb-3">Shadows</div>
            <div className="space-y-4">
              <div>
                <div className="text-xs mb-2">Shadow sm</div>
                <div className="w-full h-12 bg-card border border-border rounded-md shadow-sm" />
              </div>
              <div>
                <div className="text-xs mb-2">Shadow</div>
                <div className="w-full h-12 bg-card border border-border rounded-md shadow" />
              </div>
              <div>
                <div className="text-xs mb-2">Shadow lg</div>
                <div className="w-full h-12 bg-card border border-border rounded-md shadow-lg" />
              </div>
            </div>
          </div>
          <div>
            <div className="text-sm font-semibold mb-3">Radii</div>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-card border border-border rounded-sm" />
                <span className="text-sm text-muted-foreground">rounded-sm</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-card border border-border rounded-md" />
                <span className="text-sm text-muted-foreground">rounded-md</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-card border border-border rounded-lg" />
                <span className="text-sm text-muted-foreground">rounded-lg</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-card border border-border rounded-xl" />
                <span className="text-sm text-muted-foreground">rounded-xl</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-card border border-border rounded-full" />
                <span className="text-sm text-muted-foreground">rounded-full</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Components */}
      <div id="sg-components" className="surface rounded-lg p-6 mb-8">
        <h3 className="h3 mb-4">Components</h3>
        <div className="space-y-6">
          <div>
            <div className="text-sm font-semibold mb-2">Buttons</div>
            <div className="flex flex-wrap gap-2">
              <Button variant="default" size="sm" iconName="Plus">Default sm</Button>
              <Button variant="default" size="md">Default md</Button>
              <Button variant="default" size="lg">Default lg</Button>
              <Button variant="outline" size="md" iconName="Search">Outline</Button>
              <Button variant="ghost" size="md">Ghost</Button>
              <Button variant="destructive" size="md" iconName="Trash">Destructive</Button>
              <Button variant="secondary" size="md">Secondary</Button>
            </div>
          </div>

          <div>
            <div className="text-sm font-semibold mb-2">PageToolbar demo</div>
            <div className="border border-border rounded-md overflow-hidden">
              <PageToolbar
                title="Toolbar Demo"
                tabs={[
                  { id: "overview", label: "Overview", icon: "Home" },
                  { id: "details", label: "Details", icon: "Info" },
                  { id: "activity", label: "Activity", icon: "Activity" },
                ]}
                activeTab="overview"
                onTabChange={(id) => console.log("Tab:", id)}
                primaryActions={[
                  { key: "primary", label: "Primary", icon: "Check", onClick: () => {} },
                ]}
                secondaryActions={[
                  { key: "secondary", label: "Secondary", icon: "SlidersHorizontal", onClick: () => {} },
                ]}
                overflowItems={[
                  { key: "advanced1", label: "Advanced filter 1", icon: "Filter", onClick: () => {} },
                  { key: "clear", label: "Clear Filters", icon: "XCircle", onClick: () => {} },
                ]}
              />
              <div className="p-4 text-sm text-muted-foreground">
                This is an example content block under the toolbar.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Typography */}
      <div id="sg-typography" className="surface rounded-lg p-6 mb-8">
        <h3 className="h3 mb-4">Typography</h3>
        <div className="space-y-4">
          <div>
            <div className="text-xs text-muted-foreground mb-2">Headings</div>
            <div className="space-y-2">
              <div className="h1">Heading 1 / .h1</div>
              <div className="h2">Heading 2 / .h2</div>
              <div className="h3">Heading 3 / .h3</div>
              <div className="h4">Heading 4 / .h4</div>
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground mb-2">Body & Muted</div>
            <p className="body">Body text example using .body class for consistent sizing/leading.</p>
            <p className="text-sm text-muted-foreground">Muted foreground for supportive content.</p>
          </div>
          <div>
            <div className="text-xs text-muted-foreground mb-2">Code</div>
            <code className="px-2 py-1 rounded bg-muted text-foreground text-sm">const x = tokens.surface;</code>
          </div>
        </div>
      </div>

      {/* Spacing */}
      <div id="sg-spacing" className="surface rounded-lg p-6 mb-8">
        <h3 className="h3 mb-4">Spacing Scale</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[0,1,2,3,4,5,6,8,10,12].map((s) => (
            <div key={s} className="border border-border rounded-md p-3">
              <div className="text-xs text-muted-foreground mb-2">p-{s}</div>
              <div className={cn("bg-card border border-border rounded", `p-${s}`)}>
                <div className="bg-primary/20 text-xs rounded text-foreground px-2 py-1 inline-block">content</div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6">
          <div className="text-sm font-semibold mb-2">Do / Don’t</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-border rounded-md p-4">
              <div className="text-xs mb-2">Do: Use rhythm-card spacing inside surfaces</div>
              <div className="surface">
                <div className="rhythm-card">
                  <div className="text-sm text-muted-foreground">Consistent internal spacing</div>
                </div>
              </div>
            </div>
            <div className="border border-border rounded-md p-4">
              <div className="text-xs mb-2">Don’t: Nest multiple heavy elevations</div>
              <div className="surface-elevated shadow-lg">
                <div className="surface-elevated shadow-lg p-4 mt-3">
                  <div className="text-sm text-muted-foreground">Avoid stacked elevation unless necessary</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Surfaces */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <SurfaceBlock title=".surface" className="surface">
          Use for standard content areas. Maintain rhythm spacing with padding utilities.
        </SurfaceBlock>
        <SurfaceBlock title=".surface-elevated" className="surface-elevated">
          Use for focused detail panes, dialogs, or edit forms requiring emphasis.
        </SurfaceBlock>
      </div>
    </div>
  );
}

export default Styleguide;
