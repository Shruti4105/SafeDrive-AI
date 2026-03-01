import { AlertTriangle, FileText, Shield, Users } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import { getSafetyRating } from "../simulation/engine";
import type { IncidentType } from "../simulation/engine";
import { useDashboardStore } from "../store/dashboardStore";

const INCIDENT_TYPES: IncidentType[] = [
  "Accident",
  "HarshBraking",
  "Overspeeding",
  "Pothole",
  "RecklessDriving",
  "RoadBlockage",
];

const TYPE_COLORS: Record<IncidentType, string> = {
  Accident: "#e85050",
  HarshBraking: "#f59e0b",
  Overspeeding: "#3b9eff",
  Pothole: "#a855f7",
  RecklessDriving: "#ec4899",
  RoadBlockage: "#6b7280",
};

const SEVERITY_COLORS: Record<string, string> = {
  Critical: "#e85050",
  High: "#f59e0b",
  Medium: "#3b9eff",
  Low: "#6b7280",
};

export default function WeeklyReport() {
  const { incidents, drivers } = useDashboardStore();

  const now = Date.now();
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  const weekIncidents = incidents.filter((i) => now - i.timestamp < weekMs);

  const avgScore = Math.round(
    drivers.reduce((s, d) => s + d.safetyScore, 0) / drivers.length,
  );
  const safestDriver = [...drivers].sort(
    (a, b) => b.safetyScore - a.safetyScore,
  )[0];

  const typeCounts = INCIDENT_TYPES.map((t) => ({
    type: t.replace(/([A-Z])/g, " $1").trim(),
    count: weekIncidents.filter((i) => i.type === t).length,
    fill: TYPE_COLORS[t],
  }));

  const mostCommonType = typeCounts.reduce(
    (max, curr) => (curr.count > max.count ? curr : max),
    typeCounts[0],
  );

  // Weekly avg score trend (last 4 weeks from all drivers' data)
  const weeklyAvgData = drivers[0].weeklyScores.map((ws) => ({
    week: ws.week,
    avg: Math.round(
      drivers.reduce((s, d) => {
        const entry = d.weeklyScores.find((w) => w.week === ws.week);
        return s + (entry?.score ?? 0);
      }, 0) / drivers.length,
    ),
  }));

  const severityCounts = ["Critical", "High", "Medium", "Low"].map((s) => ({
    name: s,
    value: weekIncidents.filter((i) => i.severity === s).length,
  }));

  function handleDownload() {
    window.print();
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Weekly Safety Report"
        subtitle={`Auto-generated report for the current week · ${weekIncidents.length} incidents`}
        action={
          <button
            type="button"
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all"
            style={{
              background: "oklch(0.65 0.22 250)",
              color: "oklch(0.98 0 0)",
            }}
          >
            <FileText className="w-4 h-4" />
            Download PDF
          </button>
        }
      />

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Incidents"
          value={weekIncidents.length}
          icon={AlertTriangle}
          trend="this week"
          variant="warning"
        />
        <StatCard
          label="Most Common"
          value={
            mostCommonType.count > 0
              ? mostCommonType.type.split(" ")[0]
              : "None"
          }
          icon={AlertTriangle}
          trend={`${mostCommonType.count} occurrences`}
          variant="danger"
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
          label="Safest Driver"
          value={safestDriver.name.split(" ")[0]}
          icon={Users}
          trend={`Score: ${Math.round(safestDriver.safetyScore)}`}
          variant="success"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Bar chart: incidents by type */}
        <div
          className="rounded-xl p-5"
          style={{
            background: "oklch(0.14 0.015 250)",
            border: "1px solid oklch(0.25 0.02 250)",
          }}
        >
          <h2
            className="text-sm font-semibold mb-4"
            style={{
              fontFamily: "Sora, sans-serif",
              color: "oklch(0.88 0.01 250)",
            }}
          >
            Incidents by Type
          </h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={typeCounts} barSize={28}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="oklch(0.22 0.02 250)"
                vertical={false}
              />
              <XAxis
                dataKey="type"
                tick={{ fill: "oklch(0.50 0.02 250)", fontSize: 10 }}
                tickFormatter={(v: string) => v.slice(0, 8)}
              />
              <YAxis
                tick={{ fill: "oklch(0.50 0.02 250)", fontSize: 10 }}
                width={25}
              />
              <Tooltip
                contentStyle={{
                  background: "oklch(0.16 0.015 250)",
                  border: "1px solid oklch(0.28 0.02 250)",
                  color: "oklch(0.88 0.01 250)",
                  fontSize: 12,
                }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {typeCounts.map((entry) => (
                  <Cell key={entry.type} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Line chart: avg score trend */}
        <div
          className="rounded-xl p-5"
          style={{
            background: "oklch(0.14 0.015 250)",
            border: "1px solid oklch(0.25 0.02 250)",
          }}
        >
          <h2
            className="text-sm font-semibold mb-4"
            style={{
              fontFamily: "Sora, sans-serif",
              color: "oklch(0.88 0.01 250)",
            }}
          >
            Fleet Safety Score Trend
          </h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={weeklyAvgData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="oklch(0.22 0.02 250)"
              />
              <XAxis
                dataKey="week"
                tick={{ fill: "oklch(0.50 0.02 250)", fontSize: 11 }}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: "oklch(0.50 0.02 250)", fontSize: 11 }}
                width={28}
              />
              <Tooltip
                contentStyle={{
                  background: "oklch(0.16 0.015 250)",
                  border: "1px solid oklch(0.28 0.02 250)",
                  color: "oklch(0.88 0.01 250)",
                  fontSize: 12,
                }}
                formatter={(v: number) => [v, "Avg Score"]}
              />
              <Line
                type="monotone"
                dataKey="avg"
                stroke="oklch(0.65 0.22 250)"
                strokeWidth={2.5}
                dot={{
                  r: 4,
                  fill: "oklch(0.14 0.015 250)",
                  stroke: "oklch(0.65 0.22 250)",
                  strokeWidth: 2,
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pie chart: severity distribution */}
      <div
        className="rounded-xl p-5"
        style={{
          background: "oklch(0.14 0.015 250)",
          border: "1px solid oklch(0.25 0.02 250)",
        }}
      >
        <h2
          className="text-sm font-semibold mb-4"
          style={{
            fontFamily: "Sora, sans-serif",
            color: "oklch(0.88 0.01 250)",
          }}
        >
          Severity Distribution (This Week)
        </h2>
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <ResponsiveContainer width={240} height={200}>
            <PieChart>
              <Pie
                data={severityCounts.filter((s) => s.value > 0)}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                dataKey="value"
                paddingAngle={3}
              >
                {severityCounts.map((entry) => (
                  <Cell key={entry.name} fill={SEVERITY_COLORS[entry.name]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: "oklch(0.16 0.015 250)",
                  border: "1px solid oklch(0.28 0.02 250)",
                  color: "oklch(0.88 0.01 250)",
                  fontSize: 12,
                }}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="flex-1 grid grid-cols-2 gap-3">
            {severityCounts.map(({ name, value }) => (
              <div
                key={name}
                className="flex items-center gap-3 p-3 rounded-lg"
                style={{ background: "oklch(0.12 0.01 250)" }}
              >
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ background: SEVERITY_COLORS[name] }}
                />
                <div>
                  <p
                    className="text-xs"
                    style={{ color: "oklch(0.55 0.02 250)" }}
                  >
                    {name}
                  </p>
                  <p
                    className="text-lg font-bold"
                    style={{
                      fontFamily: "Sora, sans-serif",
                      color: SEVERITY_COLORS[name],
                    }}
                  >
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Summary */}
      <div
        className="rounded-xl p-5"
        style={{
          background: "oklch(0.14 0.015 250)",
          border: "1px solid oklch(0.25 0.02 250)",
        }}
      >
        <h2
          className="text-sm font-semibold mb-3"
          style={{
            fontFamily: "Sora, sans-serif",
            color: "oklch(0.88 0.01 250)",
          }}
        >
          Behaviour Summary
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div
            className="p-3 rounded-lg"
            style={{ background: "oklch(0.12 0.01 250)" }}
          >
            <p
              className="font-medium mb-1"
              style={{ color: "oklch(0.75 0.22 25)" }}
            >
              ⚠️ High Risk Zones
            </p>
            <p style={{ color: "oklch(0.65 0.02 250)" }}>
              Andheri East, Kurla Junction, Ghatkopar flyover — highest incident
              density this week.
            </p>
          </div>
          <div
            className="p-3 rounded-lg"
            style={{ background: "oklch(0.12 0.01 250)" }}
          >
            <p
              className="font-medium mb-1"
              style={{ color: "oklch(0.75 0.18 145)" }}
            >
              ✅ Best Improvement
            </p>
            <p style={{ color: "oklch(0.65 0.02 250)" }}>
              {safestDriver.name} maintained{" "}
              {Math.round(safestDriver.safetyScore)}/100 with{" "}
              {safestDriver.consecutiveSafeDays} consecutive safe days.
            </p>
          </div>
          <div
            className="p-3 rounded-lg"
            style={{ background: "oklch(0.12 0.01 250)" }}
          >
            <p
              className="font-medium mb-1"
              style={{ color: "oklch(0.75 0.22 250)" }}
            >
              📊 Fleet Average
            </p>
            <p style={{ color: "oklch(0.65 0.02 250)" }}>
              Fleet safety score: {avgScore}/100 ({getSafetyRating(avgScore)}).
              Target: maintain above 80.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
