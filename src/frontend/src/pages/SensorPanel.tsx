import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import PageHeader from "../components/PageHeader";
import { useDashboardStore } from "../store/dashboardStore";
import { getStatusClass } from "../utils/incidentUtils";

function BarIndicator({
  value,
  min,
  max,
  color,
}: { value: number; min: number; max: number; color: string }) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  return (
    <div className="flex items-center gap-2">
      <div
        className="flex-1 h-2 rounded-full"
        style={{ background: "oklch(0.20 0.02 250)" }}
      >
        <div
          className="h-2 rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <span
        className="text-xs font-mono w-14 text-right"
        style={{ color: "oklch(0.75 0.02 250)" }}
      >
        {value.toFixed(3)}g
      </span>
    </div>
  );
}

function GyroBar({ value, color }: { value: number; color: string }) {
  const pct = Math.max(0, Math.min(100, ((value + 90) / 180) * 100));
  return (
    <div className="flex items-center gap-2">
      <div
        className="flex-1 h-2 rounded-full"
        style={{ background: "oklch(0.20 0.02 250)" }}
      >
        <div
          className="h-2 rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <span
        className="text-xs font-mono w-16 text-right"
        style={{ color: "oklch(0.75 0.02 250)" }}
      >
        {value.toFixed(1)}°/s
      </span>
    </div>
  );
}

