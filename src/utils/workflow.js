/**
 * Workflow utilities: node library, templates, validation, and simulation.
 * Week 1 scope: linear flows only (no branching), deterministic simulation.
 * Week 2 additions: simple condition evaluator, branch-aware simulate, stricter validation.
 */

export function nodeLibrary() {
  // Minimal schemas; extend in Week 2 (ports, config schemas, validators).
  return {
    Start: {
      label: "Start",
      inputs: [],
      outputs: [{ id: "out", label: "Out", dataType: "flow" }],
      defaultConfig: {},
    },
    Task: {
      label: "Task",
      inputs: [{ id: "in", label: "In", dataType: "flow" }],
      outputs: [{ id: "out", label: "Out", dataType: "flow" }],
      defaultConfig: { title: "Task", description: "" },
    },
    Wait: {
      label: "Wait",
      inputs: [{ id: "in", label: "In", dataType: "flow" }],
      outputs: [{ id: "out", label: "Out", dataType: "flow" }],
      defaultConfig: { durationHours: 24 },
    },
    Approval: {
      label: "Approval",
      inputs: [{ id: "in", label: "In", dataType: "flow" }],
      outputs: [{ id: "out", label: "Out", dataType: "flow" }],
      defaultConfig: { role: "Owner" },
    },
    Webhook: {
      label: "Webhook",
      inputs: [{ id: "in", label: "In", dataType: "flow" }],
      outputs: [{ id: "out", label: "Out", dataType: "flow" }],
      defaultConfig: { url: "", method: "POST" },
    },
    End: {
      label: "End",
      inputs: [{ id: "in", label: "In", dataType: "flow" }],
      outputs: [],
      defaultConfig: {},
    },
  };
}

export function createEmptyWorkflow() {
  return {
    id: "",
    name: "",
    version: 1,
    nodes: [],
    edges: [],
    metadata: { createdAt: Date.now(), updatedAt: Date.now() },
  };
}

