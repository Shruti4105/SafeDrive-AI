import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  variant?: "default" | "danger" | "success" | "warning" | "primary";
  glowing?: boolean;
}

const VARIANT_STYLES = {
  default: {
    iconBg: "oklch(0.65 0.22 250 / 0.12)",
    iconColor: "oklch(0.65 0.22 250)",
    valueColor: "oklch(0.92 0.01 250)",
  },
  danger: {
    iconBg: "oklch(0.55 0.22 25 / 0.12)",
    iconColor: "oklch(0.75 0.22 25)",
    valueColor: "oklch(0.75 0.22 25)",
  },
  success: {
    iconBg: "oklch(0.65 0.18 145 / 0.12)",
    iconColor: "oklch(0.75 0.18 145)",
    valueColor: "oklch(0.75 0.18 145)",
  },
  warning: {
    iconBg: "oklch(0.72 0.18 55 / 0.12)",
    iconColor: "oklch(0.80 0.18 55)",
    valueColor: "oklch(0.80 0.18 55)",
  },
  primary: {
    iconBg: "oklch(0.65 0.22 250 / 0.15)",
    iconColor: "oklch(0.65 0.22 250)",
    valueColor: "oklch(0.65 0.22 250)",
  },
};

export default function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  variant = "default",
  glowing = false,
}: StatCardProps) {
  const styles = VARIANT_STYLES[variant];

  return (
    <div
      className="stat-card"
      style={
        glowing
          ? {
              boxShadow:
                variant === "danger"
                  ? "0 0 20px oklch(0.55 0.22 25 / 0.35)"
                  : "0 0 20px oklch(0.65 0.22 250 / 0.25)",
              borderColor:
                variant === "danger"
                  ? "oklch(0.55 0.22 25 / 0.4)"
                  : "oklch(0.65 0.22 250 / 0.35)",
            }
          : undefined
      }
    >
      {/* Background gradient */}
      <div
        className="absolute inset-0 rounded-xl opacity-30"
        style={{
          background: `radial-gradient(ellipse at top right, ${styles.iconBg}, transparent 60%)`,
        }}
        aria-hidden="true"
      />

      <div className="relative flex items-start justify-between">
        <div>
          <p
            className="text-xs font-medium uppercase tracking-wider mb-2"
            style={{ color: "oklch(0.50 0.02 250)" }}
          >
            {label}
          </p>
          <p
            className="text-3xl font-bold"
            style={{ fontFamily: "Sora, sans-serif", color: styles.valueColor }}
          >
            {value}
          </p>
          {trend && (
            <p
              className="text-xs mt-1"
              style={{ color: "oklch(0.55 0.02 250)" }}
            >
              {trend}
            </p>
          )}
        </div>
        <div
          className="flex items-center justify-center w-10 h-10 rounded-xl"
          style={{ background: styles.iconBg }}
        >
          <Icon className="w-5 h-5" style={{ color: styles.iconColor }} />
        </div>
      </div>
    </div>
  );
}
