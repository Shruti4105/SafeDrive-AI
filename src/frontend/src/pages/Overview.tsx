import {
  Activity,
  AlertTriangle,
  Shield,
  TrendingUp,
  Users,
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import type { PageKey } from "../components/Sidebar";
import StatCard from "../components/StatCard";
import { getSafetyRating } from "../simulation/engine";
import { useDashboardStore } from "../store/dashboardStore";
import {
  formatRelativeTime,
  getIncidentIcon,
  getSeverityClass,
} from "../utils/incidentUtils";

interface OverviewProps {
  onNavigate: (page: PageKey) => void;
}

export default function Overview({ onNavigate }: OverviewProps) {
  const { incidents, drivers, sensorReadings, activeDriverId } =
    useDashboardStore();

  const activeDriver = drivers.find((d) => d.id === activeDriverId);
  const recentIncidents = [...incidents]
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 5);
  const topDrivers = [...drivers]
    .sort((a, b) => b.safetyScore - a.safetyScore)
    .slice(0, 5);
  const avgScore = Math.round(
    drivers.reduce((s, d) => s + d.safetyScore, 0) / drivers.length,
  );
  const todayIncidents = incidents.filter(
    (i) => Date.now() - i.timestamp < 86400000,
  ).length;
  const criticalCount = incidents.filter(
    (i) => i.severity === "Critical",
  ).length;
  const activeCount = Object.keys(sensorReadings).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Dashboard Overview"
        subtitle="Real-time road safety intelligence for Mumbai"
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Incidents"
          value={incidents.length}
          icon={Activity}
          trend={`+${todayIncidents} today`}
          variant="warning"
        />
        <StatCard
          label="Avg Safety Score"
          value={`${avgScore}/100`}
          icon={Shield}
          trend={getSafetyRating(avgScore)}
          variant={
            avgScore >= 80 ? "success" : avgScore >= 60 ? "warning" : "danger"
          }
        />
        <StatCard
          label="Active Drivers"
          value={drivers.length}
          icon={Users}
          trend={`${activeCount} with sensor data`}
          variant="primary"
        />
        <StatCard
          label="Critical Alerts"
          value={criticalCount}
          icon={AlertTriangle}
          trend="all time"
          variant="danger"
          glowing={criticalCount > 0}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Incidents */}
        <div
          className="lg:col-span-2 rounded-xl p-5"
          style={{
            background: "oklch(0.14 0.015 250)",
            border: "1px solid oklch(0.25 0.02 250)",
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2
              className="text-base font-semibold"
              style={{
                fontFamily: "Sora, sans-serif",
                color: "oklch(0.92 0.01 250)",
              }}
            >
              Recent Incidents
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("incidents")}
              className="text-xs px-3 py-1 rounded-lg transition-colors hover:text-foreground"
              style={{
                background: "oklch(0.65 0.22 250 / 0.1)",
                color: "oklch(0.65 0.22 250)",
                border: "1px solid oklch(0.65 0.22 250 / 0.2)",
              }}
            >
              View all
            </button>
          </div>
          <div className="space-y-2">
            {recentIncidents.map((inc, idx) => (
              <div
                key={inc.id}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg ${idx === 0 ? "animate-slide-in" : ""}`}
                style={{ background: "oklch(0.12 0.01 250)" }}
              >
                <span className="text-lg shrink-0">
                  {getIncidentIcon(inc.type)}
                </span>
                <div className="flex-1 min-w-0">
                  <p
                    className="text-sm font-medium truncate"
                    style={{ color: "oklch(0.88 0.01 250)" }}
                  >
                    {inc.type}
                  </p>
                  <p
                    className="text-xs truncate"
                    style={{ color: "oklch(0.50 0.02 250)" }}
                  >
                    {inc.lat.toFixed(4)}, {inc.lng.toFixed(4)} ·{" "}
                    {inc.reportedBy}
                  </p>
                </div>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${getSeverityClass(inc.severity)}`}
                >
                  {inc.severity}
                </span>
                <span
                  className="text-xs shrink-0"
                  style={{ color: "oklch(0.45 0.02 250)" }}
                >
                  {formatRelativeTime(inc.timestamp)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Mini Leaderboard */}
        <div
          className="rounded-xl p-5"
          style={{
            background: "oklch(0.14 0.015 250)",
            border: "1px solid oklch(0.25 0.02 250)",
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2
              className="text-base font-semibold"
              style={{
                fontFamily: "Sora, sans-serif",
                color: "oklch(0.92 0.01 250)",
              }}
            >
              Top Drivers
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("leaderboard")}
              className="text-xs px-3 py-1 rounded-lg transition-colors"
              style={{
                background: "oklch(0.65 0.22 250 / 0.1)",
                color: "oklch(0.65 0.22 250)",
                border: "1px solid oklch(0.65 0.22 250 / 0.2)",
              }}
            >
              Full board
            </button>
          </div>
          <div className="space-y-3">
            {topDrivers.map((driver, idx) => {
              const medalColors = [
                "oklch(0.80 0.18 85)",
                "oklch(0.72 0.02 250)",
                "oklch(0.70 0.12 55)",
              ];
              const isActive = driver.id === activeDriverId;
              return (
                <div
                  key={driver.id}
                  className="flex items-center gap-3"
                  style={
                    isActive
                      ? {
                          background: "oklch(0.65 0.22 250 / 0.08)",
                          borderRadius: "8px",
                          padding: "4px 6px",
                          margin: "-4px -6px",
                        }
                      : undefined
                  }
                >
                  <span
                    className="text-sm font-bold w-5 text-center shrink-0"
                    style={{
                      color:
                        idx < 3 ? medalColors[idx] : "oklch(0.50 0.02 250)",
                    }}
                  >
                    {idx + 1}
                  </span>
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                    style={{
                      background: "oklch(0.65 0.22 250 / 0.15)",
                      color: "oklch(0.65 0.22 250)",
                    }}
                  >
                    {driver.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className="text-sm font-medium truncate"
                      style={{ color: "oklch(0.88 0.01 250)" }}
                    >
                      {driver.name.split(" ")[0]}
                    </p>
                    <div
                      className="w-full h-1 rounded-full mt-1"
                      style={{ background: "oklch(0.20 0.02 250)" }}
                    >
                      <div
                        className="h-1 rounded-full transition-all duration-500"
                        style={{
                          width: `${driver.safetyScore}%`,
                          background:
                            driver.safetyScore >= 80
                              ? "oklch(0.65 0.18 145)"
                              : driver.safetyScore >= 60
                                ? "oklch(0.72 0.18 55)"
                                : "oklch(0.55 0.22 25)",
                        }}
                      />
                    </div>
                  </div>
                  <span
                    className="text-sm font-bold shrink-0"
                    style={{
                      color:
                        driver.safetyScore >= 80
                          ? "oklch(0.75 0.18 145)"
                          : driver.safetyScore >= 60
                            ? "oklch(0.80 0.18 55)"
                            : "oklch(0.75 0.22 25)",
                    }}
                  >
                    {Math.round(driver.safetyScore)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active sensor quick view */}
      {activeDriver && (
        <div
          className="rounded-xl p-5"
          style={{
            background: "oklch(0.14 0.015 250)",
            border: "1px solid oklch(0.25 0.02 250)",
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2
              className="text-base font-semibold"
              style={{
                fontFamily: "Sora, sans-serif",
                color: "oklch(0.92 0.01 250)",
              }}
            >
              Active Driver: {activeDriver.name}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("sensor")}
              className="text-xs px-3 py-1 rounded-lg transition-colors"
              style={{
                background: "oklch(0.65 0.22 250 / 0.1)",
                color: "oklch(0.65 0.22 250)",
                border: "1px solid oklch(0.65 0.22 250 / 0.2)",
              }}
            >
              Sensor panel
            </button>
          </div>
          {sensorReadings[activeDriver.id] ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                {
                  label: "Speed",
                  value: `${sensorReadings[activeDriver.id].speed.toFixed(1)} km/h`,
                  icon: TrendingUp,
                },
                {
                  label: "Status",
                  value: sensorReadings[activeDriver.id].status,
                  icon: Activity,
                },
                {
                  label: "GPS",
                  value: `${sensorReadings[activeDriver.id].lat.toFixed(4)}, ${sensorReadings[activeDriver.id].lng.toFixed(4)}`,
                  icon: Activity,
                },
                {
                  label: "Safety Score",
                  value: `${Math.round(activeDriver.safetyScore)}/100`,
                  icon: Shield,
                },
              ].map(({ label, value }) => (
                <div
                  key={label}
                  className="rounded-lg p-3"
                  style={{ background: "oklch(0.12 0.01 250)" }}
                >
                  <p
                    className="text-xs mb-1"
                    style={{ color: "oklch(0.50 0.02 250)" }}
                  >
                    {label}
                  </p>
                  <p
                    className="text-sm font-semibold truncate"
                    style={{ color: "oklch(0.88 0.01 250)" }}
                  >
                    {value}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm" style={{ color: "oklch(0.50 0.02 250)" }}>
              Waiting for sensor data...
            </p>
          )}
        </div>
      )}
    </div>
  );
}
