# Standard Layout and Component Patterns v1

Purpose: Provide copy-pasteable, token-aligned JSX/Tailwind patterns for consistent page shells, headers, metric cards, content cards, forms, buttons, tabs, and sticky sections. All examples align with DESIGN_TOKENS.md and tailwind.config.js.

Conventions:
- Container width: max-w-7xl with p-6 lg:p-8
- Spacing: gap-6 primary between sections; p-6 inside cards
- Typography: Page title text-3xl font-bold; descriptions text-lg text-muted-foreground
- Colors: Use semantic tokens (foreground, background, primary, muted, border, card) and gradient utilities aligned to Tailwind config
- Borders and radii: rounded-xl, border, border-border/50
- Shadows: shadow-subtle (ensure defined), hover:shadow-lg for interactive cards
- Responsive grid: 1col on small, 2-3-4 cols at md/lg/xl as appropriate

## 1) Page Wrapper and Header

```jsx
// PageWrapper.jsx (inline or as pattern)
<div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
  <div className="max-w-7xl mx-auto p-6 lg:p-8">
    <header className="text-center mb-8">
      <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4">
        {/* Replace with the page's icon component */}
        <PageIcon className="w-8 h-8 text-primary" aria-hidden="true" />
      </div>
      <h1 className="text-3xl font-bold text-foreground mb-3">[Page Title]</h1>
      <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
        [Concise page description telling the user what this page enables]
      </p>
    </header>

    <main className="space-y-6">
      {/* Optional: Sticky metrics toolbar goes here */}
      {/* Main content sections follow */}
    </main>
  </div>
</div>
```

Accessibility:
- Ensure header includes an h1. Use aria-hidden on decorative icons.
- Wrap main content in a semantic <main role="main"> if not already.

## 2) Sticky Metrics Header (Optional)

```jsx
// Sticky metrics bar for key KPIs
<div className="sticky top-0 z-30 -mx-6 lg:-mx-8 bg-gradient-to-b from-background/90 to-background/60 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border/50">
  <div className="max-w-7xl mx-auto px-6 lg:px-8 py-3">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {/* Four MetricCard components */}
      <MetricCard tone="blue" label="Active Deals" value="24" delta="+3.1%" />
      <MetricCard tone="yellow" label="Pipeline Value" value="$128M" delta="+$5.4M" />
      <MetricCard tone="green" label="Win Rate" value="28%" delta="+1.2pp" />
      <MetricCard tone="purple" label="Tasks Due" value="17" delta="-2" />
    </div>
  </div>
</div>
```

MetricCard pattern:
```jsx
function MetricCard({ tone = "blue", label, value, delta }) {
  const toneClasses = {
    blue: "from-blue-50 to-blue-100 dark:from-blue-950/50 dark:to-blue-900/50 border-blue-200 dark:border-blue-800",
    yellow: "from-yellow-50 to-yellow-100 dark:from-yellow-950/50 dark:to-yellow-900/50 border-yellow-200 dark:border-yellow-800",
    green: "from-green-50 to-green-100 dark:from-green-950/50 dark:to-green-900/50 border-green-200 dark:border-green-800",
    purple: "from-purple-50 to-purple-100 dark:from-purple-950/50 dark:to-purple-900/50 border-purple-200 dark:border-purple-800",
  }[tone];

  return (
    <div
      className={`bg-gradient-to-br ${toneClasses} p-4 rounded-lg border`}
      role="region"
      aria-label={label}
    >
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className="mt-1 text-2xl font-semibold text-foreground">{value}</div>
      {delta && <div className="mt-1 text-xs text-muted-foreground">{delta}</div>}
    </div>
  );
}
```

## 3) Content Cards

```jsx
// General purpose card shell
<div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-xl shadow-subtle hover:shadow-lg transition-all duration-200">
  <div className="p-6">
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-xl font-semibold text-foreground">[Section Title]</h2>
      {/* Optional controls: buttons, menus */}
    </div>
    {/* Content body */}
  </div>
</div>
```

Card grid pattern:
```jsx
<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
  {/* Place Content Cards here */}
</div>
```

## 4) Standardized Forms and Inputs

Input field with suffix and tooltip:
```jsx
<label className="flex flex-col gap-1">
  <div className="flex items-center gap-2">
    <span className="text-sm font-medium text-foreground">{label}</span>
    {tooltip && <span className="text-xs text-muted-foreground">({tooltip})</span>}
  </div>
  <div className="flex items-center gap-2">
    <input
      type={type ?? "text"}
      value={value}
      onChange={onChange}
      className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
      aria-label={label}
    />
    {suffix && <span className="text-sm text-muted-foreground whitespace-nowrap">{suffix}</span>}
  </div>
</label>
```

Form section and actions:
```jsx
<form className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    {/* Standard inputs */}
  </div>
  <div className="flex items-center gap-3">
    <button type="submit" className="btn-primary">Save</button>
    <button type="button" className="btn-ghost">Cancel</button>
  </div>
</form>
```

