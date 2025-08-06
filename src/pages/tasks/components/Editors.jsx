import React, { useMemo, useState } from "react";
import { Card } from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import Select from "../../../components/ui/Select";
import { saveTask } from "../../../utils/taskRepo";

// Capacity Editor feeds constraints for assignment heuristics externally (persist locally in LS)
const CAPACITY_KEY = "smart_tasks_member_capacity_overrides_v1";
function loadCapacityOverrides() {
  try {
    const raw = localStorage.getItem(CAPACITY_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}
function saveCapacityOverrides(map) {
  try {
    localStorage.setItem(CAPACITY_KEY, JSON.stringify(map));
  } catch {}
}

export function useCapacityOverrides() {
  const [overrides, setOverrides] = useState(loadCapacityOverrides());
  const setOne = (memberId, hours) => {
    const next = { ...overrides, [memberId]: hours };
    setOverrides(next);
    saveCapacityOverrides(next);
  };
  const clearAll = () => {
    setOverrides({});
    saveCapacityOverrides({});
  };
  return { overrides, setOne, clearAll };
}

export function CapacityEditor({ team, overridesHook }) {
  const { overrides, setOne, clearAll } = overridesHook;
  return (
    <Card>
      <div className="flex items-center justify-between mb-2">
        <div className="font-semibold">Capacity Editor</div>
        <Button size="sm" variant="secondary" onClick={clearAll}>Reset</Button>
      </div>
      <div className="space-y-2">
        {team.map((m) => {
          const current = overrides[m.id] ?? m.capacityHoursPerWeek ?? 20;
          return (
            <div key={m.id} className="flex items-center gap-2">
              <div className="flex-1 text-sm">
                <div className="font-medium">{m.name}</div>
                <div className="text-xs text-muted-foreground">{m.role} • TZ {m.timezone}</div>
              </div>
              <div className="w-40">
                <Input
                  type="number"
                  min={0}
                  value={current}
                  onChange={(e) => setOne(m.id, Number(e.target.value || 0))}
                />
              </div>
              <div className="text-xs text-muted-foreground w-28">hrs remaining</div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

// Holidays Editor for deadline nudging
const HOLIDAYS_KEY = "smart_tasks_holidays_v1";
function loadHolidays() {
  try {
    const raw = localStorage.getItem(HOLIDAYS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
function saveHolidays(list) {
  try {
    localStorage.setItem(HOLIDAYS_KEY, JSON.stringify(list));
  } catch {}
}

export function useHolidays() {
  const [holidays, setHolidays] = useState(loadHolidays());
  const add = (iso) => {
    if (!iso) return;
    const next = Array.from(new Set([...(holidays || []), iso]));
    setHolidays(next);
    saveHolidays(next);
  };
  const remove = (iso) => {
    const next = (holidays || []).filter((h) => h !== iso);
    setHolidays(next);
    saveHolidays(next);
  };
  const clearAll = () => {
    setHolidays([]);
    saveHolidays([]);
  };
  return { holidays, add, remove, clearAll };
}

export function HolidaysEditor({ hook }) {
  const { holidays, add, remove, clearAll } = hook;
  const [newDate, setNewDate] = useState("");

  return (
    <Card>
      <div className="flex items-center justify-between mb-2">
        <div className="font-semibold">Holidays</div>
        <Button size="sm" variant="secondary" onClick={clearAll}>Clear</Button>
      </div>
      <div className="flex gap-2 mb-2">
        <Input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} />
        <Button size="sm" onClick={() => { add(newDate); setNewDate(""); }}>Add</Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {(holidays || []).length === 0 ? (
          <div className="text-sm text-muted-foreground">No holidays configured</div>
        ) : (
          holidays.map((h) => (
            <div key={h} className="px-2 py-1 text-xs border rounded bg-muted/50 flex items-center gap-2">
              <span>{h}</span>
              <button className="text-destructive" onClick={() => remove(h)}>✕</button>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}

// In-place Task Editor
export function TaskInlineEditor({ task, team, onSaved }) {
  const [draft, setDraft] = useState({ ...task });

  const onChange = (key, val) => setDraft((d) => ({ ...d, [key]: val }));

  const save = () => {
    const updated = saveTask(draft);
    onSaved?.(updated);
  };

  return (
    <Card>
      <div className="flex items-center justify-between mb-3">
        <div className="font-semibold">Edit Task</div>
        <Button size="sm" onClick={save}>Save</Button>
      </div>
      <div className="space-y-3">
        <div>
          <div className="text-xs mb-1">Title</div>
          <Input value={draft.title} onChange={(e) => onChange("title", e.target.value)} />
        </div>
        <div>
          <div className="text-xs mb-1">Description</div>
          <textarea className="w-full border rounded p-2 text-sm" rows={4} value={draft.description || ""} onChange={(e) => onChange("description", e.target.value)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <div className="text-xs mb-1">Priority</div>
            <Select value={draft.priority || "normal"} onChange={(e) => onChange("priority", e.target.value)}>
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </Select>
          </div>
          <div>
            <div className="text-xs mb-1">Status</div>
            <Select value={draft.status || "todo"} onChange={(e) => onChange("status", e.target.value)}>
              <option value="todo">To do</option>
              <option value="in_progress">In progress</option>
              <option value="blocked">Blocked</option>
              <option value="done">Done</option>
            </Select>
          </div>
          <div>
            <div className="text-xs mb-1">Estimate (hours)</div>
            <Input type="number" min={0} value={draft.estimateHours || ""} onChange={(e) => onChange("estimateHours", Number(e.target.value || 0))} />
          </div>
          <div>
            <div className="text-xs mb-1">Due date</div>
            <Input type="date" value={draft.dueAt ? new Date(draft.dueAt).toISOString().slice(0, 10) : ""} onChange={(e) => onChange("dueAt", e.target.value ? new Date(e.target.value).toISOString() : undefined)} />
          </div>
          <div>
            <div className="text-xs mb-1">Assignee</div>
            <Select value={draft.assigneeId || ""} onChange={(e) => onChange("assigneeId", e.target.value || undefined)}>
              <option value="">Unassigned</option>
              {team.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </Select>
          </div>
          <div>
            <div className="text-xs mb-1">Skills Required (comma-separated)</div>
            <Input value={(draft.skillsRequired || []).join(", ")} onChange={(e) => onChange("skillsRequired", e.target.value.split(",").map((x) => x.trim()).filter(Boolean))} placeholder="e.g., react, api" />
          </div>
        </div>
        <div>
          <div className="text-xs mb-1">Tags (comma-separated)</div>
          <Input value={(draft.tags || []).join(", ")} onChange={(e) => onChange("tags", e.target.value.split(",").map((x) => x.trim()).filter(Boolean))} />
        </div>
      </div>
    </Card>
  );
}
