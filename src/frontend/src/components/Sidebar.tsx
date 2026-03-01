import {
  Activity,
  AlertTriangle,
  Award,
  BarChart2,
  Car,
  Cpu,
  Home,
  Map as MapIcon,
  Menu,
  Pause,
  Phone,
  Play,
  Shield,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { useDashboardStore } from "../store/dashboardStore";

export type PageKey =
  | "overview"
  | "incidents"
  | "sensor"
  | "report"
  | "heatmap"
  | "safety"
  | "leaderboard"
  | "community"
  | "emergency"
  | "weekly"
  | "badges";

interface SidebarProps {
  currentPage: PageKey;
  onNavigate: (page: PageKey) => void;
  collapsed: boolean;
  onToggle: () => void;
}

const NAV_ITEMS: { key: PageKey; label: string; Icon: React.ElementType }[] = [
  { key: "overview", label: "Dashboard", Icon: Home },
  { key: "incidents", label: "Incident Feed", Icon: Activity },
  { key: "sensor", label: "Sensor Panel", Icon: Cpu },
  { key: "report", label: "Report Incident", Icon: AlertTriangle },
  { key: "heatmap", label: "Heatmap", Icon: MapIcon },
  { key: "safety", label: "Safety Score", Icon: Shield },
  { key: "leaderboard", label: "Leaderboard", Icon: Trophy },
  { key: "community", label: "Community", Icon: Users },
  { key: "emergency", label: "Emergency", Icon: Phone },
  { key: "weekly", label: "Weekly Report", Icon: BarChart2 },
  { key: "badges", label: "Badges", Icon: Award },
];

export default function Sidebar({
  currentPage,
  onNavigate,
  collapsed,
  onToggle,
}: SidebarProps) {
  const { simulationRunning, toggleSimulation } = useDashboardStore();

  return (
    <>
      {/* Mobile overlay */}
      {!collapsed && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={onToggle}
          onKeyDown={(e) => e.key === "Escape" && onToggle()}
          aria-hidden="true"
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 z-40 h-full flex flex-col
          transition-all duration-300 ease-in-out
          ${collapsed ? "w-0 md:w-16 overflow-hidden" : "w-64"}
          bg-sidebar-surface border-r border-subtle
        `}
        style={{ background: "oklch(0.12 0.015 250)" }}
      >
        {/* Logo */}
        <div
          className="flex items-center gap-3 px-4 py-4 border-b border-subtle shrink-0"
          style={{ borderColor: "oklch(0.22 0.02 250)" }}
        >
          <div
            className="flex items-center justify-center w-9 h-9 rounded-xl shrink-0"
            style={{
              background: "oklch(0.65 0.22 250 / 0.15)",
              border: "1px solid oklch(0.65 0.22 250 / 0.3)",
            }}
          >
            <Car
              className="w-5 h-5"
              style={{ color: "oklch(0.65 0.22 250)" }}
            />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p
                className="text-sm font-bold leading-none truncate"
                style={{
                  fontFamily: "Sora, sans-serif",
                  color: "oklch(0.92 0.01 250)",
                }}
              >
                SafeDrive AI
              </p>
              <p
                className="text-xs mt-0.5 truncate"
                style={{ color: "oklch(0.55 0.02 250)" }}
              >
                Road Safety Dashboard
              </p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {NAV_ITEMS.map(({ key, label, Icon }) => {
            const isActive = currentPage === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onNavigate(key)}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                  transition-all duration-200 text-left
                  ${collapsed ? "justify-center" : ""}
                  ${isActive ? "text-primary-color" : "hover:text-foreground"}
                `}
                style={
                  isActive
                    ? {
                        background: "oklch(0.65 0.22 250 / 0.12)",
                        color: "oklch(0.65 0.22 250)",
                        boxShadow: "inset 3px 0 0 oklch(0.65 0.22 250)",
                      }
                    : { color: "oklch(0.58 0.02 250)" }
                }
                title={collapsed ? label : undefined}
              >
                <Icon
                  className="w-4 h-4 shrink-0"
                  style={
                    isActive ? { color: "oklch(0.65 0.22 250)" } : undefined
                  }
                />
                {!collapsed && <span>{label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Simulation toggle */}
        {!collapsed && (
          <div
            className="px-3 py-3 border-t border-subtle shrink-0"
            style={{ borderColor: "oklch(0.22 0.02 250)" }}
          >
            <button
              type="button"
              onClick={toggleSimulation}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200"
              style={
                simulationRunning
                  ? {
                      background: "oklch(0.65 0.18 145 / 0.12)",
                      color: "oklch(0.75 0.18 145)",
                      border: "1px solid oklch(0.65 0.18 145 / 0.3)",
                    }
                  : {
                      background: "oklch(0.55 0.22 25 / 0.12)",
                      color: "oklch(0.75 0.22 25)",
                      border: "1px solid oklch(0.55 0.22 25 / 0.3)",
                    }
              }
            >
              {simulationRunning ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
              <span>
                {simulationRunning ? "Simulation Live" : "Simulation Paused"}
              </span>
              <span
                className="ml-auto w-2 h-2 rounded-full"
                style={
                  simulationRunning
                    ? {
                        background: "oklch(0.65 0.18 145)",
                        boxShadow: "0 0 6px oklch(0.65 0.18 145)",
                        animation: "pulse 2s infinite",
                      }
                    : { background: "oklch(0.55 0.22 25)" }
                }
              />
            </button>
          </div>
        )}
      </aside>

      {/* Toggle button */}
      <button
        type="button"
        onClick={onToggle}
        className="fixed top-4 z-50 flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-300"
        style={{
          left: collapsed ? "calc(1rem)" : "calc(16rem - 0.5rem)",
          background: "oklch(0.18 0.015 250)",
          border: "1px solid oklch(0.25 0.02 250)",
          color: "oklch(0.65 0.02 250)",
        }}
        aria-label="Toggle sidebar"
      >
        {collapsed ? <Menu className="w-4 h-4" /> : <X className="w-4 h-4" />}
      </button>
    </>
  );
}
