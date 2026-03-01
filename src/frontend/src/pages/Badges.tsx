import { Lock } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { checkBadges } from "../simulation/engine";
import type { BadgeType } from "../simulation/engine";
import { useDashboardStore } from "../store/dashboardStore";

interface DriverProgress {
  consecutiveSafeDays: number;
  harshBrakingCount: number;
  communityReports: number;
  safetyScore: number;
}

interface BadgeConfig {
  id: BadgeType;
  title: string;
  description: string;
  icon: string;
  color: string;
  colorLight: string;
  progressLabel: (driver: DriverProgress) => string;
}

const BADGE_CONFIGS: BadgeConfig[] = [
  {
    id: "SevenDaysSafe",
    title: "7 Days Safe",
    description: "Drive safely for 7 consecutive days without any incidents",
    icon: "🛡️",
    color: "oklch(0.80 0.18 85)",
    colorLight: "oklch(0.80 0.18 85 / 0.15)",
    progressLabel: (d) => `${d.consecutiveSafeDays} / 7 days`,
  },
  {
    id: "NoHarshBraking",
    title: "Smooth Stopper",
    description:
      "No harsh braking incidents recorded — maintain smooth deceleration",
    icon: "🔵",
    color: "oklch(0.65 0.22 250)",
    colorLight: "oklch(0.65 0.22 250 / 0.15)",
    progressLabel: (d) =>
      d.harshBrakingCount === 0
        ? "Achieved! 0 harsh braking events"
        : `${d.harshBrakingCount} harsh braking events (need 0)`,
  },
  {
    id: "CommunityHelper",
    title: "Community Hero",
    description: "Report 3 or more incidents to help the community",
    icon: "🌟",
    color: "oklch(0.65 0.18 145)",
    colorLight: "oklch(0.65 0.18 145 / 0.15)",
    progressLabel: (d) => `${d.communityReports} / 3 reports`,
  },
  {
    id: "TopFiveDriver",
    title: "Elite Driver",
    description: "Maintain a safety score of 88 or higher",
    icon: "🏆",
    color: "oklch(0.70 0.15 300)",
    colorLight: "oklch(0.70 0.15 300 / 0.15)",
    progressLabel: (d) => `${Math.round(d.safetyScore)} / 88 score needed`,
  },
];

