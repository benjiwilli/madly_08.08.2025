# User Guide

This guide explains how to use key features of the application including authentication, dashboard, analytics, and newly added Smart Tasks and Workflow Designer (feature-gated).

## Authentication
- Navigate to /auth to sign in or sign up.
- Two-factor authentication can be enabled if configured.
- After signing in, you will be redirected to the Dashboard.

## Navigation Overview
- Dashboard: /dashboard
- Deal Intake Wizard: /deal-intake-wizard
- Deal Valuation Workbench: /deal-valuation-workbench
- Deal Comparison Analysis: /deal-comparison-analysis
- Financial Model Builder: /financial-model-builder
- Integration Milestone Tracker: /integration-milestone-tracker
- Reporting & Analytics Hub: /reporting-analytics-hub
- Audit Trail & Version Control: /audit-trail-version-control
- Workflow Designer (feature-gated): /workflow-designer
- Smart Tasks (feature-gated): /tasks

---

## Feature Flags

Certain routes are gated behind feature flags to allow safe, incremental rollout.

- enableWorkflowDesigner gates /workflow-designer
- enableSmartTasks gates /tasks

Feature flags are read from the User Preferences context. To enable a flag for your profile or environment, ensure the corresponding flag is set to true in the featureFlags object. For example:

{
  "featureFlags": {
    "enableWorkflowDesigner": true,
    "enableSmartTasks": true
  }
}

If a feature flag is disabled, the route will display a message indicating the feature is not enabled.

---

## Smart Tasks (Feature-Gated)

The Smart Task Management experience is available at /tasks when the enableSmartTasks flag is enabled. It is a client-first, local-storage backed task manager with intelligent suggestions.

### Enabling Smart Tasks

1) Ensure your user feature flags include:
   - enableSmartTasks: true

2) Navigate to /tasks after signing in. The page is protected by authentication and gated via FeatureFlagGate.

### Key Capabilities

- Local persistence: Tasks are stored securely in your browser via localStorage.
- Quick creation: Create tasks with title, description, priority, and optional estimate hours.
- Intelligent Assignment: Suggest assignees based on skill match, capacity, and timezone from mock demo team data.
- Automated Deadlines: Suggest due dates considering estimates, complexity, priority, weekends, and holidays.
- Contextual Suggestions: One-click next actions based on task status and available context.
- Import/Export: Import JSON of tasks and export current tasks to JSON.
- Progress Visualization: Status distribution overview to assess progress at a glance.
- Analytics events are tracked for key interactions.

### Data Model

Tasks are stored under the localStorage key smart_tasks_store_v1 with schemaVersion=1. Each task may include:

- id: string
- title: string
- description: string
- status: "todo" | "in_progress" | "blocked" | "done"
- priority: "low" | "normal" | "high" | "urgent"
- estimateHours?: number
- dueAt?: ISO string
- assigneeId?: string
- tags?: string[]
- createdAt: ISO string
- updatedAt: ISO string
- completedAt?: ISO string
- linkedDealId?: string
- linkedWorkflowId?: string

### Using the Smart Task Manager

1) Open /tasks. On first open, an empty state will be shown if no tasks exist.
2) Click New Task to create a task. Provide title, description, priority, and optionally an estimate in hours.
3) Use Filters to search, filter by status or assignee, and sort by updated/created/due/priority.
4) Use Intelligent Assignment to review assignee suggestions:
   - Click Apply Assignments to update tasks with proposed assignees.
   - Suggestions include confidence and reasoning (skills match, capacity, timezone, availability).
5) Use Automated Deadlines to set due dates:
   - Adjust Hours per day or Default business days benchmarks as needed.
   - Click Apply Deadlines to update due dates for the listed tasks.
6) Select a task to view details. In the Task Detail panel:
   - Mark Done or Delete as needed.
   - Review Contextual Suggestions and apply one-click actions (e.g., update status, add checklist tag, archive).
7) Import/Export:
   - Export creates a JSON file of all tasks (including schemaVersion and exportedAt).
   - Import reads a JSON file and merges tasks by id (configurable behavior in taskRepo.importTasks).

### Analytics

The following events are emitted via utils/analytics.js:

- tasks_manager_opened: when /tasks loads
- task_created: when a new task is created
- assignment_applied: when Intelligent Assignment is applied for a task
- deadline_applied: when Automated Deadlines are applied
- suggestion_applied: when a Contextual Suggestion is applied
- task_completed: when a task is marked done

Payloads include identifiers and relevant metadata (taskId, memberId, new status, dueAt, confidence, etc).

### Demo Team Data

Smart Tasks uses mock team data from utils/demoData/teams.js to power assignments. Members include:

- Name, role, skills, capacityHoursPerWeek, timezone, availability windows.

This data is deterministic and can be extended as needed.

---

## Workflow Designer (Feature-Gated)

The Visual Workflow Designer is accessible at /workflow-designer with enableWorkflowDesigner enabled. It provides:

- Palette, canvas, templates, client persistence
- Node inspector and conditional branches
- Validation and branch-aware simulation

Patterns and FeatureFlagGate usage match the Smart Tasks approach.

---

## Troubleshooting

- If /tasks displays "Feature not enabled", ensure your featureFlags.enableSmartTasks is set to true for your user.
- If assignments or deadlines are not applying, verify tasks exist and include minimal metadata (e.g., estimateHours for better deadline suggestions).
- If import fails, ensure the file is a valid JSON matching the export schema.
- Local-only: Clearing browser storage will reset tasks.

---

## Privacy & Data

Smart Tasks and Workflow Designer store data locally in your browser. No server calls are made for Smart Tasks by default. Use export/import to back up or transfer your tasks.
