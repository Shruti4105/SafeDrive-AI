import PageHeader from "../components/PageHeader";
import { getSafetyRating } from "../simulation/engine";
import { useDashboardStore } from "../store/dashboardStore";

const BADGE_ICONS: Record<string, string> = {
  SevenDaysSafe: "🛡️",
  NoHarshBraking: "🔵",
  CommunityHelper: "🟢",
  TopFiveDriver: "🏆",
};

export default function Leaderboard() {
  const { drivers, activeDriverId } = useDashboardStore();

  const ranked = [...drivers].sort((a, b) => b.safetyScore - a.safetyScore);

  const getMedalStyle = (idx: number) => {
    if (idx === 0) return { color: "oklch(0.80 0.18 85)", label: "🥇" };
    if (idx === 1) return { color: "oklch(0.72 0.05 250)", label: "🥈" };
    if (idx === 2) return { color: "oklch(0.70 0.12 55)", label: "🥉" };
    return { color: "oklch(0.45 0.02 250)", label: `#${idx + 1}` };
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Driver Leaderboard"
        subtitle="Top 10 safest drivers ranked by safety score — updates in real-time"
      />

      {/* Top 3 podium */}
      <div className="grid grid-cols-3 gap-4 mb-2">
        {ranked.slice(0, 3).map((driver, idx) => {
          const { color, label } = getMedalStyle(idx);
          const rating = getSafetyRating(driver.safetyScore);
          const scoreColor =
            rating === "Safe"
              ? "oklch(0.75 0.18 145)"
              : rating === "Moderate"
                ? "oklch(0.80 0.18 55)"
                : "oklch(0.75 0.22 25)";
          const isActive = driver.id === activeDriverId;

          return (
            <div
              key={driver.id}
              className={`rounded-xl p-4 text-center transition-all ${idx === 0 ? "lg:scale-105" : ""}`}
              style={{
                background: isActive
                  ? "oklch(0.65 0.22 250 / 0.1)"
                  : "oklch(0.14 0.015 250)",
                border: isActive
                  ? "1px solid oklch(0.65 0.22 250 / 0.4)"
                  : `1px solid ${color}40`,
                boxShadow: idx === 0 ? `0 0 20px ${color}30` : undefined,
              }}
            >
              <p className="text-2xl mb-2">{label}</p>
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold mx-auto mb-2"
                style={{
                  background: `${color}20`,
                  border: `2px solid ${color}`,
                  color: color,
                  fontFamily: "Sora, sans-serif",
                }}
              >
                {driver.avatar}
              </div>
              <p
                className="text-sm font-semibold truncate"
                style={{ color: "oklch(0.92 0.01 250)" }}
              >
                {driver.name}
              </p>
              <p
                className="text-2xl font-black mt-1"
                style={{ fontFamily: "Sora, sans-serif", color: scoreColor }}
              >
                {Math.round(driver.safetyScore)}
              </p>
              <div className="flex justify-center gap-1 mt-2 flex-wrap">
                {driver.badges.map((b) => (
                  <span key={b} title={b} className="text-sm">
                    {BADGE_ICONS[b] ?? "⭐"}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Full table */}
      <div
        className="rounded-xl overflow-hidden"
        style={{
          background: "oklch(0.14 0.015 250)",
          border: "1px solid oklch(0.25 0.02 250)",
        }}
      >
        <div
          className="grid grid-cols-12 px-4 py-3 text-xs font-semibold uppercase tracking-wider"
          style={{
            background: "oklch(0.12 0.01 250)",
            color: "oklch(0.45 0.02 250)",
            borderBottom: "1px solid oklch(0.22 0.02 250)",
          }}
        >
          <div className="col-span-1">Rank</div>
          <div className="col-span-4">Driver</div>
          <div className="col-span-3">Score</div>
          <div className="col-span-2 text-center">Incidents</div>
          <div className="col-span-2">Badges</div>
        </div>

        {ranked.map((driver, idx) => {
          const { color, label } = getMedalStyle(idx);
          const rating = getSafetyRating(driver.safetyScore);
          const scoreColor =
            rating === "Safe"
              ? "oklch(0.75 0.18 145)"
              : rating === "Moderate"
                ? "oklch(0.80 0.18 55)"
                : "oklch(0.75 0.22 25)";
          const isActive = driver.id === activeDriverId;

          return (
            <div
              key={driver.id}
              className="grid grid-cols-12 px-4 py-3 items-center transition-all"
              style={{
                background: isActive
                  ? "oklch(0.65 0.22 250 / 0.06)"
                  : "transparent",
                borderBottom: "1px solid oklch(0.18 0.015 250)",
              }}
            >
              {/* Rank */}
              <div className="col-span-1">
                <span className="text-sm font-bold" style={{ color }}>
                  {label}
                </span>
              </div>

              {/* Driver */}
              <div className="col-span-4 flex items-center gap-2 min-w-0">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                  style={{
                    background: `${color}20`,
                    color,
                    fontFamily: "Sora, sans-serif",
                  }}
                >
                  {driver.avatar}
                </div>
                <div className="min-w-0">
                  <p
                    className="text-sm font-medium truncate"
                    style={{ color: "oklch(0.92 0.01 250)" }}
                  >
                    {driver.name}
                    {isActive && (
                      <span
                        className="ml-2 text-xs"
                        style={{ color: "oklch(0.65 0.22 250)" }}
                      >
                        (You)
                      </span>
                    )}
                  </p>
                  <p
                    className="text-xs"
                    style={{ color: "oklch(0.45 0.02 250)" }}
                  >
                    {driver.consecutiveSafeDays}d safe streak
                  </p>
                </div>
              </div>

              {/* Score */}
              <div className="col-span-3">
                <div className="flex items-center gap-2">
                  <span
                    className="text-sm font-bold"
                    style={{
                      color: scoreColor,
                      fontFamily: "Sora, sans-serif",
                    }}
                  >
                    {Math.round(driver.safetyScore)}
                  </span>
                  <div
                    className="flex-1 h-1.5 rounded-full"
                    style={{ background: "oklch(0.20 0.02 250)" }}
                  >
                    <div
                      className="h-1.5 rounded-full transition-all duration-500"
                      style={{
                        width: `${driver.safetyScore}%`,
                        background: scoreColor,
                      }}
                    />
                  </div>
                </div>
                <p
                  className="text-xs mt-0.5"
                  style={{ color: "oklch(0.45 0.02 250)" }}
                >
                  {rating}
                </p>
              </div>

              {/* Incidents */}
              <div className="col-span-2 text-center">
                <span
                  className="text-sm font-medium"
                  style={{ color: "oklch(0.75 0.02 250)" }}
                >
                  {driver.totalIncidents}
                </span>
              </div>

              {/* Badges */}
              <div className="col-span-2 flex gap-1 flex-wrap">
                {driver.badges.map((b) => (
                  <span key={b} title={b} className="text-sm">
                    {BADGE_ICONS[b] ?? "⭐"}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
