import { useEffect, useRef, useState } from "react";
import PageHeader from "../components/PageHeader";
import type { IncidentType, Severity } from "../simulation/engine";
import { useDashboardStore } from "../store/dashboardStore";

// Mumbai bounds
const LAT_MIN = 18.89;
const LAT_MAX = 19.27;
const LNG_MIN = 72.77;
const LNG_MAX = 73.08;

function latToY(lat: number, h: number): number {
  return h - ((lat - LAT_MIN) / (LAT_MAX - LAT_MIN)) * h;
}
function lngToX(lng: number, w: number): number {
  return ((lng - LNG_MIN) / (LNG_MAX - LNG_MIN)) * w;
}

const INCIDENT_COLORS: Record<IncidentType, string> = {
  Accident: "#e85050",
  HarshBraking: "#f59e0b",
  Overspeeding: "#3b9eff",
  Pothole: "#a855f7",
  RecklessDriving: "#ec4899",
  RoadBlockage: "#6b7280",
};

const SEVERITY_RADIUS: Record<Severity, number> = {
  Critical: 14,
  High: 10,
  Medium: 7,
  Low: 4,
};

const SEVERITY_ALPHA: Record<Severity, number> = {
  Critical: 0.85,
  High: 0.65,
  Medium: 0.5,
  Low: 0.3,
};

// Mumbai grid landmarks (simplified)
const GRID_LINES = [
  // Major roads (lat, lng pairs)
  {
    type: "road",
    coords: [
      { lat: 18.93, lng: 72.82 },
      { lat: 19.26, lng: 72.86 },
    ] as { lat: number; lng: number }[],
  },
  {
    type: "road",
    coords: [
      { lat: 18.93, lng: 72.83 },
      { lat: 19.26, lng: 72.88 },
    ] as { lat: number; lng: number }[],
  },
  {
    type: "road",
    coords: [
      { lat: 19.0, lng: 72.77 },
      { lat: 19.0, lng: 73.08 },
    ] as { lat: number; lng: number }[],
  },
  {
    type: "road",
    coords: [
      { lat: 19.1, lng: 72.77 },
      { lat: 19.1, lng: 73.08 },
    ] as { lat: number; lng: number }[],
  },
  {
    type: "road",
    coords: [
      { lat: 19.2, lng: 72.77 },
      { lat: 19.2, lng: 73.08 },
    ] as { lat: number; lng: number }[],
  },
  {
    type: "road",
    coords: [
      { lat: 18.92, lng: 72.77 },
      { lat: 18.92, lng: 73.08 },
    ] as { lat: number; lng: number }[],
  },
  // Eastern Express
  {
    type: "highway",
    coords: [
      { lat: 18.96, lng: 72.84 },
      { lat: 19.22, lng: 72.94 },
    ] as { lat: number; lng: number }[],
  },
  // Western Express
  {
    type: "highway",
    coords: [
      { lat: 18.95, lng: 72.81 },
      { lat: 19.23, lng: 72.86 },
    ] as { lat: number; lng: number }[],
  },
  // Sion-Panvel
  {
    type: "highway",
    coords: [
      { lat: 19.04, lng: 72.87 },
      { lat: 19.04, lng: 73.06 },
    ] as { lat: number; lng: number }[],
  },
];

const CITY_ZONES = [
  { name: "Andheri", lat: 19.1136, lng: 72.8697 },
  { name: "Bandra", lat: 19.0596, lng: 72.8295 },
  { name: "Dadar", lat: 19.0186, lng: 72.8427 },
  { name: "Thane", lat: 19.218, lng: 72.978 },
  { name: "Powai", lat: 19.1197, lng: 72.9051 },
  { name: "Colaba", lat: 18.907, lng: 72.815 },
  { name: "Worli", lat: 19.0177, lng: 72.8162 },
  { name: "Borivali", lat: 19.2307, lng: 72.8567 },
];

type TypeFilter = "All" | IncidentType;
type SevFilter = "All" | Severity;

const INCIDENT_TYPES: IncidentType[] = [
  "Accident",
  "HarshBraking",
  "Overspeeding",
  "Pothole",
  "RecklessDriving",
  "RoadBlockage",
];

