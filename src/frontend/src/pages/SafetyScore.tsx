import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import PageHeader from "../components/PageHeader";
import { getSafetyRating } from "../simulation/engine";
import type { IncidentType } from "../simulation/engine";
import { useDashboardStore } from "../store/dashboardStore";
import { getIncidentIcon } from "../utils/incidentUtils";

function RingProgress({ score }: { score: number }) {
  const r = 70;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (score / 100) * circumference;
  const rating = getSafetyRating(score);
  const color =
    rating === "Safe"
      ? "oklch(0.65 0.18 145)"
      : rating === "Moderate"
        ? "oklch(0.72 0.18 55)"
        : "oklch(0.55 0.22 25)";

  return (
    <div className="relative flex items-center justify-center w-44 h-44 mx-auto">
      <svg
        width="176"
        height="176"
        viewBox="0 0 176 176"
        aria-label="Safety score ring"
      >
        <title>Safety Score: {Math.round(score)}/100</title>
        {/* Track */}
        <circle
          cx="88"
          cy="88"
          r={r}
          fill="none"
          stroke="oklch(0.22 0.02 250)"
          strokeWidth="10"
        />
        {/* Progress */}
        <circle
          cx="88"
          cy="88"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 88 88)"
          style={{
            transition: "stroke-dashoffset 0.5s ease, stroke 0.3s ease",
            filter: `drop-shadow(0 0 8px ${color})`,
          }}
        />
      </svg>
      <div className="absolute text-center">
        <p
          className="text-4xl font-black leading-none"
          style={{ fontFamily: "Sora, sans-serif", color }}
        >
          {Math.round(score)}
        </p>
        <p className="text-xs mt-1" style={{ color: "oklch(0.50 0.02 250)" }}>
          / 100
        </p>
        <p className="text-sm font-semibold mt-0.5" style={{ color }}>
          {rating}
        </p>
      </div>
    </div>
  );
}

const INCIDENT_TYPES: IncidentType[] = [
  "Accident",
  "HarshBraking",
  "Overspeeding",
  "Pothole",
  "RecklessDriving",
  "RoadBlockage",
];

const SCORE_IMPACT: Record<
  IncidentType | "Normal",
  { delta: number; label: string }
> = {
  Accident: { delta: -20, label: "Accident" },
  HarshBraking: { delta: -5, label: "Harsh Braking" },
  Overspeeding: { delta: -3, label: "Overspeeding" },
  RecklessDriving: { delta: -4, label: "Reckless Driving" },
  Pothole: { delta: 0, label: "Pothole Report" },
  RoadBlockage: { delta: 0, label: "Road Blockage" },
  Normal: { delta: +0.5, label: "Safe Driving (per tick)" },
};

