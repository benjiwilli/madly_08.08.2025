// Demo workflows to support offline mock mode for workflow designer and dashboard.
// Shape aligns with pages/workflow-designer and related components expectations.

export const demoWorkflows = [
  {
    id: "wf_approval_pipeline_v1",
    name: "Deal Approval Pipeline",
    version: 1,
    description: "Multi-stage approval with conditional branches for risk assessment.",
    nodes: [
      { id: "start", type: "start", label: "Start", position: { x: 100, y: 80 } },
      { id: "intake", type: "task", label: "Intake Review", position: { x: 300, y: 80 }, assigneeRole: "analyst" },
      { id: "risk", type: "decision", label: "Risk Check", position: { x: 520, y: 80 }, condition: "riskScore > 70" },
      { id: "legal", type: "task", label: "Legal Review", position: { x: 740, y: 20 }, assigneeRole: "legal" },
      { id: "finance", type: "task", label: "Finance Review", position: { x: 740, y: 140 }, assigneeRole: "finance" },
      { id: "approve", type: "approval", label: "Executive Approval", position: { x: 960, y: 80 }, approverRole: "exec" },
      { id: "end", type: "end", label: "Complete", position: { x: 1180, y: 80 } },
    ],
    edges: [
      { id: "e1", source: "start", target: "intake" },
      { id: "e2", source: "intake", target: "risk" },
      { id: "e3a", source: "risk", target: "legal", label: "High Risk" },
      { id: "e3b", source: "risk", target: "finance", label: "Low/Med Risk" },
      { id: "e4a", source: "legal", target: "approve" },
      { id: "e4b", source: "finance", target: "approve" },
      { id: "e5", source: "approve", target: "end" },
    ],
    metadata: {
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 7,
      updatedAt: Date.now() - 1000 * 60 * 30,
      owner: "team:ops",
      tags: ["approval", "risk", "finance"],
    },
  },
  {
    id: "wf_due_diligence_stream_v2",
    name: "Due Diligence Stream",
    version: 2,
    description: "Parallel diligence tracks for technical, financial, and legal.",
    nodes: [
      { id: "start", type: "start", label: "Start", position: { x: 100, y: 80 } },
      { id: "scope", type: "task", label: "Define Scope", position: { x: 300, y: 80 } },
      { id: "fanout", type: "fork", label: "Parallelize", position: { x: 520, y: 80 } },
      { id: "tech", type: "task", label: "Tech Diligence", position: { x: 740, y: 20 }, assigneeRole: "engineering" },
      { id: "fin", type: "task", label: "Financial Diligence", position: { x: 740, y: 80 }, assigneeRole: "finance" },
      { id: "leg", type: "task", label: "Legal Diligence", position: { x: 740, y: 140 }, assigneeRole: "legal" },
      { id: "merge", type: "join", label: "Consolidate", position: { x: 960, y: 80 } },
      { id: "end", type: "end", label: "Complete", position: { x: 1180, y: 80 } },
    ],
    edges: [
      { id: "e1", source: "start", target: "scope" },
      { id: "e2", source: "scope", target: "fanout" },
      { id: "e3a", source: "fanout", target: "tech" },
      { id: "e3b", source: "fanout", target: "fin" },
      { id: "e3c", source: "fanout", target: "leg" },
      { id: "e4a", source: "tech", target: "merge" },
      { id: "e4b", source: "fin", target: "merge" },
      { id: "e4c", source: "leg", target: "merge" },
      { id: "e5", source: "merge", target: "end" },
    ],
    metadata: {
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 3,
      updatedAt: Date.now() - 1000 * 60 * 10,
      owner: "team:corpdev",
      tags: ["diligence", "parallel"],
    },
  },
];

export function getDemoWorkflowSummaries() {
  return demoWorkflows.map((w) => ({ id: w.id, name: w.name, version: w.version }));
}

export function getDemoWorkflowById(id) {
  return demoWorkflows.find((w) => w.id === id) || null;
}
