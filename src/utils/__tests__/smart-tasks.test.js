// Basic unit tests for Smart Tasks heuristics and repo using a minimal test harness.
// This file is framework-agnostic; you can run it manually or adapt into your test runner.
// To integrate with your current test setup, rename to *.test.js and use your preferred runner.

import {
  assignTasks,
  suggestDeadline,
  suggestNextActions,
} from "../ai-ml";
import {
  listTasks,
  getTask,
  saveTask,
  deleteTask,
  exportTasks,
  importTasks,
  markTaskCompleted,
} from "../taskRepo";

function assert(condition, message) {
  if (!condition) {
    throw new Error(message || "Assertion failed");
  }
}

function setupLocalStorage() {
  // jsdom-like localStorage polyfill for node environments if needed
  if (typeof global.localStorage === "undefined") {
    const store = new Map();
    global.localStorage = {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
      clear: () => store.clear(),
    };
  } else {
    global.localStorage.clear?.();
  }
}

function run() {
  setupLocalStorage();

  console.log("Running Smart Tasks tests...");

  // Repo CRUD
  const t1 = saveTask({ title: "A", estimateHours: 4, priority: "high", status: "todo" });
  assert(t1.id, "saveTask should assign id");
  const t2 = saveTask({ title: "B", estimateHours: 2, status: "in_progress" });
  const t3 = saveTask({ title: "C", estimateHours: 8, priority: "urgent" });

  const all = listTasks();
  assert(all.length === 3, "listTasks should return 3 tasks");

  const fetched = getTask(t1.id);
  assert(fetched && fetched.title === "A", "getTask should fetch by id");

  const exported = exportTasks();
  assert(Array.isArray(exported.tasks) && exported.tasks.length === 3, "exportTasks should export tasks");

  // Re-import overwriting
  importTasks({ tasks: exported.tasks }, { overwrite: true });
  const afterOverwrite = listTasks();
  assert(afterOverwrite.length === 3, "importTasks overwrite should replace with 3 tasks");

  // mark complete
  const completed = markTaskCompleted(t2.id);
  assert(completed.status === "done" && completed.completedAt, "markTaskCompleted should set status done");

  // delete
  const deleted = deleteTask(t3.id);
  assert(deleted === true, "deleteTask should return true when task removed");
  const afterDelete = listTasks();
  assert(afterDelete.length === 2, "listTasks should reflect deletion");

  // Heuristics: assignTasks
  const tasks = afterDelete.map((t) => ({ ...t, skillsRequired: ["react", "api"] }));
  const members = [
    { id: "m1", name: "Dev One", skills: ["react", "node"], capacityHoursPerWeek: 10, timezone: "America/Denver", availability: [{ day: "Mon" }, { day: "Tue" }, { day: "Wed" }] },
    { id: "m2", name: "Ops Two", skills: ["ops"], capacityHoursPerWeek: 40, timezone: "America/New_York", availability: [{ day: "Mon" }] },
  ];
  const assigns = assignTasks(tasks, members, { remainingCapacity: { m1: 8, m2: 40 } });
  assert(assigns.length === tasks.length, "assignTasks returns suggestion per task");
  assert(assigns.every((s) => s.memberId), "assignTasks should find an assignee");
  assert(assigns.some((s) => s.memberId === "m1"), "Dev One should be selected for some tasks due to skills");

  // Heuristics: suggestDeadline
  const sd = suggestDeadline(
    { estimateHours: 12, priority: "high", createdAt: "2025-01-06T09:00:00.000Z", complexity: "medium" },
    { hoursPerDay: 6, defaultBusinessDays: 3 },
    { holidays: ["2025-01-08"] }
  );
  assert(typeof sd.dueAt === "string", "suggestDeadline returns ISO dueAt");
  assert(sd.confidence > 0 && sd.confidence <= 0.95, "suggestDeadline confidence within bounds");

  // Heuristics: suggestNextActions
  const nextForTodo = suggestNextActions({ task: { status: "todo", title: "Task X" } });
  assert(nextForTodo.find((a) => a.action?.type === "update_status" && a.action.to === "in_progress"), "Next actions should include start task for todo");
  const nextForInProgress = suggestNextActions({ task: { status: "in_progress", title: "Task Y" } });
  assert(nextForInProgress.find((a) => a.action?.type === "open_deadline_suggester"), "In progress should suggest deadline if missing");

  console.log("All Smart Tasks tests passed.");
}

try {
  run();
} catch (e) {
  console.error("Smart Tasks tests failed:", e.message);
  throw e;
}
