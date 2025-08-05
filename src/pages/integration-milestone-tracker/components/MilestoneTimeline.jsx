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
                  ? "border-green-300 text-green-700 bg-green-50"
                  : timeline.risk === "medium"
                  ? "border-amber-300 text-amber-700 bg-amber-50"
                  : "border-red-300 text-red-700 bg-red-50")
              }
              title={
                timeline.drivers && timeline.drivers.length
                  ? `Drivers: ${timeline.drivers.join(", ")}`
                  : "No specific drivers identified"
              }
            >
              Predicted Risk: <span className="ml-1 font-semibold capitalize">{timeline.risk}</span>
            </span>
            <span className="text-gray-600">Expected slip: {timeline.expectedSlipDays} days</span>
          </div>
        )}
      </div>

      <div className="p-4">
        {milestones.length === 0 ? (
          <div className="text-xs text-gray-500">No milestones available.</div>
        ) : (
          <ul className="space-y-2">
            {milestones.map((m) => (
              <li key={m.id} className="flex items-center justify-between border rounded px-3 py-2">
                <div>
                  <div className="text-sm font-medium">{m.title}</div>
                  <div className="text-xs text-gray-500">
                    Due: {m.dueAt ? new Date(m.dueAt).toLocaleDateString() : "—"}
                  </div>
                </div>
                <div className="text-xs">
                  <span
                    className={
                      "px-2 py-0.5 rounded border " +
                      (m.status === "done"
                        ? "border-green-300 text-green-700 bg-green-50"
                        : m.status === "in-progress"
                        ? "border-amber-300 text-amber-700 bg-amber-50"
                        : "border-gray-300 text-gray-700 bg-gray-50")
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
