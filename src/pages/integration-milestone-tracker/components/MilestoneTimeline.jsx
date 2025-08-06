import React, { useMemo } from "react";
import { predictTimelineRisk } from "../../../utils/ai-ml";
import { useUserPrefs } from "../../../contexts/UserPrefsContext";

/**
 * MilestoneTimeline
 * Adds a predictive slippage indicator when enableDealInsights is on.
 * Props:
 * - history: [{ stage, enteredAt, exitedAt }]
 * - milestones: [{ id, title, dueAt, status }]
 * - stageBenchmarks: { [stage]: days } (optional)
 */
export default function MilestoneTimeline({ history = [], milestones = [], stageBenchmarks = {} }) {
  const { state } = useUserPrefs();
  const enable = state.featureFlags.enableDealInsights;

  const timeline = useMemo(
    () => (enable ? predictTimelineRisk(history, stageBenchmarks) : null),
    [enable, history, stageBenchmarks]
  );

  return (
    <div className="border rounded-md bg-white">
      <div className="px-4 py-3 border-b flex items-center justify-between">
        <h3 className="text-sm font-semibold">Milestone Timeline</h3>
        {enable && timeline && (
          <div className="flex items-center gap-3 text-xs">
            <span
              className={
                "inline-flex items-center px-2 py-0.5 rounded border " +
                (timeline.risk === "low"
                  ? "border-green-300 text-success bg-success/5"
                  : timeline.risk === "medium"
                  ? "border-amber-300 text-amber-700 bg-amber-50"
                  : "border-red-300 text-destructive bg-destructive/5")
              }
              title={
                timeline.drivers && timeline.drivers.length
                  ? `Drivers: ${timeline.drivers.join(", ")}`
                  : "No specific drivers identified"
              }
            >
              Predicted Risk: <span className="ml-1 font-semibold capitalize">{timeline.risk}</span>
            </span>
            <span className="text-muted-foreground">Expected slip: {timeline.expectedSlipDays} days</span>
          </div>
        )}
      </div>

      <div className="p-4">
        {milestones.length === 0 ? (
          <div className="text-xs text-muted-foreground">No milestones available.</div>
        ) : (
          <ul className="space-y-2">
            {milestones.map((m) => (
              <li key={m.id} className="flex items-center justify-between border rounded px-3 py-2">
                <div>
                  <div className="text-sm font-medium">{m.title}</div>
                  <div className="text-xs text-muted-foreground">
                    Due: {m.dueAt ? new Date(m.dueAt).toLocaleDateString() : "—"}
                  </div>
                </div>
                <div className="text-xs">
                  <span
                    className={
                      "px-2 py-0.5 rounded border " +
                      (m.status === "done"
                        ? "border-green-300 text-success bg-success/5"
                        : m.status === "in-progress"
                        ? "border-amber-300 text-amber-700 bg-amber-50"
                        : "border-border text-foreground bg-muted/50")
                    }
                  >
                    {m.status || "pending"}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