export default function SensorPanel() {
  const {
    drivers,
    sensorReadings,
    speedHistory,
    accelZHistory,
    setActiveDriver,
    activeDriverId,
  } = useDashboardStore();

  const activeDriver =
    drivers.find((d) => d.id === activeDriverId) ?? drivers[0];
  const reading = sensorReadings[activeDriver.id];
  const speeds = speedHistory[activeDriver.id] ?? [];
  const accels = accelZHistory[activeDriver.id] ?? [];

  const speedData = speeds.map((s, i) => ({ t: i, speed: s }));
  const accelData = accels.map((a, i) => ({ t: i, accel: a }));

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="IoT Sensor Panel"
        subtitle="Live accelerometer, gyroscope, GPS readings — updates every 2s"
        action={
          <select
            value={activeDriver.id}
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

      {reading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Speed + Status */}
          <div
            className="rounded-xl p-5 flex flex-col items-center justify-center text-center"
            style={{
              background: "oklch(0.14 0.015 250)",
              border: `1px solid ${
                reading.status === "Accident"
                  ? "oklch(0.55 0.22 25 / 0.5)"
                  : reading.status === "HarshBraking"
                    ? "oklch(0.72 0.18 55 / 0.4)"
                    : "oklch(0.25 0.02 250)"
              }`,
            }}
          >
            <p
              className="text-xs uppercase tracking-widest mb-2"
              style={{ color: "oklch(0.50 0.02 250)" }}
            >
              Current Speed
            </p>
            <p
              className="text-7xl font-black leading-none"
              style={{
                fontFamily: "Sora, sans-serif",
                color:
                  reading.speed > 80
                    ? "oklch(0.75 0.22 25)"
                    : reading.speed > 60
                      ? "oklch(0.80 0.18 55)"
                      : "oklch(0.65 0.22 250)",
              }}
            >
              {reading.speed.toFixed(0)}
            </p>
            <p
              className="text-sm mt-1"
              style={{ color: "oklch(0.50 0.02 250)" }}
            >
              km/h
            </p>

            <div className="mt-4">
              <span
                className={`text-sm px-3 py-1.5 rounded-full font-semibold ${getStatusClass(reading.status)}`}
              >
                {reading.status}
              </span>
            </div>

            <div
              className="mt-4 text-xs space-y-1"
              style={{ color: "oklch(0.50 0.02 250)" }}
            >
              <p>📍 {reading.lat.toFixed(5)}</p>
              <p>📍 {reading.lng.toFixed(5)}</p>
            </div>
          </div>

          {/* Accelerometer */}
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
              Accelerometer
            </p>
            <div className="space-y-4">
              {[
                {
                  label: "X-axis (Longitudinal)",
                  value: reading.accelX,
                  color: "oklch(0.65 0.22 250)",
                },
                {
                  label: "Y-axis (Lateral)",
                  value: reading.accelY,
                  color: "oklch(0.80 0.18 55)",
                },
                {
                  label: "Z-axis (Vertical)",
                  value: reading.accelZ,
                  color: "oklch(0.75 0.18 145)",
                },
              ].map(({ label, value, color }) => (
                <div key={label}>
                  <p
                    className="text-xs mb-1.5"
                    style={{ color: "oklch(0.55 0.02 250)" }}
                  >
                    {label}
                  </p>
                  <BarIndicator value={value} min={-5} max={5} color={color} />
                </div>
              ))}
            </div>

            <div
              className="mt-5 pt-4"
              style={{ borderTop: "1px solid oklch(0.22 0.02 250)" }}
            >
              <p
                className="text-sm font-semibold mb-4"
                style={{
                  fontFamily: "Sora, sans-serif",
                  color: "oklch(0.88 0.01 250)",
                }}
              >
                Gyroscope
              </p>
              <div className="space-y-4">
                {[
                  {
                    label: "Roll",
                    value: reading.gyroX,
                    color: "oklch(0.78 0.15 300)",
                  },
                  {
                    label: "Pitch",
                    value: reading.gyroY,
                    color: "oklch(0.75 0.22 25)",
                  },
                  {
                    label: "Yaw",
                    value: reading.gyroZ,
                    color: "oklch(0.82 0.15 80)",
                  },
                ].map(({ label, value, color }) => (
                  <div key={label}>
                    <p
                      className="text-xs mb-1.5"
                      style={{ color: "oklch(0.55 0.02 250)" }}
                    >
                      {label}
                    </p>
                    <GyroBar value={value} color={color} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="space-y-5">
            <div
              className="rounded-xl p-5"
              style={{
                background: "oklch(0.14 0.015 250)",
                border: "1px solid oklch(0.25 0.02 250)",
              }}
            >
              <p
                className="text-sm font-semibold mb-3"
                style={{
                  fontFamily: "Sora, sans-serif",
                  color: "oklch(0.88 0.01 250)",
                }}
              >
                Speed History
              </p>
              <ResponsiveContainer width="100%" height={120}>
                <LineChart data={speedData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="oklch(0.22 0.02 250)"
                  />
                  <XAxis dataKey="t" hide />
                  <YAxis
                    domain={[0, 120]}
                    tick={{ fill: "oklch(0.45 0.02 250)", fontSize: 10 }}
                    width={28}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "oklch(0.16 0.015 250)",
                      border: "1px solid oklch(0.28 0.02 250)",
                      color: "oklch(0.88 0.01 250)",
                      fontSize: 11,
                    }}
                    formatter={(v: number) => [`${v.toFixed(1)} km/h`, "Speed"]}
                  />
                  <Line
                    type="monotone"
                    dataKey="speed"
                    stroke="oklch(0.65 0.22 250)"
                    strokeWidth={2}
                    dot={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div
              className="rounded-xl p-5"
              style={{
                background: "oklch(0.14 0.015 250)",
                border: "1px solid oklch(0.25 0.02 250)",
              }}
            >
              <p
                className="text-sm font-semibold mb-3"
                style={{
                  fontFamily: "Sora, sans-serif",
                  color: "oklch(0.88 0.01 250)",
                }}
              >
                Vertical Accel (Z)
              </p>
              <ResponsiveContainer width="100%" height={120}>
                <LineChart data={accelData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="oklch(0.22 0.02 250)"
                  />
                  <XAxis dataKey="t" hide />
                  <YAxis
                    domain={[-5, 5]}
                    tick={{ fill: "oklch(0.45 0.02 250)", fontSize: 10 }}
                    width={28}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "oklch(0.16 0.015 250)",
                      border: "1px solid oklch(0.28 0.02 250)",
                      color: "oklch(0.88 0.01 250)",
                      fontSize: 11,
                    }}
                    formatter={(v: number) => [`${v.toFixed(3)}g`, "Accel Z"]}
                  />
                  <Line
                    type="monotone"
                    dataKey="accel"
                    stroke="oklch(0.75 0.18 145)"
                    strokeWidth={2}
                    dot={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      ) : (
        <div
          className="rounded-xl py-16 text-center"
          style={{
            background: "oklch(0.14 0.015 250)",
            border: "1px solid oklch(0.22 0.02 250)",
          }}
        >
          <p className="text-4xl mb-3">📡</p>
          <p
            className="text-sm font-medium"
            style={{ color: "oklch(0.65 0.02 250)" }}
          >
            Waiting for sensor data...
          </p>
          <p className="text-xs mt-1" style={{ color: "oklch(0.45 0.02 250)" }}>
            Simulation will start momentarily
          </p>
        </div>
      )}
    </div>
  );
}