Button classes (map to Tailwind config or component library):
```jsx
// Example utility classes; ensure tokens map in tailwind.config.js
<button className="btn-primary inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium shadow focus:outline-none focus:ring-2 focus:ring-primary/50 hover:opacity-90 transition">
  Primary
</button>
<button className="btn-ghost inline-flex items-center justify-center rounded-md border border-border/50 bg-transparent text-foreground px-4 py-2 text-sm font-medium hover:bg-muted/40 transition">
  Ghost
</button>
```

## 5) Tab Navigation

```jsx
// Simple tabs (aria-compliant)
<div role="tablist" aria-label="Section tabs" className="flex items-center gap-2 border-b border-border/50">
  {tabs.map((t, i) => {
    const selected = i === activeIndex;
    return (
      <button
        key={t.id}
        role="tab"
        aria-selected={selected}
        aria-controls={`panel-${t.id}`}
        id={`tab-${t.id}`}
        onClick={() => setActiveIndex(i)}
        className={`px-3 py-2 text-sm rounded-t-md border-b-2 ${
          selected ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
        }`}
      >
        {t.label}
      </button>
    );
  })}
</div>
<div
  role="tabpanel"
  id={`panel-${tabs[activeIndex].id}`}
  aria-labelledby={`tab-${tabs[activeIndex].id}`}
  className="pt-4"
>
  {tabs[activeIndex].content}
</div>
```

## 6) Section Patterns

Two-column layout (details + sidebar):
```jsx
<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
  <div className="lg:col-span-2 space-y-6">
    {/* Primary content cards */}
  </div>
  <aside className="space-y-6">
    {/* Secondary info: filters, summaries */}
  </aside>
</div>
```

Data panels with header actions:
```jsx
<div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-xl shadow-subtle">
  <div className="p-6 border-b border-border/50 flex items-center justify-between">
    <h3 className="text-lg font-semibold text-foreground">[Panel Title]</h3>
    <div className="flex items-center gap-2">
      <button className="btn-ghost">Refresh</button>
      <button className="btn-primary">Add</button>
    </div>
  </div>
  <div className="p-6">
    {/* Panel body */}
  </div>
</div>
```

## 7) Accessibility and Focus States

- Always provide visible focus outlines: use focus:ring-2 focus:ring-primary focus:outline-none on interactive elements.
- Use aria-labels for icon-only buttons and landmarks for header/main/aside where appropriate.
- Maintain color contrast per WCAG AA; avoid color-only status indicators.

## 8) Performance Considerations

- Defer non-critical content below the fold.
- Lazy-load heavy charts/tables when they enter viewport.
- Memoize expensive components and avoid rerenders by stabilizing props.

## 9) Example: Full Page Composition

```jsx
export default function ExamplePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="max-w-7xl mx-auto p-6 lg:p-8">
        <header className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4">
            <PageIcon className="w-8 h-8 text-primary" aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-3">Example Hub</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Manage key workflows with a consistent, token-aligned interface.
          </p>
        </header>

        {/* Sticky KPIs */}
        <div className="sticky top-0 z-30 -mx-6 lg:-mx-8 bg-gradient-to-b from-background/90 to-background/60 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border/50">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <MetricCard tone="blue" label="Active" value="24" delta="+3.1%" />
              <MetricCard tone="yellow" label="Value" value="$128M" delta="+$5.4M" />
              <MetricCard tone="green" label="Win Rate" value="28%" delta="+1.2pp" />
              <MetricCard tone="purple" label="Tasks" value="17" delta="-2" />
            </div>
          </div>
        </div>

        <main className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <section className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-xl shadow-subtle">
                <div className="p-6 border-b border-border/50 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-foreground">Primary Section</h3>
                  <div className="flex items-center gap-2">
                    <button className="btn-ghost">Refresh</button>
                    <button className="btn-primary">New</button>
                  </div>
                </div>
                <div className="p-6">
                  {/* Primary content */}
                </div>
              </section>

              <section className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-xl shadow-subtle">
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-foreground mb-2">Form Section</h3>
                  <form className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Form inputs here */}
                    </div>
                    <div className="flex items-center gap-3">
                      <button type="submit" className="btn-primary">Save</button>
                      <button type="button" className="btn-ghost">Cancel</button>
                    </div>
                  </form>
                </div>
              </section>
            </div>

            <aside className="space-y-6">
              <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-xl shadow-subtle">
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-foreground mb-2">Sidebar</h3>
                  {/* Sidebar content */}
                </div>
              </div>
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}
```

## 10) Do / Don’t

Do:
- Use semantic tokens and Tailwind utilities configured in tailwind.config.js.
- Keep spacing consistent: p-6 inside cards, gap-6 in grids, mb-8 for header spacing.
- Ensure focus styles are visible on all interactive elements.
- Prefer reusable components for cards, metrics, and inputs.

Don’t:
- Hardcode arbitrary hex colors; map to tokens.
- Mix multiple border radii or shadow styles within a page.
- Rely solely on hover for critical interactions.
- Create one-off ad-hoc card shells per page.

## References
- DESIGN_TOKENS.md
- tailwind.config.js
- MADLAB_PAGE_ANALYSIS_AND_PLANNING_AGENT.md
