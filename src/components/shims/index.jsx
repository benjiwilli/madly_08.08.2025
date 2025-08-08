/**
 * Minimal UI and context shims to allow dashboard to render.
 * These are lightweight, accessible placeholders following the design system classes.
 * Replace with real implementations as they become available.
 */

import React, { createContext, useContext, useMemo, useState, useCallback } from "react";

/* ========== UI: Button ========== */
export default function Button({ as: Tag = "button", children, className = "", variant = "default", size = "md", ...props }) {
  const base = "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";
  const variants = {
    default: "bg-primary text-white hover:bg-primary/90",
    outline: "border border-border bg-transparent hover:bg-muted/50 text-foreground",
    ghost: "bg-transparent hover:bg-muted/40 text-foreground",
    secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
    destructive: "bg-destructive text-white hover:bg-destructive/90",
  };
  const sizes = {
    sm: "h-8 px-3 text-xs",
    md: "h-10 px-4 text-sm",
    lg: "h-12 px-6 text-base",
    icon: "h-10 w-10 p-0",
  };
  const cls = [base, variants[variant] || variants.default, sizes[size] || sizes.md, className].join(" ");
  return <Tag className={cls} {...props}>{children}</Tag>;
}

/* ========== UI: Badge ========== */
export function Badge({ children, className = "", variant = "default", ...props }) {
  const variants = {
    default: "bg-muted text-foreground",
    outline: "border border-border bg-transparent",
    secondary: "bg-secondary/30 text-secondary-foreground",
    destructive: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300",
  };
  const cls = ["inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", variants[variant] || variants.default, className].join(" ");
  return <span className={cls} {...props}>{children}</span>;
}

/* ========== UI: Card ========== */
export function Card({ className = "", children, ...props }) {
  return <div className={["bg-card border border-border rounded-xl shadow-sm", className].join(" ")} {...props}>{children}</div>;
}
export function CardHeader({ className = "", children, ...props }) {
  return <div className={["p-4 border-b border-border/50", className].join(" ")} {...props}>{children}</div>;
}
export function CardTitle({ className = "", children, ...props }) {
  return <h3 className={["text-sm font-semibold text-foreground", className].join(" ")} {...props}>{children}</h3>;
}
export function CardContent({ className = "", children, ...props }) {
  return <div className={["p-4", className].join(" ")} {...props}>{children}</div>;
}

