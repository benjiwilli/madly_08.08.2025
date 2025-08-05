import React, { useMemo, useState } from "react";
import PropTypes from "prop-types";
import Button from "../../../components/ui/Button";
import Icon from "../../../components/AppIcon";
import { sanitizeName } from "../../../utils/modeling";

function Row({ name, cellKey, onRemove, onEdit }) {
  const [editing, setEditing] = useState(false);
  const [localName, setLocalName] = useState(name);
  const [localCell, setLocalCell] = useState(cellKey);

  const commit = () => {
    const n = sanitizeName(localName);
    if (!n) return;
    if (!/^[A-Z]+[1-9][0-9]*$/.test(localCell)) return; // basic A1 validation
    onEdit(n, localCell);
    setEditing(false);
  };

  return (
    <div className="flex items-center gap-2 py-1">
      {editing ? (
        <>
          <input
            className="px-2 py-1 border border-border rounded text-xs w-28"
            value={localName}
            onChange={(e) => setLocalName(e.target.value)}
            placeholder="NAME"
          />
          <input
            className="px-2 py-1 border border-border rounded text-xs w-24"
            value={localCell}
            onChange={(e) => setLocalCell(e.target.value.toUpperCase())}
            placeholder="B13"
          />
          <Button size="xs" variant="default" onClick={commit} iconName="Check" />
          <Button size="xs" variant="ghost" onClick={() => setEditing(false)} iconName="X" />
        </>
      ) : (
        <>
          <div className="text-xs font-mono min-w-[7rem]">{name}</div>
          <div className="text-xs text-muted-foreground min-w-[3.5rem]">{cellKey}</div>
          <div className="ml-auto flex items-center gap-1">
            <Button
              size="xs"
              variant="ghost"
              onClick={() => setEditing(true)}
              iconName="Pencil"
              title="Edit"
            />
            <Button
              size="xs"
              variant="ghost"
              onClick={() => onRemove(name)}
              iconName="Trash2"
              title="Remove"
            />
          </div>
        </>
      )}
    </div>
  );
}

Row.propTypes = {
  name: PropTypes.string.isRequired,
  cellKey: PropTypes.string.isRequired,
  onRemove: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
};

export default function NamedRangeManager({ namedRanges, onAdd, onRemove, onUpdate }) {
  const [name, setName] = useState("");
  const [cell, setCell] = useState("");

  const items = useMemo(() => {
    const entries = Object.entries(namedRanges || {});
    entries.sort(([a], [b]) => a.localeCompare(b));
    return entries;
  }, [namedRanges]);

  const handleAdd = () => {
    const n = sanitizeName(name);
    const c = (cell || "").toUpperCase().trim();
    if (!n) return;
    if (!/^[A-Z]+[1-9][0-9]*$/.test(c)) return;
    onAdd(n, c);
    setName("");
    setCell("");
  };

  return (
    <div className="border border-border rounded-xl bg-card p-3 lg:p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Icon name="Tag" size={16} />
          <h3 className="font-semibold">Named Ranges</h3>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <input
          className="px-2 py-1 border border-border rounded text-xs flex-1"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name (e.g., EBITDA_MARGIN)"
        />
        <input
          className="px-2 py-1 border border-border rounded text-xs w-28"
          value={cell}
          onChange={(e) => setCell(e.target.value)}
          placeholder="Cell (e.g., B15)"
        />
        <Button size="sm" onClick={handleAdd} iconName="Plus" className="whitespace-nowrap">
          Add
        </Button>
      </div>

      <div className="divide-y divide-border">
        {items.length === 0 ? (
          <div className="text-xs text-muted-foreground">No named ranges yet.</div>
        ) : (
          items.map(([n, meta]) => (
            <Row
              key={n}
              name={n}
              cellKey={meta?.cellKey || ""}
              onRemove={onRemove}
              onEdit={onUpdate}
            />
          ))
        )}
      </div>

      <div className="text-xs text-muted-foreground mt-2">
        Use names in formulas, e.g. =EBITDA_MARGIN * 100 or =WACC * A10
      </div>
    </div>
  );
}

NamedRangeManager.propTypes = {
  namedRanges: PropTypes.object.isRequired,
  onAdd: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
  onUpdate: PropTypes.func.isRequired,
};
