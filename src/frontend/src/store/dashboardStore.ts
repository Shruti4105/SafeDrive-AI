import { create } from "zustand";
import {
  type BadgeType,
  type Driver,
  type EmergencyContact,
  type Incident,
  type IncidentType,
  SEED_DRIVERS,
  SEED_INCIDENTS,
  type SensorReading,
  checkBadges,
  generateNewIncident,
  generateTick,
} from "../simulation/engine";

export type {
  Driver,
  Incident,
  SensorReading,
  EmergencyContact,
  BadgeType,
  IncidentType,
};

export interface Alert {
  id: string;
  message: string;
  severity: "info" | "warning" | "critical";
  timestamp: number;
}

interface DashboardState {
  drivers: Driver[];
  incidents: Incident[];
  sensorReadings: Record<string, SensorReading>;
  contacts: EmergencyContact[];
  activeDriverId: string;
  simulationRunning: boolean;
  alertQueue: Alert[];
  speedHistory: Record<string, number[]>;
  accelZHistory: Record<string, number[]>;

  // Actions
  addIncident: (incident: Incident) => void;
  updateDriver: (driverId: string, updates: Partial<Driver>) => void;
  setSensorReading: (reading: SensorReading) => void;
  setActiveDriver: (driverId: string) => void;
  addContact: (contact: EmergencyContact) => void;
  removeContact: (contactId: string) => void;
  triggerEmergencyAlert: (driverId: string) => void;
  resetEmergencyAlerts: (driverId: string) => void;
  upvoteIncident: (incidentId: string) => void;
  downvoteIncident: (incidentId: string) => void;
  toggleSimulation: () => void;
  tickSimulation: () => Alert[];
  dismissAlert: (alertId: string) => void;
}

const STORAGE_KEY = "safedrive_state";

function loadPersistedState(): Partial<DashboardState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Partial<DashboardState>;
    return {
      drivers: parsed.drivers ?? SEED_DRIVERS,
      incidents: parsed.incidents ?? SEED_INCIDENTS,
      contacts: parsed.contacts ?? [],
      activeDriverId: parsed.activeDriverId ?? "d1",
    };
  } catch {
    return {};
  }
}

function persistState(state: DashboardState): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        drivers: state.drivers,
        incidents: state.incidents,
        contacts: state.contacts,
        activeDriverId: state.activeDriverId,
      }),
    );
  } catch {
    // ignore
  }
}

const persisted = loadPersistedState();