export default function Heatmap() {
  const { incidents } = useDashboardStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("All");
  const [sevFilter, setSevFilter] = useState<SevFilter>("All");

  const filtered = incidents.filter(
    (i) =>
      (typeFilter === "All" || i.type === typeFilter) &&
      (sevFilter === "All" || i.severity === sevFilter),
  );

  const typeCounts = INCIDENT_TYPES.reduce(
    (acc, t) => {
      acc[t] = incidents.filter((i) => i.type === t).length;
      return acc;
    },
    {} as Record<IncidentType, number>,
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;

    // Clear
    ctx.fillStyle = "#0d1117";
    ctx.fillRect(0, 0, W, H);

    // Draw grid / roads
    for (const line of GRID_LINES) {
      ctx.beginPath();
      ctx.strokeStyle = line.type === "highway" ? "#1e3a5f" : "#161e2e";
      ctx.lineWidth = line.type === "highway" ? 3 : 1.5;
      const first = line.coords[0];
      ctx.moveTo(lngToX(first.lng, W), latToY(first.lat, H));
      for (let i = 1; i < line.coords.length; i++) {
        const c = line.coords[i];
        ctx.lineTo(lngToX(c.lng, W), latToY(c.lat, H));
      }
      ctx.stroke();
    }

    // Draw zone labels
    ctx.font = "10px sans-serif";
    ctx.fillStyle = "#1e2d45";
    ctx.textAlign = "center";
    for (const zone of CITY_ZONES) {
      const x = lngToX(zone.lng, W);
      const y = latToY(zone.lat, H);
      ctx.fillText(zone.name, x, y);
    }

    // Draw heatmap blobs (glow first)
    for (const inc of filtered) {
      const x = lngToX(inc.lng, W);
      const y = latToY(inc.lat, H);
      const r = SEVERITY_RADIUS[inc.severity];
      const color = INCIDENT_COLORS[inc.type];
      const alpha = SEVERITY_ALPHA[inc.severity];

      // Glow ring
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, r * 2.5);
      gradient.addColorStop(0, `${color}60`);
      gradient.addColorStop(1, `${color}00`);
      ctx.beginPath();
      ctx.arc(x, y, r * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Solid dot
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = `${color}${Math.round(alpha * 255)
        .toString(16)
        .padStart(2, "0")}`;
      ctx.fill();

      // White center
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.5, r * 0.3), 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.fill();
    }

    // Mumbai boundary text
    ctx.font = "11px sans-serif";
    ctx.fillStyle = "#1a2840";
    ctx.textAlign = "left";
    ctx.fillText("Mumbai Metropolitan Region", 8, H - 8);
  }, [filtered]);

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Road Safety Heatmap"
        subtitle={`Incident distribution across Mumbai · ${filtered.length} incidents plotted`}
      />

      {/* Type counts */}
      <div className="grid grid-cols-3 lg:grid-cols-6 gap-3">
        {INCIDENT_TYPES.map((t) => (
          <button
            type="button"
            key={t}
            onClick={() => setTypeFilter((prev) => (prev === t ? "All" : t))}
            className="rounded-lg p-3 text-center transition-all duration-200"
            style={{
              background:
                typeFilter === t
                  ? `${INCIDENT_COLORS[t]}20`
                  : "oklch(0.14 0.015 250)",
              border: `1px solid ${typeFilter === t ? `${INCIDENT_COLORS[t]}60` : "oklch(0.22 0.02 250)"}`,
            }}
          >
            <p className="text-xl mb-1">
              {t === "Accident"
                ? "💥"
                : t === "HarshBraking"
                  ? "⚠️"
                  : t === "Overspeeding"
                    ? "🚀"
                    : t === "Pothole"
                      ? "🕳️"
                      : t === "RecklessDriving"
                        ? "🚨"
                        : "🚧"}
            </p>
            <p
              className="text-lg font-bold"
              style={{
                fontFamily: "Sora, sans-serif",
                color: INCIDENT_COLORS[t],
              }}
            >
              {typeCounts[t]}
            </p>
            <p
              className="text-xs mt-0.5"
              style={{ color: "oklch(0.50 0.02 250)" }}
            >
              {t.replace(/([A-Z])/g, " $1").trim()}
            </p>
          </button>
        ))}
      </div>

      <div className="flex gap-3 flex-wrap items-center">
        <span className="text-xs" style={{ color: "oklch(0.50 0.02 250)" }}>
          Severity:
        </span>
        {(["All", "Critical", "High", "Medium", "Low"] as SevFilter[]).map(
          (s) => (
            <button
              type="button"
              key={s}
              onClick={() => setSevFilter(s)}
              className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all"
              style={
                sevFilter === s
                  ? {
                      background: "oklch(0.65 0.22 250 / 0.15)",
                      color: "oklch(0.75 0.22 250)",
                      border: "1px solid oklch(0.65 0.22 250 / 0.4)",
                    }
                  : {
                      background: "oklch(0.16 0.015 250)",
                      color: "oklch(0.55 0.02 250)",
                      border: "1px solid oklch(0.22 0.02 250)",
                    }
              }
            >
              {s}
            </button>
          ),
        )}
      </div>

      {/* Canvas map */}
      <div
        className="rounded-xl overflow-hidden"
        style={{
          border: "1px solid oklch(0.25 0.02 250)",
          background: "#0d1117",
        }}
      >
        <canvas
          ref={canvasRef}
          width={900}
          height={520}
          className="w-full"
          style={{ display: "block" }}
        />
      </div>

      {/* Legend */}
      <div
        className="rounded-xl p-4"
        style={{
          background: "oklch(0.14 0.015 250)",
          border: "1px solid oklch(0.22 0.02 250)",
        }}
      >
        <p
          className="text-xs font-semibold mb-3"
          style={{ color: "oklch(0.65 0.02 250)" }}
        >
          Legend
        </p>
        <div className="flex flex-wrap gap-4">
          {INCIDENT_TYPES.map((t) => (
            <div key={t} className="flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ background: INCIDENT_COLORS[t] }}
              />
              <span
                className="text-xs"
                style={{ color: "oklch(0.65 0.02 250)" }}
              >
                {t}
              </span>
            </div>
          ))}
          <div className="ml-auto flex gap-3 items-center flex-wrap">
            <span className="text-xs" style={{ color: "oklch(0.45 0.02 250)" }}>
              Circle size = severity weight
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
