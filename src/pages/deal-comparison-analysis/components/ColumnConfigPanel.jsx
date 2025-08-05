import React from "react";
import Button from "../../../components/ui/Button";

/**
 * ColumnConfigPanel
 * Lets users choose which columns/metrics to show, reorder, pin, and save as a preset.
 * Props:
 *  - availableColumns: [{key,label,group,defaultVisible}]
 *  - visibleColumns: string[] (keys)
 *  - pinned: { left: string[], right: string[] }
 *  - onChangeVisible: (keys: string[]) => void
 *  - onPin: (side: 'left'|'right'|'none', key: string) => void
 *  - onReorder: (sourceIndex: number, destIndex: number) => void
 *  - onSavePreset: (name: string) => void
 *  - onApplyPreset: (name: string) => void
 *  - presets: string[]
 */
export default function ColumnConfigPanel({
  availableColumns = [],
  visibleColumns = [],
  pinned = { left: [], right: [] },
  onChangeVisible,
  onPin,
  onReorder,
  onSavePreset,
  onApplyPreset,
  presets = []
}) {
  const [filter, setFilter] = React.useState("");
  const [presetName, setPresetName] = React.useState("");

  const filtered = React.useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return availableColumns;
    return availableColumns.filter(
      (c) =>
        c.label?.toLowerCase().includes(q) ||
        c.key?.toLowerCase().includes(q) ||
        c.group?.toLowerCase().includes(q)
    );
  }, [availableColumns, filter]);

  const toggleVisible = (key) => {
    if (visibleColumns.includes(key)) {
      onChangeVisible(visibleColumns.filter((k) => k !== key));
    } else {
      onChangeVisible([...visibleColumns, key]);
    }
  };

  return (
    <div className="bg-card border border-border rounded-lg p-3">
      <div className="flex items-center gap-3 mb-3">
        <input
          type="text"
          placeholder="Search columns..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="flex-1 border rounded px-2 py-1 text-sm bg-background"
          aria-label="Search columns"
          id="column-search"
        />

        <div className="flex items-center gap-2">
          <label htmlFor="preset-name-input" className="sr-only">Preset name</label>
          <input
            id="preset-name-input"
            type="text"
            placeholder="Preset name"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            className="border rounded px-2 py-1 text-sm bg-background"
            aria-label="Enter preset name for saving column configuration"
          />
          <Button 
            size="sm" 
            variant="outline" 
            onClick={() => presetName && onSavePreset(presetName)}
            aria-label="Save current column configuration as preset"
            disabled={!presetName.trim()}
          >
            Save Preset
          </Button>
          {presets.length > 0 && (
            <select
              className="border rounded px-2 py-1 text-sm bg-background"
              defaultValue=""
              onChange={(e) => e.target.value && onApplyPreset(e.target.value)}
              aria-label="Apply a saved column preset"
              id="preset-selector"
            >
              <option value="" disabled>
                Apply preset…
              </option>
              {presets.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <section className="border border-border rounded-lg" aria-labelledby="available-columns-heading">
          <h3 id="available-columns-heading" className="bg-muted px-3 py-2 border-b border-border text-xs font-medium text-muted-foreground">
            Available Columns
          </h3>
          <ul className="max-h-64 overflow-auto divide-y divide-border">
            {filtered.map((col) => {
              const active = visibleColumns.includes(col.key);
              const leftPinned = pinned.left.includes(col.key);
              const rightPinned = pinned.right.includes(col.key);
              let pinValue = "none";
              if (leftPinned) {
                pinValue = "left";
              } else if (rightPinned) {
                pinValue = "right";
              }
              return (
                <li key={col.key} className="flex items-center justify-between px-3 py-2 text-sm">
                  <div className="flex-1">
                    <div className="font-medium text-foreground">{col.label}</div>
                    <div className="text-xs text-muted-foreground">{col.group || "General"}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="xs"
                      variant={active ? "default" : "outline"}
                      onClick={() => toggleVisible(col.key)}
                      aria-label={`${active ? "Hide" : "Show"} ${col.label} column`}
                    >
                      {active ? "Hide" : "Show"}
                    </Button>
                    <select
                      className="border rounded px-2 py-1 text-xs bg-background"
                      value={pinValue}
                      onChange={(e) => onPin(e.target.value, col.key)}
                      aria-label={`Pin ${col.label} column`}
                    >
                      <option value="none">No Pin</option>
                      <option value="left">Pin Left</option>
                      <option value="right">Pin Right</option>
                    </select>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="border border-border rounded-lg" aria-labelledby="visible-order-heading">
          <h3 id="visible-order-heading" className="bg-muted px-3 py-2 border-b border-border text-xs font-medium text-muted-foreground">
            Visible Order
          </h3>
          <ul className="max-h-64 overflow-auto divide-y divide-border">
            {visibleColumns.map((key, idx) => {
              const col = availableColumns.find((c) => c.key === key);
              if (!col) return null;
              return (
                <li key={key} className="flex items-center justify-between px-3 py-2 text-sm">
                  <div className="flex-1">
                    <div className="font-medium text-foreground">{col.label}</div>
                    <div className="text-xs text-muted-foreground">{col.group || "General"}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => idx > 0 && onReorder(idx, idx - 1)}
                      disabled={idx === 0}
                      aria-label={`Move ${col.label} up in order`}
                    >
                      ↑
                    </Button>
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => idx < visibleColumns.length - 1 && onReorder(idx, idx + 1)}
                      disabled={idx === visibleColumns.length - 1}
                      aria-label={`Move ${col.label} down in order`}
                    >
                      ↓
                    </Button>
                    <Button 
                      size="xs" 
                      variant="ghost" 
                      onClick={() => onChangeVisible(visibleColumns.filter((k) => k !== key))}
                      aria-label={`Remove ${col.label} from visible columns`}
                    >
                      Remove
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
