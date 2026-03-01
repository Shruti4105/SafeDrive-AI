import { BadgeCheck, ThumbsDown, ThumbsUp } from "lucide-react";
import { useState } from "react";
import PageHeader from "../components/PageHeader";
import { useDashboardStore } from "../store/dashboardStore";
import {
  formatRelativeTime,
  getIncidentIcon,
  getSeverityClass,
} from "../utils/incidentUtils";

export default function CommunityReports() {
  const { incidents, drivers, upvoteIncident, downvoteIncident } =
    useDashboardStore();
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const sorted = [...incidents]
    .sort((a, b) => b.timestamp - a.timestamp)
    .filter((i) => !verifiedOnly || i.verified);

  const getDriverName = (id: string): string =>
    drivers.find((d) => d.id === id)?.name ?? "Unknown";

  const verifiedCount = incidents.filter((i) => i.verified).length;

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Community Reports"
        subtitle="Upvote verified incidents, downvote false reports"
        action={
          <div className="flex items-center gap-2">
            <span className="text-xs" style={{ color: "oklch(0.55 0.02 250)" }}>
              {verifiedCount} verified
            </span>
            <button
              type="button"
              onClick={() => setVerifiedOnly((v) => !v)}
              className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg font-medium transition-all"
              style={
                verifiedOnly
                  ? {
                      background: "oklch(0.65 0.18 145 / 0.15)",
                      color: "oklch(0.75 0.18 145)",
                      border: "1px solid oklch(0.65 0.18 145 / 0.4)",
                    }
                  : {
                      background: "oklch(0.18 0.015 250)",
                      color: "oklch(0.55 0.02 250)",
                      border: "1px solid oklch(0.25 0.02 250)",
                    }
              }
            >
              <BadgeCheck className="w-3.5 h-3.5" />
              {verifiedOnly ? "Verified Only" : "Show All"}
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {sorted.map((inc) => {
          const isRemoved = inc.downvotes >= 5;
          const isVerified = inc.upvotes >= 5;

          if (isRemoved) {
            return (
              <div
                key={inc.id}
                className="rounded-xl p-4 opacity-40"
                style={{
                  background: "oklch(0.14 0.015 250)",
                  border: "1px solid oklch(0.22 0.02 250)",
                }}
              >
                <p
                  className="text-sm text-center py-4"
                  style={{ color: "oklch(0.50 0.02 250)" }}
                >
                  🚫 Report Removed (too many downvotes)
                </p>
              </div>
            );
          }

          return (
            <div
              key={inc.id}
              className="rounded-xl p-4 transition-all duration-200"
              style={{
                background: isVerified
                  ? "oklch(0.65 0.18 145 / 0.05)"
                  : "oklch(0.14 0.015 250)",
                border: isVerified
                  ? "1px solid oklch(0.65 0.18 145 / 0.3)"
                  : "1px solid oklch(0.22 0.02 250)",
              }}
            >
              {/* Header */}
              <div className="flex items-start gap-3 mb-3">
                <span className="text-2xl shrink-0">
                  {getIncidentIcon(inc.type)}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span
                      className="text-sm font-semibold"
                      style={{ color: "oklch(0.92 0.01 250)" }}
                    >
                      {inc.type}
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${getSeverityClass(inc.severity)}`}
                    >
                      {inc.severity}
                    </span>
                    {isVerified && (
                      <span
                        className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full"
                        style={{
                          background: "oklch(0.65 0.18 145 / 0.15)",
                          color: "oklch(0.75 0.18 145)",
                          border: "1px solid oklch(0.65 0.18 145 / 0.3)",
                        }}
                      >
                        <BadgeCheck className="w-3 h-3" />
                        Verified
                      </span>
                    )}
                  </div>
                  <p
                    className="text-xs"
                    style={{ color: "oklch(0.55 0.02 250)" }}
                  >
                    By {getDriverName(inc.driverId)} ·{" "}
                    {formatRelativeTime(inc.timestamp)}
                  </p>
                </div>
              </div>

              {/* Description */}
              <p
                className="text-sm mb-3 leading-relaxed"
                style={{ color: "oklch(0.72 0.02 250)" }}
              >
                {inc.description}
              </p>

              {/* Location */}
              <p
                className="text-xs mb-4"
                style={{ color: "oklch(0.45 0.02 250)" }}
              >
                📍 {inc.lat.toFixed(5)}, {inc.lng.toFixed(5)}
              </p>

              {/* Vote buttons */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => upvoteIncident(inc.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                  style={{
                    background: "oklch(0.65 0.18 145 / 0.1)",
                    color: "oklch(0.75 0.18 145)",
                    border: "1px solid oklch(0.65 0.18 145 / 0.3)",
                  }}
                >
                  <ThumbsUp className="w-3 h-3" />
                  <span>{inc.upvotes}</span>
                </button>
                <button
                  type="button"
                  onClick={() => downvoteIncident(inc.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                  style={{
                    background: "oklch(0.55 0.22 25 / 0.1)",
                    color: "oklch(0.75 0.22 25)",
                    border: "1px solid oklch(0.55 0.22 25 / 0.3)",
                  }}
                >
                  <ThumbsDown className="w-3 h-3" />
                  <span>{inc.downvotes}</span>
                </button>
                <span
                  className="ml-auto text-xs"
                  style={{ color: "oklch(0.45 0.02 250)" }}
                >
                  {inc.upvotes + inc.downvotes} votes
                </span>
              </div>

              {isVerified && (
                <p
                  className="text-xs mt-2"
                  style={{ color: "oklch(0.65 0.18 145)" }}
                >
                  ✓ Community verified ({inc.upvotes} upvotes)
                </p>
              )}
              {inc.downvotes >= 3 && !isRemoved && (
                <p
                  className="text-xs mt-2"
                  style={{ color: "oklch(0.75 0.22 25)" }}
                >
                  ⚠️ Under review ({inc.downvotes} downvotes, removed at 5)
                </p>
              )}
            </div>
          );
        })}
      </div>

      {sorted.length === 0 && (
        <div
          className="rounded-xl py-16 text-center"
          style={{
            background: "oklch(0.14 0.015 250)",
            border: "1px solid oklch(0.22 0.02 250)",
          }}
        >
          <p className="text-4xl mb-3">📭</p>
          <p className="text-sm" style={{ color: "oklch(0.50 0.02 250)" }}>
            No verified reports yet
          </p>
        </div>
      )}
    </div>
  );
}
