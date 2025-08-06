import React, { useMemo } from "react";
import { Card } from "../../components/ui/Card.jsx";
import Input from "../../components/ui/Input.jsx";
import Select from "../../components/ui/Select.jsx";
import Button from "../../components/ui/Button.jsx";
import { nodeLibrary } from "../../utils/workflow.js";

/**
 * NodeInspector
 * Week 2 baseline: schema-driven simple form based on nodeLibrary defaultConfig.
 * Props:
 *  - node: selected node object
 *  - onChange: (updatedNode) => void
 *  - onClose: () => void
 */
export default function NodeInspector({ node, onChange, onClose }) {
  const schema = useMemo(() => (node ? nodeLibrary()[node.type] : null), [node]);
  const config = node?.config || {};
  const fields = useMemo(() => Object.keys(schema?.defaultConfig || {}), [schema]);

  if (!node) {
    return (
      <Card className="p-3">
        <div className="text-muted-foreground">No node selected</div>
      </Card>
    );
  }

  const update = (key, value) => {
    const next = { ...node, config: { ...(node.config || {}), [key]: value } };
    onChange?.(next);
  };

  return (
    <Card className="p-3 space-y-3">
      <div className="flex items-center justify-between">
        <div className="font-semibold">Inspector: {node.label || node.type}</div>
        <Button variant="secondary" onClick={onClose}>Close</Button>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium">Label</label>
        <Input
          value={node.label || ""}
          onChange={(e) => onChange?.({ ...node, label: e.target.value })}
          placeholder="Node label"
        />
      </div>

      {fields.length === 0 ? (
        <div className="text-muted-foreground text-sm">No configurable fields for this node.</div>
      ) : (
        <div className="space-y-2">
          <div className="text-sm font-medium">Configuration</div>
          {fields.map((key) => (
            <ConfigField
              key={key}
              name={key}
              value={config[key]}
              onChange={(v) => update(key, v)}
            />
          ))}
        </div>
      )}

      <ValidationHints node={node} />
    </Card>
  );
}

function ConfigField({ name, value, onChange }) {
  // Minimal heuristic: basic input types by key naming convention.
  if (typeof value === "number" || /duration|hours|count|limit/i.test(name)) {
    return (
      <div className="grid grid-cols-3 gap-2 items-center">
        <label className="text-sm text-foreground col-span-1">{name}</label>
        <Input
          type="number"
          className="col-span-2"
          value={value ?? 0}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      </div>
    );
  }

  if (/url/i.test(name)) {
    return (
      <div className="grid grid-cols-3 gap-2 items-center">
        <label className="text-sm text-foreground col-span-1">{name}</label>
        <Input
          type="url"
          className="col-span-2"
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://..."
        />
      </div>
    );
  }

  if (/method/i.test(name)) {
    return (
      <div className="grid grid-cols-3 gap-2 items-center">
        <label className="text-sm text-foreground col-span-1">{name}</label>
        <Select
          className="col-span-2"
          value={value ?? "POST"}
          onChange={(e) => onChange(e.target.value)}
        >
          <option>GET</option>
          <option>POST</option>
          <option>PUT</option>
          <option>PATCH</option>
          <option>DELETE</option>
        </Select>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-2 items-center">
      <label className="text-sm text-foreground col-span-1">{name}</label>
      <Input
        className="col-span-2"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function ValidationHints({ node }) {
  const hints = [];
  if (node.type === "Webhook" && !node.config?.url) {
    hints.push("Webhook requires a valid URL.");
  }
  if (node.type === "Task" && !node.config?.title) {
    hints.push("Task should have a title.");
  }
  return hints.length ? (
    <div className="p-2 border border-yellow-300 rounded bg-warning/5 text-yellow-800 text-sm">
      <div className="font-medium mb-1">Hints</div>
      <ul className="list-disc list-inside">
        {hints.map((h, i) => <li key={i}>{h}</li>)}
      </ul>
    </div>
  ) : null;
}
