import React, { useEffect, useMemo, useState } from "react";
import { Card } from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import Select from "../../../components/ui/Select";
import { listTasks, saveTask, deleteTask, bulkSave } from "../../../utils/taskRepo";
import { trackEvent } from "../../../utils/analytics";

export default function BulkActions({ selectedIds = [], onAfterApply }) {
  const [action, setAction] = useState("");
  const [newStatus, setNewStatus] = useState("todo");

  const hasSelection = selectedIds.length > 0;

  const apply = () => {
    if (!hasSelection) return;
    if (action === "delete") {
      let count = 0;
      for (const id of selectedIds) {
        if (deleteTask(id)) count += 1;
      }
      trackEvent("bulk_delete_applied", { count });
      onAfterApply?.();
    } else if (action === "status") {
      const tasks = listTasks();
      const updates = tasks
        .filter((t) => selectedIds.includes(t.id))
        .map((t) => ({ ...t, status: newStatus }));
      bulkSave(updates);
      trackEvent("bulk_status_applied", { count: updates.length, to: newStatus });
      onAfterApply?.();
    }
  };

  return (
    <Card>
      <div className="flex items-center justify-between">
        <div className="font-semibold">Bulk Actions</div>
        <div className="text-xs text-muted-foreground">{selectedIds.length} selected</div>
      </div>
      <div className="mt-3 flex items-end gap-3">
        <div>
          <div className="text-xs mb-1">Action</div>
          <Select value={action} onChange={(e) => setAction(e.target.value)}>
            <option value="">Choose…</option>
            <option value="status">Change Status</option>
            <option value="delete">Delete</option>
          </Select>
        </div>
        {action === "status" && (
          <div>
            <div className="text-xs mb-1">New Status</div>
            <Select value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
              <option value="todo">To do</option>
              <option value="in_progress">In progress</option>
              <option value="blocked">Blocked</option>
              <option value="done">Done</option>
            </Select>
          </div>
        )}
        <div className="flex-1" />
        <Button disabled={!hasSelection || !action} onClick={apply}>
          Apply
        </Button>
      </div>
    </Card>
  );
}
