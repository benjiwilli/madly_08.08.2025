// Demo tasks to support offline mock mode for tasks views and dashboard aggregates.

function isoShift(minutes) {
  return new Date(Date.now() - minutes * 60 * 1000).toISOString();
}

export const demoTasks = [
  {
    id: "task_demo_1",
    title: "Prepare Intake Summary",
    description: "Summarize deal intake form and key metrics.",
    status: "in_progress",
    priority: "high",
    createdAt: isoShift(60 * 24 * 10),
    updatedAt: isoShift(30),
    dueAt: isoShift(-60 * 24 * 3),
    assigneeId: "user:analyst1",
    tags: ["intake", "summary"],
    linkedWorkflowId: "wf_approval_pipeline_v1",
  },
  {
    id: "task_demo_2",
    title: "Run Risk Assessment",
    description: "Compute risk score and prepare mitigation plan.",
    status: "todo",
    priority: "urgent",
    createdAt: isoShift(60 * 24 * 7),
    updatedAt: isoShift(90),
    dueAt: isoShift(-60 * 24 * 2),
    assigneeId: "user:risk1",
    tags: ["risk", "analysis"],
    linkedWorkflowId: "wf_approval_pipeline_v1",
  },
  {
    id: "task_demo_3",
    title: "Compile Legal Checklist",
    description: "Legal diligence items and open questions.",
    status: "in_progress",
    priority: "normal",
    createdAt: isoShift(60 * 24 * 5),
    updatedAt: isoShift(15),
    dueAt: isoShift(-60 * 24 * 1),
    assigneeId: "user:legal1",
    tags: ["legal", "diligence"],
    linkedWorkflowId: "wf_due_diligence_stream_v2",
  },
  {
    id: "task_demo_4",
    title: "Financial Model Review",
    description: "Validate assumptions and sensitivity analysis.",
    status: "todo",
    priority: "high",
    createdAt: isoShift(60 * 24 * 3),
    updatedAt: isoShift(120),
    assigneeId: "user:finance1",
    tags: ["finance", "model"],
    linkedWorkflowId: "wf_due_diligence_stream_v2",
  },
  {
    id: "task_demo_5",
    title: "Executive Approval Brief",
    description: "One-pager for executive decision.",
    status: "blocked",
    priority: "normal",
    createdAt: isoShift(60 * 24 * 2),
    updatedAt: isoShift(240),
    assigneeId: "user:ops1",
    tags: ["approval"],
    linkedWorkflowId: "wf_approval_pipeline_v1",
  },
];

export function getDemoTasks() {
  return demoTasks.slice();
}
