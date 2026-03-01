import { useState } from "react";
import { toast } from "sonner";
import PageHeader from "../components/PageHeader";
import type { IncidentType, Severity } from "../simulation/engine";
import { useDashboardStore } from "../store/dashboardStore";
import {
  formatRelativeTime,
  getIncidentIcon,
  getSeverityClass,
} from "../utils/incidentUtils";

export default function ReportIncident() {
  const { drivers, incidents, addIncident, activeDriverId } =
    useDashboardStore();

  const [form, setForm] = useState({
    type: "Pothole" as IncidentType,
    severity: "Medium" as Severity,
    lat: "19.0760",
    lng: "72.8777",
    description: "",
    driverId: activeDriverId,
  });
  const [submitting, setSubmitting] = useState(false);

  const selectedDriver =
    drivers.find((d) => d.id === form.driverId) ?? drivers[0];

  const myReports = incidents
    .filter((i) => i.reportedBy === selectedDriver.name)
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 5);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const lat = Number.parseFloat(form.lat);
    const lng = Number.parseFloat(form.lng);

    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      toast.error("Invalid coordinates");
      return;
    }
    if (lat < 18.89 || lat > 19.27 || lng < 72.77 || lng > 73.08) {
      toast.error("Coordinates must be within Mumbai bounds");
      return;
    }
    if (!form.description.trim()) {
      toast.error("Please add a description");
      return;
    }

    setSubmitting(true);

    const incident = {
      id: `inc_manual_${Date.now()}`,
      driverId: form.driverId,
      type: form.type,
      severity: form.severity,
      lat,
      lng,
      description: form.description,
      timestamp: Date.now(),
      upvotes: 0,
      downvotes: 0,
      verified: false,
      reportedBy: selectedDriver.name,
    };

    addIncident(incident);

    toast.success(
      `Incident reported: ${form.type} at ${lat.toFixed(4)}, ${lng.toFixed(4)}`,
    );

    setForm((prev) => ({ ...prev, description: "" }));
    setSubmitting(false);
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <PageHeader
        title="Report Incident"
        subtitle="Manually report road hazards, accidents, and driving violations"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <div
          className="rounded-xl p-6"
          style={{
            background: "oklch(0.14 0.015 250)",
            border: "1px solid oklch(0.25 0.02 250)",
          }}
        >
          <h2
            className="text-sm font-semibold mb-5"
            style={{
              fontFamily: "Sora, sans-serif",
              color: "oklch(0.88 0.01 250)",
            }}
          >
            New Report
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Reporter */}
            <div>
              <label
                htmlFor="report-driver"
                className="text-xs mb-1.5 block"
                style={{ color: "oklch(0.55 0.02 250)" }}
              >
                Report As
              </label>
              <select
                id="report-driver"
                value={form.driverId}
                onChange={(e) =>
                  setForm((p) => ({ ...p, driverId: e.target.value }))
                }
                className="w-full text-sm px-3 py-2 rounded-lg outline-none"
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
            </div>

            {/* Type */}
            <div>
              <label
                htmlFor="report-type"
                className="text-xs mb-1.5 block"
                style={{ color: "oklch(0.55 0.02 250)" }}
              >
                Incident Type
              </label>
              <select
                id="report-type"
                value={form.type}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    type: e.target.value as IncidentType,
                  }))
                }
                className="w-full text-sm px-3 py-2 rounded-lg outline-none"
                style={{
                  background: "oklch(0.18 0.015 250)",
                  color: "oklch(0.88 0.01 250)",
                  border: "1px solid oklch(0.28 0.02 250)",
                }}
              >
                {(
                  [
                    "Pothole",
                    "Accident",
                    "RecklessDriving",
                    "RoadBlockage",
                    "HarshBraking",
                    "Overspeeding",
                  ] as IncidentType[]
                ).map((t) => (
                  <option
                    key={t}
                    value={t}
                    style={{ background: "oklch(0.14 0.015 250)" }}
                  >
                    {getIncidentIcon(t)} {t}
                  </option>
                ))}
              </select>
            </div>

            {/* Severity */}
            <div>
              <p
                className="text-xs mb-1.5 block"
                style={{ color: "oklch(0.55 0.02 250)" }}
              >
                Severity
              </p>
              <div className="grid grid-cols-4 gap-2">
                {(["Low", "Medium", "High", "Critical"] as Severity[]).map(
                  (s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, severity: s }))}
                      className={`text-xs py-2 rounded-lg font-medium transition-all ${getSeverityClass(s)} ${form.severity === s ? "ring-2 ring-offset-1" : "opacity-50 hover:opacity-80"}`}
                    >
                      {s}
                    </button>
                  ),
                )}
              </div>
            </div>

            {/* Coordinates */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="report-lat"
                  className="text-xs mb-1.5 block"
                  style={{ color: "oklch(0.55 0.02 250)" }}
                >
                  Latitude (18.89–19.27)
                </label>
                <input
                  id="report-lat"
                  type="number"
                  step="0.0001"
                  value={form.lat}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, lat: e.target.value }))
                  }
                  className="w-full text-sm px-3 py-2 rounded-lg outline-none"
                  style={{
                    background: "oklch(0.18 0.015 250)",
                    color: "oklch(0.88 0.01 250)",
                    border: "1px solid oklch(0.28 0.02 250)",
                  }}
                />
              </div>
              <div>
                <label
                  htmlFor="report-lng"
                  className="text-xs mb-1.5 block"
                  style={{ color: "oklch(0.55 0.02 250)" }}
                >
                  Longitude (72.77–73.08)
                </label>
                <input
                  id="report-lng"
                  type="number"
                  step="0.0001"
                  value={form.lng}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, lng: e.target.value }))
                  }
                  className="w-full text-sm px-3 py-2 rounded-lg outline-none"
                  style={{
                    background: "oklch(0.18 0.015 250)",
                    color: "oklch(0.88 0.01 250)",
                    border: "1px solid oklch(0.28 0.02 250)",
                  }}
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="report-desc"
                className="text-xs mb-1.5 block"
                style={{ color: "oklch(0.55 0.02 250)" }}
              >
                Description
              </label>
              <textarea
                id="report-desc"
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Describe the incident..."
                rows={4}
                className="w-full text-sm px-3 py-2 rounded-lg outline-none resize-none"
                style={{
                  background: "oklch(0.18 0.015 250)",
                  color: "oklch(0.88 0.01 250)",
                  border: "1px solid oklch(0.28 0.02 250)",
                }}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-lg text-sm font-semibold transition-all duration-200 disabled:opacity-50"
              style={{
                background: "oklch(0.65 0.22 250)",
                color: "oklch(0.98 0 0)",
              }}
            >
              {submitting ? "Submitting..." : "Submit Report"}
            </button>
          </form>
        </div>

        {/* Recent reports */}
        <div
          className="rounded-xl p-6"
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
            Your Recent Reports
          </h2>
          {myReports.length > 0 ? (
            <div className="space-y-3">
              {myReports.map((inc) => (
                <div
                  key={inc.id}
                  className="flex items-start gap-3 p-3 rounded-lg"
                  style={{ background: "oklch(0.12 0.01 250)" }}
                >
                  <span className="text-xl shrink-0">
                    {getIncidentIcon(inc.type)}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className="text-sm font-medium"
                        style={{ color: "oklch(0.88 0.01 250)" }}
                      >
                        {inc.type}
                      </span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${getSeverityClass(inc.severity)}`}
                      >
                        {inc.severity}
                      </span>
                    </div>
                    <p
                      className="text-xs truncate"
                      style={{ color: "oklch(0.55 0.02 250)" }}
                    >
                      {inc.description}
                    </p>
                    <p
                      className="text-xs mt-1"
                      style={{ color: "oklch(0.42 0.02 250)" }}
                    >
                      {inc.lat.toFixed(4)}, {inc.lng.toFixed(4)} ·{" "}
                      {formatRelativeTime(inc.timestamp)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-3xl mb-2">📋</p>
              <p className="text-sm" style={{ color: "oklch(0.50 0.02 250)" }}>
                No reports yet
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