export const useDashboardStore = create<DashboardState>((set, get) => ({
  drivers: persisted.drivers ?? SEED_DRIVERS,
  incidents: persisted.incidents ?? SEED_INCIDENTS,
  sensorReadings: {},
  contacts: persisted.contacts ?? [
    {
      id: "ec1",
      driverId: "d1",
      name: "Sunita Sharma",
      phone: "+91-98765-43210",
      relation: "Spouse",
      alertSent: false,
    },
    {
      id: "ec2",
      driverId: "d1",
      name: "Ramesh Sharma",
      phone: "+91-87654-32109",
      relation: "Parent",
      alertSent: false,
    },
  ],
  activeDriverId: persisted.activeDriverId ?? "d1",
  simulationRunning: true,
  alertQueue: [],
  speedHistory: {},
  accelZHistory: {},

  addIncident: (incident) => {
    set((state) => {
      const next = {
        ...state,
        incidents: [incident, ...state.incidents].slice(0, 200),
      };
      persistState(next as DashboardState);
      return next;
    });
  },

  updateDriver: (driverId, updates) => {
    set((state) => {
      const next = {
        ...state,
        drivers: state.drivers.map((d) =>
          d.id === driverId ? { ...d, ...updates } : d,
        ),
      };
      persistState(next as DashboardState);
      return next;
    });
  },

  setSensorReading: (reading) => {
    set((state) => {
      const prevHistory = state.speedHistory[reading.driverId] ?? [];
      const prevAccelHistory = state.accelZHistory[reading.driverId] ?? [];
      return {
        sensorReadings: {
          ...state.sensorReadings,
          [reading.driverId]: reading,
        },
        speedHistory: {
          ...state.speedHistory,
          [reading.driverId]: [...prevHistory, reading.speed].slice(-30),
        },
        accelZHistory: {
          ...state.accelZHistory,
          [reading.driverId]: [...prevAccelHistory, reading.accelZ].slice(-30),
        },
      };
    });
  },

  setActiveDriver: (driverId) => {
    set((state) => {
      const next = { ...state, activeDriverId: driverId };
      persistState(next as DashboardState);
      return next;
    });
  },

  addContact: (contact) => {
    set((state) => {
      const next = { ...state, contacts: [...state.contacts, contact] };
      persistState(next as DashboardState);
      return next;
    });
  },

  removeContact: (contactId) => {
    set((state) => {
      const next = {
        ...state,
        contacts: state.contacts.filter((c) => c.id !== contactId),
      };
      persistState(next as DashboardState);
      return next;
    });
  },

  triggerEmergencyAlert: (driverId) => {
    set((state) => {
      const next = {
        ...state,
        contacts: state.contacts.map((c) =>
          c.driverId === driverId ? { ...c, alertSent: true } : c,
        ),
      };
      persistState(next as DashboardState);
      return next;
    });
  },

  resetEmergencyAlerts: (driverId) => {
    set((state) => {
      const next = {
        ...state,
        contacts: state.contacts.map((c) =>
          c.driverId === driverId ? { ...c, alertSent: false } : c,
        ),
      };
      persistState(next as DashboardState);
      return next;
    });
  },

  upvoteIncident: (incidentId) => {
    set((state) => {
      const next = {
        ...state,
        incidents: state.incidents.map((inc) => {
          if (inc.id !== incidentId) return inc;
          const newUpvotes = inc.upvotes + 1;
          return {
            ...inc,
            upvotes: newUpvotes,
            verified: newUpvotes >= 5,
          };
        }),
      };
      persistState(next as DashboardState);
      return next;
    });
  },

  downvoteIncident: (incidentId) => {
    set((state) => {
      const next = {
        ...state,
        incidents: state.incidents.map((inc) =>
          inc.id === incidentId
            ? { ...inc, downvotes: inc.downvotes + 1 }
            : inc,
        ),
      };
      persistState(next as DashboardState);
      return next;
    });
  },

  toggleSimulation: () => {
    set((state) => ({ simulationRunning: !state.simulationRunning }));
  },

  tickSimulation: () => {
    const state = get();
    if (!state.simulationRunning) return [];

    const driver = state.drivers.find((d) => d.id === state.activeDriverId);
    if (!driver) return [];

    const prevReading = state.sensorReadings[driver.id];
    const { reading, event, newScore } = generateTick(driver, prevReading);

    const newAlerts: Alert[] = [];

    // Update sensor reading and score
    const updatedDriver: Driver = {
      ...driver,
      safetyScore: Math.round(newScore * 10) / 10,
      totalIncidents: event ? driver.totalIncidents + 1 : driver.totalIncidents,
      consecutiveSafeDays: event ? 0 : driver.consecutiveSafeDays,
    };

    let newIncident: Incident | undefined;
    if (event && event !== "RoadBlockage") {
      newIncident = generateNewIncident(
        driver.id,
        event,
        reading.lat,
        reading.lng,
      );
      const severity = newIncident.severity;

      if (severity === "Critical" || severity === "High") {
        const alert: Alert = {
          id: `alert_${Date.now()}`,
          message: `[${severity}] ${event}: ${newIncident.description.slice(0, 60)}`,
          severity: severity === "Critical" ? "critical" : "warning",
          timestamp: Date.now(),
        };
        newAlerts.push(alert);
      }

      if (event === "Accident") {
        const contactCount = state.contacts.filter(
          (c) => c.driverId === driver.id,
        ).length;
        if (contactCount > 0) {
          newAlerts.push({
            id: `alert_emergency_${Date.now()}`,
            message: `🚨 ACCIDENT DETECTED — Emergency alert sent to ${contactCount} contact(s) for ${driver.name}`,
            severity: "critical",
            timestamp: Date.now(),
          });
        }
      }
    }

    // Check badges
    const updatedIncidents = newIncident
      ? [newIncident, ...state.incidents].slice(0, 200)
      : state.incidents;

    const earnedBadges = checkBadges(updatedDriver, updatedIncidents);
    const prevBadges = driver.badges;
    const newBadges = earnedBadges.filter((b) => !prevBadges.includes(b));
    if (newBadges.length > 0) {
      newAlerts.push({
        id: `alert_badge_${Date.now()}`,
        message: `🏆 ${driver.name} earned badge: ${newBadges.join(", ")}`,
        severity: "info",
        timestamp: Date.now(),
      });
    }

    const finalDriver: Driver = {
      ...updatedDriver,
      badges: earnedBadges as BadgeType[],
      weeklyScores: updatedDriver.weeklyScores.map((ws, idx) =>
        idx === updatedDriver.weeklyScores.length - 1
          ? { ...ws, score: Math.round(newScore) }
          : ws,
      ),
    };

    set((s) => {
      const prevHistory = s.speedHistory[driver.id] ?? [];
      const prevAccelHistory = s.accelZHistory[driver.id] ?? [];
      const next: Partial<DashboardState> = {
        drivers: s.drivers.map((d) => (d.id === driver.id ? finalDriver : d)),
        incidents: updatedIncidents,
        sensorReadings: { ...s.sensorReadings, [driver.id]: reading },
        speedHistory: {
          ...s.speedHistory,
          [driver.id]: [...prevHistory, reading.speed].slice(-30),
        },
        accelZHistory: {
          ...s.accelZHistory,
          [driver.id]: [...prevAccelHistory, reading.accelZ].slice(-30),
        },
        alertQueue: [...s.alertQueue, ...newAlerts].slice(-50),
      };

      if (event === "Accident") {
        next.contacts = s.contacts.map((c) =>
          c.driverId === driver.id ? { ...c, alertSent: true } : c,
        );
      }

      persistState({ ...s, ...next } as DashboardState);
      return next;
    });

    return newAlerts;
  },

  dismissAlert: (alertId) => {
    set((state) => ({
      alertQueue: state.alertQueue.filter((a) => a.id !== alertId),
    }));
  },
}));
