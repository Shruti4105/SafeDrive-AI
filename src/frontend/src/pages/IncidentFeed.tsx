import { useState } from "react";
import PageHeader from "../components/PageHeader";
import type { Severity } from "../simulation/engine";
import { useDashboardStore } from "../store/dashboardStore";
import {
  formatRelativeTime,
  getIncidentIcon,
  getSeverityClass,
} from "../utils/incidentUtils";

type SeverityFilter = "All" | Severity;

export default function IncidentFeed() {
  const { incidents, drivers } = useDashboardStore();
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>("All");

  const filtered = [...incidents]
    .sort((a, b) => b.timestamp - a.timestamp)
    .filter((i) => severityFilter === "All" || i.severity === severityFilter)
    .slice(0, 50);

  const getDriverName = (id: string): string =>
    drivers.find((d) => d.id === id)?.name ?? "Unknown Driver";

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Incident Feed"
        subtitle={`${incidents.length} total incidents recorded · Live updating every 2s`}
        action={
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full animate-glow-pulse"
              style={{
                background: "oklch(0.65 0.18 145)",
                boxShadow: "0 0 6px oklch(0.65 0.18 145)",
              }}
            />
            <span className="text-xs" style={{ color: "oklch(0.65 0.18 145)" }}>
              LIVE
            </span>
          </div>
        }
      />

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {(["All", "Critical", "High", "Medium", "Low"] as SeverityFilter[]).map(
          (s) => (
            <button
              type="button"
              key={s}
              onClick={() => setSeverityFilter(s)}
              className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all duration-200"
              style={
                severityFilter === s
                  ? {
                      background:
                        s === "Critical"
                          ? "oklch(0.55 0.22 25 / 0.2)"
                          : s === "High"
                            ? "oklch(0.72 0.18 55 / 0.2)"
                            : "oklch(0.65 0.22 250 / 0.2)",
                      color:
                        s === "Critical"
                          ? "oklch(0.75 0.22 25)"
                          : s === "High"
                            ? "oklch(0.80 0.18 55)"
                            : "oklch(0.65 0.22 250)",
                      border: "1px solid currentColor",
                    }
                  : {
                      background: "oklch(0.18 0.015 250)",
                      color: "oklch(0.55 0.02 250)",
                      border: "1px solid oklch(0.25 0.02 250)",
                    }
              }
            >
              {s}
            </button>
          ),
        )}
        <span
          className="ml-auto text-xs self-center"
          style={{ color: "oklch(0.50 0.02 250)" }}
        >
          Showing {filtered.length} incidents
        </span>
      </div>

      {/* Incident list */}
      <div className="space-y-2">
        {filtered.map((inc, idx) => {
          const isNewest = idx === 0;
          const isCritical = inc.severity === "Critical";
          const isHigh = inc.severity === "High";

          return (
            <div
              key={inc.id}
              className={`
                rounded-xl px-4 py-3 flex items-center gap-4 transition-all duration-300
                ${isNewest ? "animate-slide-in" : ""}
                ${isCritical ? "animate-pulse-glow-red" : ""}
                ${isHigh && !isCritical ? "animate-pulse-glow-amber" : ""}
              `}
              style={{
                background: isCritical
                  ? "oklch(0.55 0.22 25 / 0.08)"
                  : isHigh
                    ? "oklch(0.72 0.18 55 / 0.08)"
                    : "oklch(0.14 0.015 250)",
                border: `1px solid ${
                  isCritical
                    ? "oklch(0.55 0.22 25 / 0.3)"
                    : isHigh
                      ? "oklch(0.72 0.18 55 / 0.25)"
                      : "oklch(0.22 0.02 250)"
                }`,
              }}
            >
              {/* Icon */}
              <span className="text-xl shrink-0">
                {getIncidentIcon(inc.type)}
              </span>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className="text-sm font-semibold"
                    style={{ color: "oklch(0.92 0.01 250)" }}
                  >
                    {inc.type}
                  </span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${getSeverityClass(inc.severity)}`}
                  >
                    {inc.severity}
                  </span>
                  {inc.verified && (
                    <span
                      className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{
                        background: "oklch(0.65 0.18 145 / 0.15)",
                        color: "oklch(0.75 0.18 145)",
                        border: "1px solid oklch(0.65 0.18 145 / 0.4)",
                      }}
                    >
                      ✓ Verified
                    </span>
                  )}
                </div>
                <p
                  className="text-xs mt-0.5 truncate"
                  style={{ color: "oklch(0.65 0.02 250)" }}
                >
                  {inc.description}
                </p>
              </div>

              {/* Meta */}
              <div className="shrink-0 text-right hidden sm:block">
                <p
                  className="text-xs font-medium"
                  style={{ color: "oklch(0.72 0.02 250)" }}
                >
                  {getDriverName(inc.driverId)}
                </p>
                <p
                  className="text-xs mt-0.5"
                  style={{ color: "oklch(0.45 0.02 250)" }}
                >
                  {inc.lat.toFixed(4)}, {inc.lng.toFixed(4)}
                </p>
              </div>

              <div className="shrink-0 text-right">
                <p
                  className="text-xs"
                  style={{ color: "oklch(0.45 0.02 250)" }}
                >
                  {formatRelativeTime(inc.timestamp)}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div
          className="rounded-xl py-16 text-center"
          style={{
            background: "oklch(0.14 0.015 250)",
            border: "1px solid oklch(0.22 0.02 250)",
          }}
        >
          <p className="text-4xl mb-3">🔍</p>
          <p
            className="text-sm font-medium"
            style={{ color: "oklch(0.65 0.02 250)" }}
          >
            No incidents for selected filter
          </p>
        </div>
      )}
    </div>
  );
}
