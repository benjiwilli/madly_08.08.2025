import React, { useEffect, useMemo, useState } from "react";
import { Card } from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Modal from "../../components/ui/Modal";
import EmptyState from "../../components/ui/EmptyState";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import PageScaffold from "../../components/layout/PageScaffold";
import PageToolbar from "../../components/layout/PageToolbar";
import { MetricCard, AlertRow } from "../../components/ui";
import { trackEvent } from "../../utils/analytics";
import { listTasks, saveTask, deleteTask, getTask, markTaskCompleted, exportTasks, importTasks } from "../../utils/taskRepo";
import { getDemoTeam } from "../../utils/demoData/teams";
import { assignTasks, suggestDeadline, suggestNextActions } from "../../utils/ai-ml";
import { CapacityEditor, useCapacityOverrides, HolidaysEditor, useHolidays, TaskInlineEditor } from "./components/Editors";
import BulkActions from "./components/BulkActions";

function useTasks(initialFilters = {}) {
  const [filters, setFilters] = useState({ status: undefined, search: "", assigneeId: undefined, sort: "updatedAt_desc", ...initialFilters });
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [storageError, setStorageError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [debounced, setDebounced] = useState(filters.search || "");

  // debounce search
  useEffect(() => {
    const id = setTimeout(() => setDebounced(searchTerm), 300);
    return () => clearTimeout(id);
  }, [searchTerm]);

  const refresh = () => {
    setLoading(true);
    try {
      const data = listTasks({ ...filters, search: debounced });
      setTasks(data);
      setStorageError(null);
    } catch (e) {
      setStorageError("Local storage is not available. Using a temporary in-memory store for this session.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.status, filters.assigneeId, filters.sort, debounced]);

  // keep filters.search in sync with debounced
  useEffect(() => {
    setFilters((f) => ({ ...f, search: debounced }));
  }, [debounced]);

  return { tasks, loading, refresh, filters, setFilters, searchTerm, setSearchTerm, storageError };
}

function NewTaskModal({ open, onClose, onCreate }) {
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [priority, setPriority] = useState("normal");
  const [estimate, setEstimate] = useState("");

  useEffect(() => {
    if (!open) {
      setTitle("");
      setDesc("");
      setPriority("normal");
      setEstimate("");
    }
  }, [open]);

  const create = () => {
    const t = {
      title: title || "Untitled Task",
      description: desc,
      priority,
      estimateHours: estimate ? Number(estimate) : undefined,
      status: "todo",
    };
    const saved = saveTask(t);
    trackEvent("task_created", { taskId: saved.id, priority: saved.priority });
    onCreate?.(saved);
    onClose?.();
  };

  return (
    <Modal isOpen={open} onClose={onClose} title="New Task">
      <div className="space-y-3">
        <div>
          <div className="text-sm mb-1">Title</div>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Prepare diligence checklist" />
        </div>
        <div>
          <div className="text-sm mb-1">Description</div>
          <textarea className="w-full border rounded p-2 text-sm" rows={4} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Acceptance criteria, context..." />
        </div>
        <div className="flex gap-3">
          <div className="flex-1">
            <div className="text-sm mb-1">Priority</div>
            <Select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </Select>
          </div>
          <div className="flex-1">
            <div className="text-sm mb-1">Estimate (hours)</div>
            <Input type="number" min={1} value={estimate} onChange={(e) => setEstimate(e.target.value)} placeholder="e.g., 6" />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={create}>Create</Button>
        </div>
      </div>
    </Modal>
  );
}

function TaskList({ tasks, onSelect, selectedId, selectedIds, onToggle, onToggleAll }) {
  if (!tasks?.length) {
    return (
      <div className="bg-card border border-border rounded-xl shadow-sm">
        <div className="rhythm-card">
          <EmptyState
            title="No tasks found"
            description="Create a new task to get started. You can import/export and apply smart suggestions."
          />
        </div>
      </div>
    );
  }
  const allSelected = tasks.length > 0 && tasks.every((t) => selectedIds.includes(t.id));
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 px-2 text-sm text-muted-foreground">
        <input type="checkbox" checked={allSelected} onChange={(e) => onToggleAll?.(e.target.checked)} />
        <span>Select all</span>
      </div>
      {tasks.map((t) => (
        <div
          key={t.id}
          className={`bg-card border border-border rounded-xl shadow-sm p-3 cursor-pointer ${selectedId === t.id ? "ring-2 ring-ring" : "hover:bg-card/60"}`}
          onClick={() => onSelect?.(t.id)}
        >
          <div className="flex items-start gap-3">
            <input type="checkbox" className="mt-1" checked={selectedIds.includes(t.id)} onChange={(e) => { e.stopPropagation(); onToggle?.(t.id, e.target.checked); }} />
            <div className="flex-1">
              <div className="flex justify-between items-center">
                <div className="font-medium">{t.title}</div>
                <div className="text-xs text-muted-foreground">{t.updatedAt ? new Date(t.updatedAt).toLocaleString() : ""}</div>
              </div>
              <div className="text-sm text-muted-foreground line-clamp-2">{t.description}</div>
              <div className="text-xs mt-1 flex gap-3 text-muted-foreground">
                <span>Status: {t.status}</span>
                <span>Priority: {t.priority}</span>
                {t.dueAt && <span>Due: {new Date(t.dueAt).toLocaleDateString()}</span>}
                {t.assigneeId && <span>Assignee: {t.assigneeId}</span>}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Filters({ filters, setFilters, team, searchTerm, setSearchTerm }) {
  return (
    <div className="flex gap-2 items-end">
      <div className="flex-1">
        <div className="text-xs mb-1">Search</div>
        <Input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search title, description, tags..." />
      </div>
      <div>
        <div className="text-xs mb-1">Status</div>
        <Select value={filters.status || ""} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value || undefined }))}>
          <option value="">All</option>
          <option value="todo">To do</option>
          <option value="in_progress">In progress</option>
          <option value="blocked">Blocked</option>
          <option value="done">Done</option>
        </Select>
      </div>
      <div>
        <div className="text-xs mb-1">Assignee</div>
        <Select value={filters.assigneeId || ""} onChange={(e) => setFilters((f) => ({ ...f, assigneeId: e.target.value || undefined }))}>
          <option value="">All</option>
          {team.map((m) => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </Select>
      </div>
      <div>
        <div className="text-xs mb-1">Sort</div>
        <Select value={filters.sort} onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value }))}>
          <option value="updatedAt_desc">Updated ↓</option>
          <option value="updatedAt_asc">Updated ↑</option>
          <option value="createdAt_desc">Created ↓</option>
          <option value="createdAt_asc">Created ↑</option>
          <option value="dueAt_asc">Due ↑</option>
          <option value="dueAt_desc">Due ↓</option>
          <option value="priority_desc">Priority ↓</option>
          <option value="priority_asc">Priority ↑</option>
        </Select>
      </div>
    </div>
  );
}

function IntelligentAssignment({ tasks, team, onApplied, refresh, capacityOverrides }) {
  const [applying, setApplying] = useState(false);
  const suggestions = useMemo(
    () => assignTasks(tasks, team, { remainingCapacity: capacityOverrides }),
    [tasks, team, capacityOverrides]
  );

  const apply = async () => {
    setApplying(true);
    try {
      const applied = [];
      for (const s of suggestions) {
        if (s.memberId && s.taskId) {
          const t = getTask(s.taskId);
          if (!t) continue;
          const updated = saveTask({ ...t, assigneeId: s.memberId });
          trackEvent("assignment_applied", { taskId: updated.id, memberId: s.memberId, confidence: s.confidence });
          applied.push(updated);
        }
      }
      onApplied?.(applied);
      refresh?.();
    } finally {
      setApplying(false);
    }
  };

  if (!suggestions?.length) return null;

  return (
    <Card>
      <div className="font-semibold mb-2">Intelligent Assignment</div>
      <div className="space-y-2">
        {suggestions.map((s) => (
          <div key={s.taskId} className="text-sm border rounded p-2">
            <div>Task: <span className="font-medium">{tasks.find((t) => t.id === s.taskId)?.title}</span></div>
            <div>Suggested Assignee: <span className="font-medium">{team.find((m) => m.id === s.memberId)?.name || "None"}</span> {s.memberId ? `(conf: ${Math.round(s.confidence * 100)}%)` : ""}</div>
            <div className="text-xs text-muted-foreground">Reasons: {s.reasons.join("; ")}</div>
          </div>
        ))}
      </div>
      <div className="flex justify-end mt-3">
        <Button disabled={applying} onClick={apply}>{applying ? "Applying..." : "Apply Assignments"}</Button>
      </div>
    </Card>
  );
}

function AutomatedDeadlines({ tasks, onApplied, refresh, holidaysHook }) {
  const [bench, setBench] = useState({ hoursPerDay: 6, defaultBusinessDays: 3 });
  const [applying, setApplying] = useState(false);
  const suggestions = useMemo(() => {
    return tasks.map((t) => ({ taskId: t.id, ...suggestDeadline(t, bench, { holidays: holidaysHook.holidays || [] }) }));
  }, [tasks, bench, holidaysHook.holidays]);

  const apply = async () => {
    setApplying(true);
    try {
      const applied = [];
      for (const s of suggestions) {
        const t = getTask(s.taskId);
        if (!t) continue;
        const updated = saveTask({ ...t, dueAt: s.dueAt });
        trackEvent("deadline_applied", { taskId: updated.id, dueAt: s.dueAt, confidence: s.confidence });
        applied.push(updated);
      }
      onApplied?.(applied);
      refresh?.();
    } finally {
      setApplying(false);
    }
  };

  return (
    <Card>
      <div className="font-semibold mb-2">Automated Deadlines</div>
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div>
          <div className="text-xs mb-1">Hours per day</div>
          <Input type="number" min={1} value={bench.hoursPerDay} onChange={(e) => setBench((b) => ({ ...b, hoursPerDay: Number(e.target.value || 1) }))} />
        </div>
        <div>
          <div className="text-xs mb-1">Default business days</div>
          <Input type="number" min={1} value={bench.defaultBusinessDays} onChange={(e) => setBench((b) => ({ ...b, defaultBusinessDays: Number(e.target.value || 1) }))} />
        </div>
      </div>
      <div className="space-y-2">
        {suggestions.map((s) => {
          const t = tasks.find((x) => x.id === s.taskId);
          return (
            <div key={s.taskId} className="text-sm border rounded p-2">
              <div>Task: <span className="font-medium">{t?.title}</span></div>
              <div>Suggested Due: <span className="font-medium">{new Date(s.dueAt).toLocaleDateString()}</span> (conf: {Math.round(s.confidence * 100)}%)</div>
              <div className="text-xs text-muted-foreground">Reasons: {s.reasons.join("; ")}</div>
            </div>
          );
        })}
      </div>
      <div className="flex justify-end mt-3">
        <Button disabled={applying} onClick={apply}>{applying ? "Applying..." : "Apply Deadlines"}</Button>
      </div>
    </Card>
  );
}

function ContextualSuggestions({ task, onApplied, refresh }) {
  const suggestions = useMemo(() => suggestNextActions({ task }), [task]);

  const apply = (s) => {
    const action = s.action?.type;
    if (action === "update_status") {
      const updated = saveTask({ ...task, status: s.action.to });
      trackEvent("suggestion_applied", { taskId: updated.id, type: "update_status", to: s.action.to });
      onApplied?.(updated);
      refresh?.();
    } else if (action === "open_deadline_suggester") {
      // No-op here; handled by AutomatedDeadlines component at list-level
    } else if (action === "open_assignment_panel") {
      // This UI keeps assignment suggestions in IntelligentAssignment
    } else if (action === "add_subtasks_template") {
      const updated = saveTask({ ...task, tags: Array.from(new Set([...(task.tags || []), "checklist:standard_execution"])) });
      trackEvent("suggestion_applied", { taskId: updated.id, type: "add_subtasks_template" });
      onApplied?.(updated);
      refresh?.();
    } else if (action === "archive_and_retrospect") {
      // Tag as archived
      const updated = saveTask({ ...task, tags: Array.from(new Set([...(task.tags || []), "archived"])) });
      trackEvent("suggestion_applied", { taskId: updated.id, type: "archive" });
      onApplied?.(updated);
      refresh?.();
    }
  };

  if (!task) return null;

  return (
    <Card>
      <div className="font-semibold mb-2">Contextual Suggestions</div>
      {!suggestions?.length ? (
        <div className="text-sm text-muted-foreground">No suggestions available</div>
      ) : (
        <div className="space-y-2">
          {suggestions.map((s, idx) => (
            <div key={idx} className="border rounded p-2">
              <div className="flex justify-between items-center">
                <div className="text-sm font-medium">{s.label}</div>
                <div className="text-xs text-muted-foreground">conf: {Math.round(s.confidence * 100)}%</div>
              </div>
              <div className="text-xs text-muted-foreground mb-2">Reasons: {s.reasons.join("; ")}</div>
              <div className="flex justify-end">
                <Button size="sm" onClick={() => apply(s)}>Apply</Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

function ProgressVisualization({ tasks }) {
  const counts = useMemo(() => {
    const c = { todo: 0, in_progress: 0, blocked: 0, done: 0 };
    for (const t of tasks) {
      const s = String(t.status || "todo");
      if (c[s] !== undefined) c[s] += 1;
    }
    return c;
  }, [tasks]);

  const total = tasks.length || 1;

  const Segment = ({ label, count, color }) => {
    const pct = Math.round((count / total) * 100);
    return (
      <div className="flex items-center gap-2">
        <div className={`h-2 rounded`} style={{ width: `${pct}%`, backgroundColor: color }} />
        <div className="text-xs text-muted-foreground w-20">{label}: {count}</div>
      </div>
    );
  };

  return (
    <Card>
      <div className="font-semibold mb-2">Progress</div>
      <div className="space-y-2">
        <Segment label="To do" count={counts.todo} color="#cbd5e1" />
        <Segment label="In progress" count={counts.in_progress} color="#60a5fa" />
        <Segment label="Blocked" count={counts.blocked} color="#f97316" />
        <Segment label="Done" count={counts.done} color="#22c55e" />
      </div>
    </Card>
  );
}

export default function SmartTaskManager() {
  const { tasks, loading, refresh, filters, setFilters, searchTerm, setSearchTerm, storageError } = useTasks();
  const [selectedId, setSelectedId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const team = getDemoTeam();
  const capacityOverrides = useCapacityOverrides();
  const holidaysHook = useHolidays();
  const [selectedIds, setSelectedIds] = useState([]);
  const toggleOne = (id, checked) => {
    setSelectedIds((ids) => {
      const set = new Set(ids);
      if (checked) set.add(id); else set.delete(id);
      return Array.from(set.values());
    });
  };
  const toggleAll = (checked) => {
    if (!checked) return setSelectedIds([]);
    setSelectedIds(tasks.map((t) => t.id));
  };

  useEffect(() => {
    trackEvent("tasks_manager_opened", { ts: Date.now() });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedId) {
      const exists = getTask(selectedId);
      if (!exists) setSelectedId(null);
    }
  }, [tasks, selectedId]);

  const selectedTask = useMemo(() => tasks.find((t) => t.id === selectedId) || null, [tasks, selectedId]);

  const remove = (id) => {
    deleteTask(id);
    refresh();
  };

  const complete = (id) => {
    const updated = markTaskCompleted(id);
    trackEvent("task_completed", { taskId: updated?.id });
    refresh();
  };

  const handleExport = () => {
    const payload = exportTasks();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tasks_export.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (file) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const json = JSON.parse(reader.result);
        importTasks(json, { merge: true });
        refresh();
      } catch {
        // ignore
      }
    };
    reader.readAsText(file);
  };

  const taskCounts = useMemo(() => {
    const counts = { total: tasks.length || 0, active: 0, blocked: 0, done: 0 };
    for (const t of tasks) {
      if (t.status === "done") counts.done += 1;
      else if (t.status === "blocked") counts.blocked += 1;
      else counts.active += 1;
    }
    return counts;
  }, [tasks]);

  return (
    <PageScaffold
      header={
        <div>
          <PageToolbar
            title="Smart Task Manager"
            tabs={[
              { id: 'inbox', label: 'Inbox', icon: 'Inbox' },
              { id: 'active', label: 'Active', icon: 'ListChecks' },
              { id: 'completed', label: 'Completed', icon: 'CheckCircle' },
            ]}
            activeTab={'active'}
            onTabChange={(id) => {
              // simple mapping demo; wire to filters if needed
              if (id === 'completed') setFilters((f) => ({ ...f, status: "done" }));
              else if (id === 'active') setFilters((f) => ({ ...f, status: undefined }));
              else if (id === 'inbox') setFilters((f) => ({ ...f, status: "todo" }));
            }}
            maxVisibleTabs={5}
            primaryActions={[
              { key: 'new', label: 'New Task', icon: 'Plus', onClick: () => setModalOpen(true) },
              { key: 'export', label: 'Export', icon: 'Download', onClick: handleExport },
            ]}
            secondaryActions={[
              { 
                key: 'import', 
                label: 'Import', 
                icon: 'Upload',
                onClick: () => {
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.accept = 'application/json';
                  input.onchange = (e) => e.target.files?.[0] && handleImport(e.target.files[0]);
                  input.click();
                }
              },
              { key: 'help', label: 'Help', icon: 'HelpCircle', onClick: () => console.log('Open help') },
            ]}
            overflowItems={[
              { key: 'bulk-complete', label: 'Bulk Complete', icon: 'CheckSquare', onClick: () => console.log('Bulk complete flow') },
              { key: 'bulk-delete', label: 'Bulk Delete', icon: 'Trash2', onClick: () => console.log('Bulk delete flow') },
            ]}
          />
        </div>
      }
    >
      {/* KPI band */}
      <div className="mb-6">
        <div className="surface">
          <div className="rhythm-card">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricCard label="Total Tasks" value={String(taskCounts.total)} />
              <MetricCard label="Active" value={String(taskCounts.active)} />
              <MetricCard label="Blocked" value={String(taskCounts.blocked)} />
              <MetricCard label="Completed" value={String(taskCounts.done)} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card className="surface">
          <div className="rhythm-card">
            <Filters filters={filters} setFilters={setFilters} team={team} searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
          </div>
        </Card>
        <div>
          <ProgressVisualization tasks={tasks} />
        </div>
        <Card className="surface">
          <div className="rhythm-card">
            <div className="section-label mb-2">Quick Actions</div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setFilters((f) => ({ ...f, status: undefined }))}>All</Button>
              <Button variant="outline" onClick={() => setFilters((f) => ({ ...f, status: "todo" }))}>To do</Button>
              <Button variant="outline" onClick={() => setFilters((f) => ({ ...f, status: "in_progress" }))}>In progress</Button>
              <Button variant="outline" onClick={() => setFilters((f) => ({ ...f, status: "blocked" }))}>Blocked</Button>
              <Button variant="outline" onClick={() => setFilters((f) => ({ ...f, status: "done" }))}>Done</Button>
            </div>
          </div>
        </Card>
      </div>

      {storageError && (
        <div className="mb-3">
          <AlertRow color="warning" title="Storage warning" meta={storageError} />
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="surface lg:col-span-2">
          <div className="rhythm-card">
            <div className="flex items-center justify-between mb-3">
              <div className="font-semibold">Tasks</div>
            </div>
            {loading ? (
              <div className="flex items-center justify-center p-6"><LoadingSpinner /></div>
            ) : (
              <TaskList
                tasks={tasks}
                onSelect={setSelectedId}
                selectedId={selectedId}
                selectedIds={selectedIds}
                onToggle={toggleOne}
                onToggleAll={toggleAll}
              />
            )}
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="surface">
            <div className="rhythm-card">
              <BulkActions selectedIds={selectedIds} onAfterApply={() => { setSelectedIds([]); refresh(); }} />
            </div>
          </Card>
          <IntelligentAssignment
            tasks={tasks}
            team={team}
            refresh={refresh}
            onApplied={() => {}}
            capacityOverrides={capacityOverrides.overrides}
          />
          <AutomatedDeadlines tasks={tasks} refresh={refresh} onApplied={() => {}} holidaysHook={holidaysHook} />
          <CapacityEditor team={team} overridesHook={capacityOverrides} />
          <HolidaysEditor hook={holidaysHook} />
        </div>
      </div>

      {selectedTask && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="surface">
              <div className="rhythm-card">
                <div className="flex items-center justify-between mb-3">
                  <div className="font-semibold">Task Detail</div>
                  <div className="flex gap-2">
                    {selectedTask.status !== "done" && <Button size="sm" onClick={() => complete(selectedTask.id)}>Mark Done</Button>}
                    <Button size="sm" variant="outline" onClick={() => remove(selectedTask.id)}>Delete</Button>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div><span className="font-medium">Title:</span> {selectedTask.title}</div>
                  <div><span className="font-medium">Description:</span> {selectedTask.description || "-"}</div>
                  <div className="flex flex-wrap gap-4">
                    <div><span className="font-medium">Status:</span> {selectedTask.status}</div>
                    <div><span className="font-medium">Priority:</span> {selectedTask.priority}</div>
                    <div><span className="font-medium">Assignee:</span> {selectedTask.assigneeId || "-"}</div>
                    <div><span className="font-medium">Due:</span> {selectedTask.dueAt ? new Date(selectedTask.dueAt).toLocaleDateString() : "-"}</div>
                    <div><span className="font-medium">Estimate:</span> {selectedTask.estimateHours ? `${selectedTask.estimateHours}h` : "-"}</div>
                  </div>
                  {selectedTask.tags?.length ? (
                    <div><span className="font-medium">Tags:</span> {selectedTask.tags.join(", ")}</div>
                  ) : null}
                </div>
              </div>
            </Card>
            <Card className="surface">
              <div className="rhythm-card">
                <TaskInlineEditor task={selectedTask} team={team} onSaved={() => refresh()} />
              </div>
            </Card>
          </div>
          <Card className="bg-card border border-border rounded-xl shadow-sm">
            <div className="rhythm-card">
              <ContextualSuggestions task={selectedTask} refresh={refresh} onApplied={() => {}} />
            </div>
          </Card>
        </div>
      )}

      <NewTaskModal open={modalOpen} onClose={() => setModalOpen(false)} onCreate={() => refresh()} />
    </PageScaffold>
  );
}