function id(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}`;
}

// Basic linear templates for Week 1
export function templates() {
  return [
    {
      name: "Standard Diligence",
      workflow: (() => {
        const lib = nodeLibrary();
        const wf = createEmptyWorkflow();
        const start = { id: id("Start"), type: "Start", label: lib.Start.label, inputs: lib.Start.inputs, outputs: lib.Start.outputs, config: {}, position: { x: 0, y: 0 } };
        const t1 = { id: id("Task"), type: "Task", label: "Collect Documents", inputs: lib.Task.inputs, outputs: lib.Task.outputs, config: { title: "Collect Documents" }, position: { x: 0, y: 1 } };
        const t2 = { id: id("Task"), type: "Task", label: "Financial Review", inputs: lib.Task.inputs, outputs: lib.Task.outputs, config: { title: "Financial Review" }, position: { x: 0, y: 2 } };
        const appr = { id: id("Approval"), type: "Approval", label: "Legal Approval", inputs: lib.Approval.inputs, outputs: lib.Approval.outputs, config: { role: "Legal" }, position: { x: 0, y: 3 } };
        const end = { id: id("End"), type: "End", label: lib.End.label, inputs: lib.End.inputs, outputs: lib.End.outputs, config: {}, position: { x: 0, y: 4 } };
        wf.nodes = [start, t1, t2, appr, end];
        wf.edges = [
          { id: id("e"), from: { nodeId: start.id, portId: "out" }, to: { nodeId: t1.id, portId: "in" } },
          { id: id("e"), from: { nodeId: t1.id, portId: "out" }, to: { nodeId: t2.id, portId: "in" } },
          { id: id("e"), from: { nodeId: t2.id, portId: "out" }, to: { nodeId: appr.id, portId: "in" } },
          { id: id("e"), from: { nodeId: appr.id, portId: "out" }, to: { nodeId: end.id, portId: "in" } },
        ];
        wf.name = "Standard Diligence";
        return wf;
      })(),
    },
    {
      name: "Post-merger Integration",
      workflow: (() => {
        const lib = nodeLibrary();
        const wf = createEmptyWorkflow();
        const start = { id: id("Start"), type: "Start", label: lib.Start.label, inputs: lib.Start.inputs, outputs: lib.Start.outputs, config: {}, position: { x: 0, y: 0 } };
        const t1 = { id: id("Task"), type: "Task", label: "IT Systems Merge", inputs: lib.Task.inputs, outputs: lib.Task.outputs, config: { title: "IT Systems Merge" }, position: { x: 0, y: 1 } };
        const t2 = { id: id("Task"), type: "Task", label: "HR Policy Alignment", inputs: lib.Task.inputs, outputs: lib.Task.outputs, config: { title: "HR Policy Alignment" }, position: { x: 0, y: 2 } };
        const hook = { id: id("Webhook"), type: "Webhook", label: "Notify Stakeholders", inputs: lib.Webhook.inputs, outputs: lib.Webhook.outputs, config: { url: "https://example.com/hook" }, position: { x: 0, y: 3 } };
        const end = { id: id("End"), type: "End", label: lib.End.label, inputs: lib.End.inputs, outputs: lib.End.outputs, config: {}, position: { x: 0, y: 4 } };
        wf.nodes = [start, t1, t2, hook, end];
        wf.edges = [
          { id: id("e"), from: { nodeId: start.id, portId: "out" }, to: { nodeId: t1.id, portId: "in" } },
          { id: id("e"), from: { nodeId: t1.id, portId: "out" }, to: { nodeId: t2.id, portId: "in" } },
          { id: id("e"), from: { nodeId: t2.id, portId: "out" }, to: { nodeId: hook.id, portId: "in" } },
          { id: id("e"), from: { nodeId: hook.id, portId: "out" }, to: { nodeId: end.id, portId: "in" } },
        ];
        wf.name = "Post-merger Integration";
        return wf;
      })(),
    },
  ];
}

/**
 * Validation with stricter checks (Week 2):
 * - Single Start
 * - No dangling edges
 * - Port compatibility (flow)
 * - Reachability from Start
 * - No cycles
 * - Basic required config by node type
 * - Condition structure sanity for edges (if present)
 */
export function validateWorkflow(workflow) {
  const errors = [];
  const warnings = [];

  if (!workflow || !Array.isArray(workflow.nodes) || !Array.isArray(workflow.edges)) {
    return { ok: false, errors: ["Invalid workflow object"], warnings };
  }

  // Unique IDs
  const nodeIds = new Set();
  for (const n of workflow.nodes) {
    if (!n?.id) errors.push("Node missing id");
    if (n?.id && nodeIds.has(n.id)) errors.push(`Duplicate node id: ${n.id}`);
    if (n?.id) nodeIds.add(n.id);
  }

  // At least one Start and at most one for v1/2
  const starts = workflow.nodes.filter((n) => n.type === "Start");
  if (starts.length === 0) errors.push("Missing Start node");
  if (starts.length > 1) errors.push("Multiple Start nodes are not supported in v1");

  // No dangling edges
  const nodeMap = new Map(workflow.nodes.map((n) => [n.id, n]));
  for (const e of workflow.edges) {
    if (!e?.from?.nodeId || !e?.to?.nodeId) errors.push(`Edge ${e?.id || "(no-id)"} missing from/to`);
    if (e?.from?.nodeId && !nodeMap.has(e.from.nodeId)) errors.push(`Edge ${e.id} has invalid 'from' node`);
    if (e?.to?.nodeId && !nodeMap.has(e.to.nodeId)) errors.push(`Edge ${e.id} has invalid 'to' node`);
  }

  // Port compatibility (flow only)
  const lib = nodeLibrary();
  for (const e of workflow.edges) {
    const from = nodeMap.get(e.from?.nodeId);
    const to = nodeMap.get(e.to?.nodeId);
    if (!from || !to) continue;
    const fromPort = (lib[from.type]?.outputs || []).find((p) => p.id === e.from.portId) || { dataType: "flow" };
    const toPort = (lib[to.type]?.inputs || []).find((p) => p.id === e.to.portId) || { dataType: "flow" };
    if (fromPort.dataType !== toPort.dataType) {
      errors.push(`Edge ${e.id} type mismatch from ${from.type}.${e.from.portId} to ${to.type}.${e.to.portId}`);
    }
  }

  // Condition sanity
  for (const e of workflow.edges) {
    if (!e.condition) continue;
    const c = e.condition;
    if (typeof c !== "object" || c == null) {
      errors.push(`Edge ${e.id} has invalid condition type`);
      continue;
    }
    const ops = ["equals", "contains", "gt", "lt", "in"];
    if (!c.field || !ops.includes(c.op)) {
      errors.push(`Edge ${e.id} has invalid condition: ${JSON.stringify(c)}`);
    }
  }

  // Reachability from Start
  if (starts.length === 1) {
    const startId = starts[0].id;
    const adj = new Map();
    for (const n of workflow.nodes) adj.set(n.id, []);
    for (const e of workflow.edges) {
      const list = adj.get(e.from.nodeId);
      if (list) list.push(e.to.nodeId);
    }
    const seen = new Set([startId]);
    const stack = [startId];
    while (stack.length) {
      const cur = stack.pop();
      for (const nxt of adj.get(cur) || []) {
        if (!seen.has(nxt)) {
          seen.add(nxt);
          stack.push(nxt);
        }
      }
    }
    for (const n of workflow.nodes) {
      if (!seen.has(n.id) && n.type !== "Start") {
        errors.push(`Unreachable node: ${n.label || n.id}`);
      }
    }
  }

  // Cycles not allowed
  if (hasCycle(workflow)) {
    errors.push("Cycles are not supported in v1");
  }

  // Required configs (basic)
  for (const n of workflow.nodes) {
    if (n.type === "Webhook" && !n.config?.url) {
      warnings.push(`Webhook node ${n.label || n.id} has no URL configured`);
    }
    if (n.type === "Task" && !n.config?.title) {
      warnings.push(`Task node ${n.label || n.id} should have a title`);
    }
  }

  return { ok: errors.length === 0, errors, warnings };
}

function hasCycle(workflow) {
  const adj = new Map();
  for (const n of workflow.nodes) adj.set(n.id, []);
  for (const e of workflow.edges) {
    if (adj.has(e.from.nodeId)) adj.get(e.from.nodeId).push(e.to.nodeId);
  }
  const visiting = new Set();
  const visited = new Set();

  function dfs(u) {
    if (visiting.has(u)) return true;
    if (visited.has(u)) return false;
    visiting.add(u);
    for (const v of adj.get(u) || []) {
      if (dfs(v)) return true;
    }
    visiting.delete(u);
    visited.add(u);
    return false;
  }

  for (const n of workflow.nodes) {
    if (!visited.has(n.id) && dfs(n.id)) return true;
  }
  return false;
}

// Simple safe evaluator for conditions (equals, contains, gt, lt, in)
export function evaluateCondition(expr, context = {}) {
  if (!expr || typeof expr !== "object") return false;
  const { field, op, value } = expr;
  if (!field) return false;
  const lhs = getByPath(context, field);
  switch (op) {
    case "equals":
      return lhs === value;
    case "contains":
      if (Array.isArray(lhs)) return lhs.includes(value);
      if (typeof lhs === "string" && typeof value === "string") return lhs.includes(value);
      return false;
    case "gt":
      return Number(lhs) > Number(value);
    case "lt":
      return Number(lhs) < Number(value);
    case "in": {
      const arr = Array.isArray(value) ? value : String(value ?? "").split(",").map((s) => s.trim()).filter(Boolean);
      return arr.includes(String(lhs));
    }
    default:
      return false;
  }
}

function getByPath(obj, path) {
  try {
    return path.split(".").reduce((acc, k) => (acc == null ? undefined : acc[k]), obj);
  } catch {
    return undefined;
  }
}

// Branch-aware deterministic simulation
export function simulate(workflow, context = {}) {
  const validation = validateWorkflow(workflow);
  const warnings = [...(validation.warnings || [])];
  if (!validation.ok) {
    return { path: [], warnings: ["Invalid workflow: " + validation.errors.join("; ")] };
  }

  const starts = workflow.nodes.filter((n) => n.type === "Start");
  const nodeMap = new Map(workflow.nodes.map((n) => [n.id, n]));
  const outEdges = new Map();
  for (const e of workflow.edges) {
    const list = outEdges.get(e.from.nodeId) || [];
    list.push(e);
    outEdges.set(e.from.nodeId, list);
  }

  const path = [];
  let cur = starts[0].id;
  const guard = new Set();

  while (cur && !guard.has(cur)) {
    guard.add(cur);
    const node = nodeMap.get(cur);
    if (!node) break;
    path.push(node.label || node.id);

    const edges = outEdges.get(cur) || [];
    if (edges.length === 0) break;

    // If any edges have conditions, prefer those that match; fall back to first.
    const conditional = edges.filter((e) => !!e.condition);
    let nextEdge = null;

    if (conditional.length > 0) {
      const matches = conditional.filter((e) => evaluateCondition(e.condition, context));
      if (matches.length === 1) {
        nextEdge = matches[0];
      } else if (matches.length > 1) {
        warnings.push(`Multiple matching branches from node ${node.label || node.id}; choosing first`);
        nextEdge = matches[0];
      } else {
        warnings.push(`No matching branch from node ${node.label || node.id}; choosing default (first outgoing)`);
        nextEdge = edges[0];
      }
    } else {
      if (edges.length > 1) {
        warnings.push(`Multiple outgoing edges from node ${node.label || node.id}; picking the first`);
      }
      nextEdge = edges[0];
    }

    cur = nextEdge?.to?.nodeId;
  }

  return { path, warnings };
}