export default function SafetyScore() {
  const { drivers, incidents, setActiveDriver, activeDriverId } =
    useDashboardStore();

  const driver = drivers.find((d) => d.id === activeDriverId) ?? drivers[0];
  const rating = getSafetyRating(driver.safetyScore);

  const driverIncidents = incidents.filter((i) => i.driverId === driver.id);
  const incidentBreakdown = INCIDENT_TYPES.map((t) => ({
    type: t,
    count: driverIncidents.filter((i) => i.type === t).length,
  })).filter((b) => b.count > 0);

  const chartData = driver.weeklyScores.map((ws) => ({
    week: ws.week,
    score: ws.score,
  }));

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Driver Safety Score"
        subtitle="AI-calculated safety rating based on driving behaviour"
        action={
          <select
            value={driver.id}
            onChange={(e) => setActiveDriver(e.target.value)}
            className="text-sm px-3 py-2 rounded-lg outline-none"
            style={{
              background: "oklch(0.18 0.015 250)",
              color: "oklch(0.88 0.01 250)",
              border: "1px solid oklch(0.28 0.02 250)",
            }}
          >
            {drivers.map((d) => (
              <option
                key={d.id}
                value={d.id}
                style={{ background: "oklch(0.14 0.015 250)" }}
              >
                {d.name}
              </option>
            ))}
          </select>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Ring + rating */}
        <div
          className="rounded-xl p-6 flex flex-col items-center"
          style={{
            background: "oklch(0.14 0.015 250)",
            border: "1px solid oklch(0.25 0.02 250)",
          }}
        >
          <p
            className="text-sm font-semibold mb-4"
            style={{
              fontFamily: "Sora, sans-serif",
              color: "oklch(0.88 0.01 250)",
            }}
          >
            {driver.name}
          </p>
          <RingProgress score={driver.safetyScore} />

          <div
            className="w-full mt-5 pt-4 space-y-2"
            style={{ borderTop: "1px solid oklch(0.22 0.02 250)" }}
          >
            {[
              { label: "Total Incidents", value: driver.totalIncidents },
              {
                label: "Safe Streak",
                value: `${driver.consecutiveSafeDays} days`,
              },
              { label: "Badges Earned", value: driver.badges.length },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between text-sm">
                <span style={{ color: "oklch(0.55 0.02 250)" }}>{label}</span>
                <span
                  className="font-medium"
                  style={{ color: "oklch(0.88 0.01 250)" }}
                >
                  {value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Weekly trend */}
        <div
          className="rounded-xl p-5"
          style={{
            background: "oklch(0.14 0.015 250)",
            border: "1px solid oklch(0.25 0.02 250)",
          }}
        >
          <p
            className="text-sm font-semibold mb-4"
            style={{
              fontFamily: "Sora, sans-serif",
              color: "oklch(0.88 0.01 250)",
            }}
          >
            Weekly Score Trend
          </p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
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
                width={30}
              />
              <ReferenceLine
                y={80}
                stroke="oklch(0.65 0.18 145)"
                strokeDasharray="4 4"
                label={{
                  value: "Safe",
                  fill: "oklch(0.65 0.18 145)",
                  fontSize: 10,
                }}
              />
              <ReferenceLine
                y={60}
                stroke="oklch(0.72 0.18 55)"
                strokeDasharray="4 4"
                label={{
                  value: "Moderate",
                  fill: "oklch(0.72 0.18 55)",
                  fontSize: 10,
                }}
              />
              <Tooltip
                contentStyle={{
                  background: "oklch(0.16 0.015 250)",
                  border: "1px solid oklch(0.28 0.02 250)",
                  color: "oklch(0.88 0.01 250)",
                  fontSize: 12,
                }}
                formatter={(v: number) => [v, "Score"]}
              />
              <Line
                type="monotone"
                dataKey="score"
                stroke={
                  rating === "Safe"
                    ? "oklch(0.65 0.18 145)"
                    : rating === "Moderate"
                      ? "oklch(0.72 0.18 55)"
                      : "oklch(0.55 0.22 25)"
                }
                strokeWidth={2.5}
                dot={{ r: 4, fill: "oklch(0.14 0.015 250)", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Incident breakdown */}
        <div
          className="rounded-xl p-5"
          style={{
            background: "oklch(0.14 0.015 250)",
            border: "1px solid oklch(0.25 0.02 250)",
          }}
        >
          <p
            className="text-sm font-semibold mb-4"
            style={{
              fontFamily: "Sora, sans-serif",
              color: "oklch(0.88 0.01 250)",
            }}
          >
            Incident Breakdown
          </p>
          {incidentBreakdown.length > 0 ? (
            <div className="space-y-3">
              {incidentBreakdown.map(({ type, count }) => (
                <div key={type} className="flex items-center gap-3">
                  <span className="text-base shrink-0">
                    {getIncidentIcon(type)}
                  </span>
                  <div className="flex-1">
                    <div className="flex justify-between text-xs mb-1">
                      <span style={{ color: "oklch(0.65 0.02 250)" }}>
                        {type}
                      </span>
                      <span
                        className="font-medium"
                        style={{ color: "oklch(0.88 0.01 250)" }}
                      >
                        {count}
                      </span>
                    </div>
                    <div
                      className="w-full h-1.5 rounded-full"
                      style={{ background: "oklch(0.20 0.02 250)" }}
                    >
                      <div
                        className="h-1.5 rounded-full"
                        style={{
                          width: `${Math.min(100, (count / Math.max(driverIncidents.length, 1)) * 100)}%`,
                          background:
                            type === "Accident"
                              ? "oklch(0.55 0.22 25)"
                              : type === "HarshBraking"
                                ? "oklch(0.72 0.18 55)"
                                : "oklch(0.65 0.22 250)",
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p
              className="text-sm text-center py-8"
              style={{ color: "oklch(0.50 0.02 250)" }}
            >
              No incidents recorded
            </p>
          )}
        </div>
      </div>

      {/* Score algorithm */}
      <div
        className="rounded-xl p-5"
        style={{
          background: "oklch(0.14 0.015 250)",
          border: "1px solid oklch(0.25 0.02 250)",
        }}
      >
        <p
          className="text-sm font-semibold mb-4"
          style={{
            fontFamily: "Sora, sans-serif",
            color: "oklch(0.88 0.01 250)",
          }}
        >
          Score Algorithm
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Object.entries(SCORE_IMPACT).map(([key, { delta, label }]) => (
            <div
              key={key}
              className="rounded-lg p-3 text-center"
              style={{
                background:
                  delta < 0
                    ? "oklch(0.55 0.22 25 / 0.08)"
                    : delta > 0
                      ? "oklch(0.65 0.18 145 / 0.08)"
                      : "oklch(0.18 0.015 250)",
                border: `1px solid ${delta < 0 ? "oklch(0.55 0.22 25 / 0.2)" : delta > 0 ? "oklch(0.65 0.18 145 / 0.2)" : "oklch(0.22 0.02 250)"}`,
              }}
            >
              <p
                className="text-lg font-bold"
                style={{
                  fontFamily: "Sora, sans-serif",
                  color:
                    delta < 0
                      ? "oklch(0.75 0.22 25)"
                      : delta > 0
                        ? "oklch(0.75 0.18 145)"
                        : "oklch(0.65 0.02 250)",
                }}
              >
                {delta > 0 ? `+${delta}` : delta === 0 ? "±0" : delta}
              </p>
              <p
                className="text-xs mt-1"
                style={{ color: "oklch(0.55 0.02 250)" }}
              >
                {label}
              </p>
            </div>
          ))}
        </div>
        <p className="text-xs mt-4" style={{ color: "oklch(0.45 0.02 250)" }}>
          Score starts at 100. Clamped 0–100. Safe driving accumulates +0.5 per
          2-second tick. Accident triggers emergency alerts.
        </p>
      </div>
    </div>
  );
}
