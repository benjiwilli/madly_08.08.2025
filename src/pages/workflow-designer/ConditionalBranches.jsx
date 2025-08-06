import React, { useMemo } from "react";
import { Card } from "../../components/ui/Card.jsx";
import Select from "../../components/ui/Select.jsx";
import Input from "../../components/ui/Input.jsx";
import Button from "../../components/ui/Button.jsx";

/**
 * Simple expression builder for Week 2 baseline.
 * Expression shape: { field: string, op: 'equals'|'contains'|'gt'|'lt'|'in', value: any }
 * This component edits an edge's condition.
 */

const OPS = [
  { value: "equals", label: "equals" },
  { value: "contains", label: "contains" },
  { value: "gt", label: ">" },
  { value: "lt", label: "<" },
  { value: "in", label: "in" },
];

export default function ConditionalBranches({ edge, onChange, onClear }) {
  const expr = edge?.condition || { field: "", op: "equals", value: "" };

  const canSave = useMemo(() => {
    if (!expr.field) return false;
    if (!expr.op) return false;
    if (expr.value === undefined) return false;
    return true;
  }, [expr]);

  const update = (patch) => {
    const next = { ...expr, ...patch };
    onChange?.(next);
  };

  return (
    <Card className="p-3 space-y-3">
      <div className="font-semibold">Branch Condition</div>
      <div className="grid grid-cols-3 gap-2">
        <Input
          placeholder="field (e.g., deal.stage)"
          value={expr.field}
          onChange={(e) => update({ field: e.target.value })}
        />
        <Select value={expr.op} onChange={(e) => update({ op: e.target.value })}>
          {OPS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
        <Input
          placeholder="value"
          value={String(expr.value ?? "")}
          onChange={(e) => update({ value: coerceValue(e.target.value) })}
        />
      </div>
      <div className="flex gap-2">
        <Button disabled={!canSave} onClick={() => onChange?.(expr)}>Save Condition</Button>
        <Button variant="secondary" onClick={() => onChange?.(expr)}>Apply</Button>
        <Button variant="danger" onClick={onClear}>Clear</Button>
      </div>
      <div className="text-xs text-muted-foreground">
        Supported ops: equals, contains, &gt;, &lt;, in (comma-separated values)
      </div>
    </Card>
  );
}

function coerceValue(v) {
  // try number
  if (v === "") return "";
  const num = Number(v);
  if (!Number.isNaN(num) && String(num) === v.trim()) return num;
  // arrays for "in": accept comma-separated strings; handled in evaluator later
  return v;
}