export default function Badges() {
  const { drivers, incidents, activeDriverId, setActiveDriver } =
    useDashboardStore();

  const driver = drivers.find((d) => d.id === activeDriverId) ?? drivers[0];
  const earnedBadges = checkBadges(driver, incidents);
  const driverIncidents = incidents.filter((i) => i.driverId === driver.id);
  const harshBrakingCount = driverIncidents.filter(
    (i) => i.type === "HarshBraking",
  ).length;
  const communityReports = incidents.filter(
    (i) => i.reportedBy === driver.name && i.driverId !== driver.id,
  ).length;

  const driverData: DriverProgress = {
    consecutiveSafeDays: driver.consecutiveSafeDays,
    harshBrakingCount,
    communityReports,
    safetyScore: driver.safetyScore,
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Achievement Badges"
        subtitle="Earn badges through safe driving and community contributions"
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

      {/* Driver summary */}
      <div
        className="rounded-xl p-4 flex items-center gap-4"
        style={{
          background: "oklch(0.14 0.015 250)",
          border: "1px solid oklch(0.25 0.02 250)",
        }}
      >
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold"
          style={{
            background: "oklch(0.65 0.22 250 / 0.15)",
            color: "oklch(0.65 0.22 250)",
            fontFamily: "Sora, sans-serif",
            border: "2px solid oklch(0.65 0.22 250 / 0.4)",
          }}
        >
          {driver.avatar}
        </div>
        <div>
          <p
            className="font-semibold"
            style={{ color: "oklch(0.92 0.01 250)" }}
          >
            {driver.name}
          </p>
          <p className="text-sm" style={{ color: "oklch(0.55 0.02 250)" }}>
            {earnedBadges.length} / {BADGE_CONFIGS.length} badges earned
          </p>
        </div>
        <div className="ml-auto flex gap-1">
          {earnedBadges.map((b) => {
            const config = BADGE_CONFIGS.find((c) => c.id === b);
            return (
              <span key={b} className="text-2xl" title={config?.title}>
                {config?.icon}
              </span>
            );
          })}
        </div>
      </div>

      {/* Badge grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {BADGE_CONFIGS.map((badge) => {
          const isEarned = earnedBadges.includes(badge.id);
          const progressText = badge.progressLabel(driverData);

          return (
            <div
              key={badge.id}
              className="rounded-xl p-5 transition-all duration-300"
              style={{
                background: isEarned
                  ? badge.colorLight
                  : "oklch(0.14 0.015 250)",
                border: `1px solid ${isEarned ? `${badge.color}50` : "oklch(0.22 0.02 250)"}`,
                boxShadow: isEarned ? `0 0 20px ${badge.color}25` : undefined,
                opacity: isEarned ? 1 : 0.65,
              }}
            >
              <div className="flex items-start gap-4">
                {/* Badge icon */}
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shrink-0 relative"
                  style={{
                    background: isEarned
                      ? badge.colorLight
                      : "oklch(0.18 0.015 250)",
                    border: `2px solid ${isEarned ? `${badge.color}60` : "oklch(0.25 0.02 250)"}`,
                  }}
                >
                  <span className={isEarned ? "" : "grayscale opacity-50"}>
                    {badge.icon}
                  </span>
                  {!isEarned && (
                    <div
                      className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
                      style={{
                        background: "oklch(0.20 0.02 250)",
                        border: "1px solid oklch(0.30 0.02 250)",
                      }}
                    >
                      <Lock
                        className="w-2.5 h-2.5"
                        style={{ color: "oklch(0.50 0.02 250)" }}
                      />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p
                      className="font-semibold"
                      style={{
                        fontFamily: "Sora, sans-serif",
                        color: isEarned ? badge.color : "oklch(0.72 0.02 250)",
                      }}
                    >
                      {badge.title}
                    </p>
                    {isEarned && (
                      <span
                        className="text-xs px-2 py-0.5 rounded-full font-medium"
                        style={{
                          background: `${badge.color}25`,
                          color: badge.color,
                          border: `1px solid ${badge.color}50`,
                        }}
                      >
                        Earned
                      </span>
                    )}
                  </div>
                  <p
                    className="text-xs mb-3"
                    style={{ color: "oklch(0.55 0.02 250)" }}
                  >
                    {badge.description}
                  </p>

                  {/* Progress */}
                  <div>
                    <p
                      className="text-xs mb-1"
                      style={{
                        color: isEarned ? badge.color : "oklch(0.50 0.02 250)",
                      }}
                    >
                      {progressText}
                    </p>
                    <div
                      className="w-full h-1.5 rounded-full"
                      style={{
                        background: isEarned
                          ? badge.color
                          : "oklch(0.22 0.02 250)",
                      }}
                    >
                      <div
                        className="h-1.5 rounded-full transition-all duration-500"
                        style={{
                          background: badge.color,
                          width: (() => {
                            if (badge.id === "SevenDaysSafe") {
                              return `${Math.min(100, (driverData.consecutiveSafeDays / 7) * 100)}%`;
                            }
                            if (badge.id === "NoHarshBraking") {
                              return driverData.harshBrakingCount === 0
                                ? "100%"
                                : "0%";
                            }
                            if (badge.id === "CommunityHelper") {
                              return `${Math.min(100, (driverData.communityReports / 3) * 100)}%`;
                            }
                            if (badge.id === "TopFiveDriver") {
                              return `${Math.min(100, (driverData.safetyScore / 88) * 100)}%`;
                            }
                            return "0%";
                          })(),
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* All drivers badges overview */}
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
          All Drivers — Badge Overview
        </h2>
        <div className="space-y-2">
          {drivers.map((d) => {
            const dbadges = checkBadges(d, incidents);
            return (
              <div
                key={d.id}
                className="flex items-center gap-3 py-2 px-3 rounded-lg"
                style={{
                  background:
                    d.id === activeDriverId
                      ? "oklch(0.65 0.22 250 / 0.08)"
                      : "transparent",
                }}
              >
                <span
                  className="text-xs w-20 font-medium truncate"
                  style={{ color: "oklch(0.72 0.02 250)" }}
                >
                  {d.name.split(" ")[0]}
                </span>
                <div className="flex gap-1">
                  {BADGE_CONFIGS.map((bc) => (
                    <span
                      key={bc.id}
                      className="text-base"
                      title={bc.title}
                      style={{ opacity: dbadges.includes(bc.id) ? 1 : 0.15 }}
                    >
                      {bc.icon}
                    </span>
                  ))}
                </div>
                <span
                  className="ml-auto text-xs"
                  style={{ color: "oklch(0.45 0.02 250)" }}
                >
                  {dbadges.length}/{BADGE_CONFIGS.length}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
