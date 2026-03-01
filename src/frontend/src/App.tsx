import { Toaster } from "@/components/ui/sonner";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import Sidebar, { type PageKey } from "./components/Sidebar";
import { useDashboardStore } from "./store/dashboardStore";

import Badges from "./pages/Badges";
import CommunityReports from "./pages/CommunityReports";
import EmergencyContacts from "./pages/EmergencyContacts";
import Heatmap from "./pages/Heatmap";
import IncidentFeed from "./pages/IncidentFeed";
import Leaderboard from "./pages/Leaderboard";
// Lazy-loaded page components
import Overview from "./pages/Overview";
import ReportIncident from "./pages/ReportIncident";
import SafetyScore from "./pages/SafetyScore";
import SensorPanel from "./pages/SensorPanel";
import WeeklyReport from "./pages/WeeklyReport";

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageKey>("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { tickSimulation, simulationRunning } = useDashboardStore();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastToastRef = useRef<number>(0);

  useEffect(() => {
    if (!simulationRunning) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = setInterval(() => {
      const alerts = tickSimulation();
      const now = Date.now();

      for (const alert of alerts) {
        // Throttle toasts — max 1 every 3s
        if (now - lastToastRef.current < 3000) continue;
        lastToastRef.current = now;

        if (alert.severity === "critical") {
          toast.error(alert.message, {
            duration: 5000,
            className: "border border-red-500/30",
          });
        } else if (alert.severity === "warning") {
          toast.warning(alert.message, {
            duration: 4000,
          });
        } else {
          toast.success(alert.message, {
            duration: 3000,
          });
        }
      }
    }, 2000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [simulationRunning, tickSimulation]);

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ background: "oklch(0.10 0.01 250)" }}
    >
      <Sidebar
        currentPage={currentPage}
        onNavigate={(page) => setCurrentPage(page)}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((v) => !v)}
      />

      {/* Main content */}
      <main
        className="flex-1 overflow-y-auto transition-all duration-300"
        style={{
          marginLeft: sidebarCollapsed ? "4rem" : "16rem",
        }}
      >
        <div className="min-h-screen p-6 pt-14 md:pt-6">
          {currentPage === "overview" && (
            <Overview onNavigate={setCurrentPage} />
          )}
          {currentPage === "incidents" && <IncidentFeed />}
          {currentPage === "sensor" && <SensorPanel />}
          {currentPage === "report" && <ReportIncident />}
          {currentPage === "heatmap" && <Heatmap />}
          {currentPage === "safety" && <SafetyScore />}
          {currentPage === "leaderboard" && <Leaderboard />}
          {currentPage === "community" && <CommunityReports />}
          {currentPage === "emergency" && <EmergencyContacts />}
          {currentPage === "weekly" && <WeeklyReport />}
          {currentPage === "badges" && <Badges />}
        </div>

        {/* Footer */}
        <footer
          className="px-6 py-4 text-center text-xs"
          style={{ color: "oklch(0.40 0.02 250)" }}
        >
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
            style={{ color: "oklch(0.65 0.22 250)" }}
          >
            caffeine.ai
          </a>
        </footer>
      </main>

      <Toaster
        position="top-right"
        theme="dark"
        toastOptions={{
          style: {
            background: "oklch(0.14 0.015 250)",
            border: "1px solid oklch(0.25 0.02 250)",
            color: "oklch(0.92 0.01 250)",
          },
        }}
      />
    </div>
  );
}
