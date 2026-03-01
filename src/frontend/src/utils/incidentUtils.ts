import type {
  DrivingStatus,
  IncidentType,
  Severity,
} from "../simulation/engine";

export function getSeverityClass(severity: Severity): string {
  switch (severity) {
    case "Critical":
      return "severity-critical";
    case "High":
      return "severity-high";
    case "Medium":
      return "severity-medium";
    case "Low":
      return "severity-low";
    default:
      return "severity-low";
  }
}

export function getStatusClass(status: DrivingStatus): string {
  switch (status) {
    case "Normal":
      return "status-normal";
    case "HarshBraking":
      return "status-braking";
    case "Accident":
      return "status-accident";
    case "RecklessDriving":
      return "status-reckless";
    case "Overspeeding":
      return "status-speeding";
    default:
      return "status-normal";
  }
}

export function getIncidentColor(type: IncidentType): string {
  switch (type) {
    case "Accident":
      return "oklch(0.75 0.22 25)";
    case "HarshBraking":
      return "oklch(0.80 0.18 55)";
    case "Overspeeding":
      return "oklch(0.75 0.22 250)";
    case "Pothole":
      return "oklch(0.75 0.15 80)";
    case "RecklessDriving":
      return "oklch(0.78 0.15 300)";
    case "RoadBlockage":
      return "oklch(0.60 0.02 250)";
    default:
      return "oklch(0.60 0.02 250)";
  }
}

export function formatRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function getIncidentIcon(type: IncidentType): string {
  switch (type) {
    case "Accident":
      return "💥";
    case "HarshBraking":
      return "⚠️";
    case "Overspeeding":
      return "🚀";
    case "Pothole":
      return "🕳️";
    case "RecklessDriving":
      return "🚨";
    case "RoadBlockage":
      return "🚧";
    default:
      return "📍";
  }
}

export function getSeverityWeight(severity: Severity): number {
  switch (severity) {
    case "Critical":
      return 4;
    case "High":
      return 3;
    case "Medium":
      return 2;
    case "Low":
      return 1;
    default:
      return 1;
  }
}