/* ========== UI: Breadcrumb ========== */
export function Breadcrumb({ items = [], className = "", ...props }) {
  return (
    <nav aria-label="Breadcrumb" className={className} {...props}>
      <ol className="flex items-center gap-2 text-sm text-muted-foreground">
        {items.map((item, idx) => (
          <li key={idx} className="flex items-center gap-2">
            <a
              href={item.path || "#"}
              aria-current={item.active ? "page" : undefined}
              className={item.active ? "text-foreground font-medium" : "hover:text-foreground"}
            >
              {item.label}
            </a>
            {idx < items.length - 1 ? <span aria-hidden="true">/</span> : null}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* ========== UI: Popover (very basic) ========== */
export function Popover({ isOpen, anchorElement, content, onClose }) {
  if (!isOpen) return null;
  // Render simple floating panel; ignore anchor for shim.
  return (
    <div role="dialog" aria-modal="false" className="fixed z-50 top-20 right-6 max-w-sm">
      <div className="p-3 text-sm bg-popover border border-border rounded-lg shadow-soft">
        <div className="whitespace-pre-line">{String(content || "")}</div>
        <button className="mt-2 text-xs underline text-muted-foreground hover:text-foreground" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}

/* ========== UI: QuickActionsPanel ========== */
export function QuickActionsPanel({ actions = [], onActionClick, maxVisible = 6, className = "", ...props }) {
  const list = actions.slice(0, maxVisible);
  return (
    <div className={["grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3", className].join(" ")} {...props}>
      {list.map((a) => (
        <button
          key={a.id}
          type="button"
          className="flex items-center justify-between p-3 rounded-xl border bg-card hover:bg-muted/40 text-left"
          onClick={() => onActionClick?.(a)}
          aria-label={a.ariaLabel || a.label}
        >
          <div>
            <div className="text-sm font-medium text-foreground">{a.label}</div>
            {a.description ? <div className="text-xs text-muted-foreground mt-0.5">{a.description}</div> : null}
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded bg-muted text-muted-foreground">{a.shortcut || ""}</span>
        </button>
      ))}
    </div>
  );
}

/* ========== UI: FloatingQuickActions ========== */
export function FloatingQuickActions({ actions = [], onActionClick, ariaLabel = "Open quick actions", buttonAriaLabel = "Open quick actions", closeAriaLabel = "Close quick actions" }) {
  const [open, setOpen] = useState(false);
  return (
    <div aria-label={ariaLabel}>
      <button
        aria-label={open ? closeAriaLabel : buttonAriaLabel}
        className="fixed bottom-6 right-6 h-12 w-12 rounded-full bg-primary text-white shadow-lg"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? "×" : "≡"}
      </button>
      {open && (
        <div className="fixed bottom-24 right-6 w-72 max-h-[60vh] overflow-auto p-3 rounded-xl border bg-card shadow-xl">
          <div className="text-xs text-muted-foreground mb-2">Quick Actions</div>
          <div className="space-y-2">
            {actions.map((a) => (
              <button
                key={a.id}
                className="w-full text-left p-2 rounded-lg hover:bg-muted/40"
                onClick={() => { onActionClick?.(a); setOpen(false); }}
              >
                <div className="text-sm font-medium">{a.label}</div>
                {a.description ? <div className="text-xs text-muted-foreground">{a.description}</div> : null}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ========== UI: PageToolbar ========== */
export function PageToolbar({
  title = "",
  subtitle = "",
  tabs,              // optional: [{id,label,icon}]
  activeTab,         // optional: current tab id
  onTabChange,       // optional: (id)=>void
  overflowItems,     // optional: array of overflow menu items
  primaryActions = [],
  secondaryActions = [],
  rightNode,
  className = "",
  maxVisibleTabs = 5,
  ..._unsafeProps     // ignore unknown props to avoid leaking to DOM
}) {
  const [showOverflowTabs, setShowOverflowTabs] = React.useState(false);
  const visibleTabs = Array.isArray(tabs) ? tabs.slice(0, maxVisibleTabs) : [];
  const hiddenTabs = Array.isArray(tabs) ? tabs.slice(maxVisibleTabs) : [];

  // Render as a pure React widget; never spread unknown props onto a DOM node
  return (
    <div className={["flex flex-col md:flex-row md:items-center md:justify-between gap-3", className].join(" ")}>
      <div className="flex-1 min-w-0">
        {title ? <h2 className="text-xl font-semibold truncate">{title}</h2> : null}
        {subtitle ? <p className="text-sm text-muted-foreground">{subtitle}</p> : null}
        {/* Optional tabs */}
        {Array.isArray(tabs) && tabs.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 compact-toolbar" role="tablist" aria-label="Page sections">
            {visibleTabs.map(t => {
              const isActive = t.id === activeTab;
              return (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={isActive}
                  className={[
                    "px-3 py-1.5 rounded-md text-sm",
                    isActive ? "bg-primary text-white" : "bg-muted text-foreground hover:bg-muted/70"
                  ].join(" ")}
                  onClick={() => onTabChange?.(t.id)}
                >
                  {t.label}
                </button>
              );
            })}
            {hiddenTabs.length > 0 && (
              <div className="relative">
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={showOverflowTabs}
                  aria-controls="page-toolbar-overflow-tabs"
                  className="px-3 py-1.5 rounded-md text-sm bg-muted hover:bg-muted/70"
                  onClick={() => setShowOverflowTabs((v) => !v)}
                >
                  More
                </button>
                {showOverflowTabs && (
                  <div id="page-toolbar-overflow-tabs" role="menu" className="absolute z-10 mt-2 min-w-[12rem] bg-card border border-border rounded-md shadow-md p-2">
                    {hiddenTabs.map((t) => (
                      <button key={t.id} role="menuitem" className="w-full text-left px-3 py-2 rounded hover:bg-muted/60 text-sm" onClick={() => { setShowOverflowTabs(false); onTabChange?.(t.id); }}>
                        {t.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
      <div className="flex items-center gap-2 compact-toolbar">
        {secondaryActions.map((a) => (
          <Button key={a.key} variant="outline" size="sm" aria-label={a.ariaLabel || a.label} onClick={a.onClick}>{a.label}</Button>
        ))}
        {primaryActions.map((a) => (
          <Button key={a.key} size="sm" aria-label={a.ariaLabel || a.label} onClick={a.onClick}>{a.label}</Button>
        ))}
        {/* Simple overflow as buttons if provided */}
        {Array.isArray(overflowItems) && overflowItems.length > 0 && (
          <div className="flex items-center gap-2">
            {overflowItems.map((o) => (
              <Button key={o.key} variant="ghost" size="sm" onClick={o.onClick}>{o.label}</Button>
            ))}
          </div>
        )}
        {rightNode}
      </div>
    </div>
  );
}

/* ========== UI: QuickActionToolbar ========== */
export function QuickActionToolbar({ actions = [], context, className = "", ...props }) {
  const items = actions.length ? actions : [
    { key: "placeholder-1", label: "Action A" },
    { key: "placeholder-2", label: "Action B" },
  ];
  return (
    <div className={["flex flex-wrap items-center gap-2", className].join(" ")} {...props}>
      {items.map((a) => (
        <Button key={a.key} size="sm" variant="outline" onClick={a.onClick} aria-label={a.ariaLabel || a.label}>{a.label}</Button>
      ))}
    </div>
  );
}

/* ========== UI: RealSearchModal ========== */
export function RealSearchModal({ isOpen, onClose, onResultClick }) {
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    if (!query) return [];
    return [
      { id: "deal_1", name: "Sample Deal", type: "deal" },
      { id: "task_1", name: "Sample Task", type: "task" },
    ].filter(r => r.name.toLowerCase().includes(query.toLowerCase()));
  }, [query]);

  if (!isOpen) return null;
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg rounded-xl border bg-card p-4 shadow-xl">
        <div className="text-sm font-medium mb-2">Global Search</div>
        <input
          autoFocus
          className="w-full border rounded-md h-10 px-3 mb-3 bg-background"
          placeholder="Search…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="space-y-1">
          {results.map((r) => (
            <button key={r.id} className="w-full text-left p-2 rounded hover:bg-muted/40"
              onClick={() => onResultClick?.(r, r.type)}>
              <div className="text-sm font-medium">{r.name}</div>
              <div className="text-xs text-muted-foreground">{r.type}</div>
            </button>
          ))}
          {results.length === 0 && <div className="text-xs text-muted-foreground">No results</div>}
        </div>
        <div className="mt-3 flex justify-end">
          <Button variant="outline" size="sm" onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  );
}

/* ========== UI: ExportReportModal ========== */
export function ExportReportModal({ isOpen, onClose, onExport }) {
  const [name, setName] = useState("Executive Report");
  const [format, setFormat] = useState("pdf");
  if (!isOpen) return null;
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md rounded-xl border bg-card p-4 shadow-xl">
        <div className="text-sm font-medium mb-2">Export Report</div>
        <label className="block text-xs text-muted-foreground">Name</label>
        <input className="w-full border rounded-md h-10 px-3 mb-2 bg-background" value={name} onChange={(e) => setName(e.target.value)} />
        <label className="block text-xs text-muted-foreground">Format</label>
        <select className="w-full border rounded-md h-10 px-3 mb-3 bg-background" value={format} onChange={(e) => setFormat(e.target.value)}>
          <option value="pdf">PDF</option>
          <option value="pptx">PPTX</option>
          <option value="xlsx">XLSX</option>
        </select>
        <div className="mt-3 flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={() => onExport?.({ name, format })}>Export</Button>
        </div>
      </div>
    </div>
  );
}

/* ========== CommandPalette ========== */
export function CommandPalette({ open, onClose, actions = [] }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    if (!query) return actions;
    return actions.filter(a => (a.label || "").toLowerCase().includes(query.toLowerCase()));
  }, [query, actions]);

  if (!open) return null;
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg rounded-xl border bg-card p-4 shadow-xl">
        <div className="text-sm font-medium mb-2">Command Palette</div>
        <input
          autoFocus
          className="w-full border rounded-md h-10 px-3 mb-3 bg-background"
          placeholder="Type a command…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="space-y-1 max-h-64 overflow-auto">
          {filtered.map((a) => (
            <button key={a.id} className="w-full text-left p-2 rounded hover:bg-muted/40" onClick={() => { a.action?.(); onClose?.(); }}>
              <div className="text-sm font-medium">{a.label}</div>
              {a.description ? <div className="text-xs text-muted-foreground">{a.description}</div> : null}
            </button>
          ))}
          {filtered.length === 0 && <div className="text-xs text-muted-foreground">No matches</div>}
        </div>
        <div className="mt-3 flex justify-end">
          <Button variant="outline" size="sm" onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  );
}

/* ========== Toast hook ========== */
const ToastContext = createContext({ success: () => {}, error: () => {}, showToast: () => {} });
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const remove = useCallback((id) => setToasts((ts) => ts.filter(t => t.id !== id)), []);
  const push = useCallback((t) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((ts) => [...ts, { id, ...t }]);
    setTimeout(() => remove(id), 3000);
  }, [remove]);
  const api = useMemo(() => ({
    showToast: (t) => push(t),
    success: (msg) => push({ title: "Success", description: msg, variant: "default" }),
    error: (msg) => push({ title: "Error", description: msg, variant: "destructive" }),
  }), [push]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 space-y-2 z-50">
        {toasts.map(t => (
          <div key={t.id} className="min-w-[280px] max-w-[420px] bg-card border border-border rounded-md shadow-md p-3">
            <div className="text-sm font-semibold">{t.title}</div>
            {t.description ? <div className="text-xs text-muted-foreground">{t.description}</div> : null}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
export function useToast() { return useContext(ToastContext); }

/* ========== UserPrefsContext shim ========== */
const UserPrefsContext = createContext({
  state: {
    loaded: true,
    layout: [{ id: "executive-summary", x: 0, y: 0, w: 6, h: 4, hidden: false }, { id: "kpi-overview", x: 6, y: 0, w: 6, h: 4, hidden: false }],
    events: [],
    featureFlags: { enablePersonalization: true, enableAutoArrange: false },
  },
  saveLayout: () => {},
  setFlag: () => {},
  trackEvent: () => {},
});
export function UserPrefsProvider({ children }) {
  const [state, setState] = useState({
    loaded: true,
    layout: [{ id: "executive-summary", x: 0, y: 0, w: 6, h: 4, hidden: false }, { id: "kpi-overview", x: 6, y: 0, w: 6, h: 4, hidden: false }],
    events: [],
    featureFlags: { enablePersonalization: true, enableAutoArrange: false },
  });

  const saveLayout = useCallback((layout) => setState((s) => ({ ...s, layout })), []);
  const setFlag = useCallback((key, val) => setState((s) => ({ ...s, featureFlags: { ...s.featureFlags, [key]: val } })), []);
  const trackEvent = useCallback((name, payload) => {
    setState((s) => ({ ...s, events: [...s.events, { type: name, payload, ts: Date.now() }] }));
  }, []);

  const value = useMemo(() => ({ state, saveLayout, setFlag, trackEvent }), [state, saveLayout, setFlag, trackEvent]);
  return <UserPrefsContext.Provider value={value}>{children}</UserPrefsContext.Provider>;
}
export function useUserPrefs() { return useContext(UserPrefsContext); }

/* ========== Quick Actions service shim ========== */
export const quickActionsHandler = {
  async handleFileImport(files) {
    // Simulate async processing
    await new Promise(r => setTimeout(r, 300));
    return { success: true, message: "Files processed", results: files.map(f => ({ name: f.name, status: "ok" })) };
  },
  async handleReportExport(format, config) {
    await new Promise(r => setTimeout(r, 300));
    return { success: true, message: `Exported as ${format}`, data: { ...config, url: "#" } };
  }
};
