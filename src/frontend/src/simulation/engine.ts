export type IncidentType =
  | "Pothole"
  | "Accident"
  | "RecklessDriving"
  | "HarshBraking"
  | "Overspeeding"
  | "RoadBlockage";

export type Severity = "Low" | "Medium" | "High" | "Critical";
export type DrivingStatus =
  | "Normal"
  | "HarshBraking"
  | "Overspeeding"
  | "Accident"
  | "RecklessDriving";
export type BadgeType =
  | "SevenDaysSafe"
  | "NoHarshBraking"
  | "CommunityHelper"
  | "TopFiveDriver";

export interface Driver {
  id: string;
  name: string;
  safetyScore: number;
  totalIncidents: number;
  badges: BadgeType[];
  weeklyScores: { week: string; score: number }[];
  avatar: string;
  consecutiveSafeDays: number;
}

export interface Incident {
  id: string;
  driverId: string;
  type: IncidentType;
  severity: Severity;
  lat: number;
  lng: number;
  description: string;
  timestamp: number;
  upvotes: number;
  downvotes: number;
  verified: boolean;
  reportedBy: string;
}

export interface SensorReading {
  driverId: string;
  accelX: number;
  accelY: number;
  accelZ: number;
  gyroX: number;
  gyroY: number;
  gyroZ: number;
  speed: number;
  lat: number;
  lng: number;
  status: DrivingStatus;
  timestamp: number;
}

export interface EmergencyContact {
  id: string;
  driverId: string;
  name: string;
  phone: string;
  relation: string;
  alertSent: boolean;
}

// Mumbai GPS bounds
const MUMBAI_LAT_MIN = 18.89;
const MUMBAI_LAT_MAX = 19.27;
const MUMBAI_LNG_MIN = 72.77;
const MUMBAI_LNG_MAX = 73.08;

function randFloat(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function randGaussian(mean: number, std: number): number {
  const u1 = Math.random();
  const u2 = Math.random();
  const z = Math.sqrt(-2 * Math.log(u1 + 0.0001)) * Math.cos(2 * Math.PI * u2);
  return mean + z * std;
}

function randMumbaiCoord(): { lat: number; lng: number } {
  return {
    lat: randFloat(MUMBAI_LAT_MIN, MUMBAI_LAT_MAX),
    lng: randFloat(MUMBAI_LNG_MIN, MUMBAI_LNG_MAX),
  };
}

const MUMBAI_LOCATIONS = [
  { name: "Andheri East", lat: 19.1136, lng: 72.8697 },
  { name: "Bandra West", lat: 19.0596, lng: 72.8295 },
  { name: "Kurla", lat: 19.0728, lng: 72.8826 },
  { name: "Dadar", lat: 19.0186, lng: 72.8427 },
  { name: "Worli", lat: 19.0177, lng: 72.8162 },
  { name: "Thane", lat: 19.2183, lng: 72.9781 },
  { name: "Borivali", lat: 19.2307, lng: 72.8567 },
  { name: "Goregaon", lat: 19.1663, lng: 72.8526 },
  { name: "Malad", lat: 19.1874, lng: 72.8482 },
  { name: "Kandivali", lat: 19.2094, lng: 72.8516 },
  { name: "Versova", lat: 19.1318, lng: 72.8178 },
  { name: "Powai", lat: 19.1197, lng: 72.9051 },
  { name: "Vikhroli", lat: 19.1062, lng: 72.9257 },
  { name: "Ghatkopar", lat: 19.0863, lng: 72.9076 },
  { name: "Mulund", lat: 19.1726, lng: 72.9509 },
  { name: "Vashi", lat: 19.0771, lng: 73.0104 },
  { name: "Belapur", lat: 19.0217, lng: 73.0379 },
  { name: "Churchgate", lat: 18.9322, lng: 72.8264 },
  { name: "CST", lat: 18.9398, lng: 72.8354 },
  { name: "Colaba", lat: 18.9068, lng: 72.8147 },
];

function randomLocation() {
  return MUMBAI_LOCATIONS[Math.floor(Math.random() * MUMBAI_LOCATIONS.length)];
}

const INCIDENT_DESCRIPTIONS: Record<IncidentType, string[]> = {
  Accident: [
    "Multi-vehicle collision reported, traffic backed up 2km",
    "Minor fender-bender at signal, lane blocked",
    "Two-wheeler collision with auto-rickshaw",
    "Vehicle overturned on expressway flyover",
  ],
  HarshBraking: [
    "Sudden brake detected — vehicle ahead cut lane",
    "Emergency brake event near school zone",
    "Harsh deceleration recorded at signal",
    "Abrupt stop due to pedestrian jaywalking",
  ],
  Overspeeding: [
    "Speed exceeded 80 km/h in 40 zone",
    "Highway speeding detected: 110 km/h",
    "Speed alert: 65 km/h in residential zone",
    "Recurring speeding on Western Express Highway",
  ],
  Pothole: [
    "Deep pothole reported — vehicle suspension damage risk",
    "Cluster of potholes post-monsoon flooding",
    "Large pothole at arterial junction",
    "Pothole causing slow traffic, risky for two-wheelers",
  ],
  RecklessDriving: [
    "Aggressive lane changes detected",
    "Driver weaving between vehicles at high speed",
    "Wrong-side driving near flyover",
    "Rapid acceleration and deceleration pattern",
  ],
  RoadBlockage: [
    "Road blocked due to utility work",
    "Tree fallen across carriageway — one lane closed",
    "Flooding blocks underpass — divert via SV Road",
    "Protest march — road closed until 6 PM",
  ],
};

function randomDescription(type: IncidentType): string {
  const arr = INCIDENT_DESCRIPTIONS[type];
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomSeverity(type: IncidentType): Severity {
  const weights: Record<IncidentType, Severity[]> = {
    Accident: ["High", "High", "Critical", "Critical", "Medium"],
    HarshBraking: ["Low", "Low", "Medium", "Medium", "High"],
    Overspeeding: ["Low", "Medium", "Medium", "High"],
    Pothole: ["Low", "Low", "Medium", "Medium"],
    RecklessDriving: ["Medium", "Medium", "High", "Critical"],
    RoadBlockage: ["Low", "Low", "Medium"],
  };
  const arr = weights[type];
  return arr[Math.floor(Math.random() * arr.length)];
}

export const SEED_DRIVERS: Driver[] = [
  {
    id: "d1",
    name: "Rajesh Sharma",
    safetyScore: 92,
    totalIncidents: 3,
    badges: ["SevenDaysSafe", "NoHarshBraking"],
    weeklyScores: [
      { week: "W1", score: 88 },
      { week: "W2", score: 90 },
      { week: "W3", score: 91 },
      { week: "W4", score: 92 },
    ],
    avatar: "RS",
    consecutiveSafeDays: 12,
  },
  {
    id: "d2",
    name: "Priya Nair",
    safetyScore: 87,
    totalIncidents: 5,
    badges: ["CommunityHelper"],
    weeklyScores: [
      { week: "W1", score: 80 },
      { week: "W2", score: 83 },
      { week: "W3", score: 85 },
      { week: "W4", score: 87 },
    ],
    avatar: "PN",
    consecutiveSafeDays: 8,
  },
  {
    id: "d3",
    name: "Arjun Mehta",
    safetyScore: 74,
    totalIncidents: 12,
    badges: [],
    weeklyScores: [
      { week: "W1", score: 82 },
      { week: "W2", score: 78 },
      { week: "W3", score: 75 },
      { week: "W4", score: 74 },
    ],
    avatar: "AM",
    consecutiveSafeDays: 2,
  },
  {
    id: "d4",
    name: "Sunita Rao",
    safetyScore: 95,
    totalIncidents: 1,
    badges: ["SevenDaysSafe", "NoHarshBraking", "TopFiveDriver"],
    weeklyScores: [
      { week: "W1", score: 92 },
      { week: "W2", score: 93 },
      { week: "W3", score: 94 },
      { week: "W4", score: 95 },
    ],
    avatar: "SR",
    consecutiveSafeDays: 18,
  },
  {
    id: "d5",
    name: "Vikram Patel",
    safetyScore: 62,
    totalIncidents: 22,
    badges: [],
    weeklyScores: [
      { week: "W1", score: 75 },
      { week: "W2", score: 70 },
      { week: "W3", score: 66 },
      { week: "W4", score: 62 },
    ],
    avatar: "VP",
    consecutiveSafeDays: 1,
  },
  {
    id: "d6",
    name: "Kavya Krishnan",
    safetyScore: 88,
    totalIncidents: 4,
    badges: ["SevenDaysSafe"],
    weeklyScores: [
      { week: "W1", score: 84 },
      { week: "W2", score: 85 },
      { week: "W3", score: 87 },
      { week: "W4", score: 88 },
    ],
    avatar: "KK",
    consecutiveSafeDays: 9,
  },
  {
    id: "d7",
    name: "Rahul Gupta",
    safetyScore: 56,
    totalIncidents: 31,
    badges: [],
    weeklyScores: [
      { week: "W1", score: 68 },
      { week: "W2", score: 63 },
      { week: "W3", score: 59 },
      { week: "W4", score: 56 },
    ],
    avatar: "RG",
    consecutiveSafeDays: 0,
  },
  {
    id: "d8",
    name: "Meera Joshi",
    safetyScore: 91,
    totalIncidents: 2,
    badges: ["SevenDaysSafe", "NoHarshBraking", "TopFiveDriver"],
    weeklyScores: [
      { week: "W1", score: 87 },
      { week: "W2", score: 89 },
      { week: "W3", score: 90 },
      { week: "W4", score: 91 },
    ],
    avatar: "MJ",
    consecutiveSafeDays: 14,
  },
  {
    id: "d9",
    name: "Deepak Verma",
    safetyScore: 79,
    totalIncidents: 9,
    badges: ["CommunityHelper"],
    weeklyScores: [
      { week: "W1", score: 76 },
      { week: "W2", score: 77 },
      { week: "W3", score: 78 },
      { week: "W4", score: 79 },
    ],
    avatar: "DV",
    consecutiveSafeDays: 5,
  },
  {
    id: "d10",
    name: "Ananya Singh",
    safetyScore: 83,
    totalIncidents: 7,
    badges: ["CommunityHelper"],
    weeklyScores: [
      { week: "W1", score: 79 },
      { week: "W2", score: 80 },
      { week: "W3", score: 82 },
      { week: "W4", score: 83 },
    ],
    avatar: "AS",
    consecutiveSafeDays: 6,
  },
];

const DRIVER_IDS = SEED_DRIVERS.map((d) => d.id);

export const SEED_INCIDENTS: Incident[] = Array.from({ length: 20 }, (_, i) => {
  const types: IncidentType[] = [
    "Accident",
    "HarshBraking",
    "Overspeeding",
    "Pothole",
    "RecklessDriving",
    "RoadBlockage",
  ];
  const type = types[i % types.length];
  const loc = MUMBAI_LOCATIONS[i % MUMBAI_LOCATIONS.length];
  const driverId = DRIVER_IDS[i % DRIVER_IDS.length];
  return {
    id: `inc_seed_${i}`,
    driverId,
    type,
    severity: randomSeverity(type),
    lat: loc.lat + randFloat(-0.002, 0.002),
    lng: loc.lng + randFloat(-0.002, 0.002),
    description: randomDescription(type),
    timestamp: Date.now() - (20 - i) * 60 * 1000 * (i + 1),
    upvotes: Math.floor(Math.random() * 8),
    downvotes: Math.floor(Math.random() * 3),
    verified: Math.random() > 0.6,
    reportedBy: SEED_DRIVERS[i % SEED_DRIVERS.length].name,
  };
});

export function generateTick(
  driver: Driver,
  prevReading?: SensorReading,
): { reading: SensorReading; event?: IncidentType; newScore: number } {
  const rand = Math.random();

  let event: IncidentType | undefined;
  let status: DrivingStatus = "Normal";

  // Event probabilities
  if (rand < 0.02) {
    event = "Accident";
    status = "Accident";
  } else if (rand < 0.07) {
    event = "HarshBraking";
    status = "HarshBraking";
  } else if (rand < 0.12) {
    event = "Overspeeding";
    status = "Overspeeding";
  } else if (rand < 0.15) {
    event = "RecklessDriving";
    status = "RecklessDriving";
  }

  // Speed generation
  const baseSpeed = prevReading?.speed ?? 30;
  let speed: number;
  if (status === "Accident") {
    speed = 0;
  } else if (status === "Overspeeding") {
    speed = randFloat(75, 120);
  } else if (status === "HarshBraking") {
    speed = Math.max(0, baseSpeed - randFloat(15, 30));
  } else {
    speed = Math.max(0, Math.min(80, randGaussian(baseSpeed, 5)));
  }

  // Accelerometer
  let accelX: number;
  let accelY: number;
  let accelZ: number;
  if (status === "Accident") {
    accelX = randFloat(-5, 5);
    accelY = randFloat(-5, 5);
    accelZ = randFloat(-4, 4);
  } else if (status === "HarshBraking") {
    accelX = randFloat(-4, -2);
    accelY = randFloat(-0.5, 0.5);
    accelZ = randFloat(-1, 1);
  } else if (status === "Overspeeding") {
    accelX = randFloat(0.5, 2);
    accelY = randFloat(-0.5, 0.5);
    accelZ = randFloat(0.8, 1.2);
  } else {
    accelX = randGaussian(0, 0.3);
    accelY = randGaussian(0, 0.2);
    accelZ = randGaussian(1, 0.15);
  }

  // Gyroscope
  const gyroScale = status === "RecklessDriving" ? 5 : 1;
  const gyroX = randGaussian(0, 5 * gyroScale);
  const gyroY = randGaussian(0, 5 * gyroScale);
  const gyroZ = randGaussian(0, 8 * gyroScale);

  // GPS - slight drift from previous
  const prevLat = prevReading?.lat ?? randMumbaiCoord().lat;
  const prevLng = prevReading?.lng ?? randMumbaiCoord().lng;
  const lat = Math.max(
    MUMBAI_LAT_MIN,
    Math.min(MUMBAI_LAT_MAX, prevLat + randFloat(-0.0005, 0.0005)),
  );
  const lng = Math.max(
    MUMBAI_LNG_MIN,
    Math.min(MUMBAI_LNG_MAX, prevLng + randFloat(-0.0005, 0.0005)),
  );

  const reading: SensorReading = {
    driverId: driver.id,
    accelX: Math.round(accelX * 1000) / 1000,
    accelY: Math.round(accelY * 1000) / 1000,
    accelZ: Math.round(accelZ * 1000) / 1000,
    gyroX: Math.round(gyroX * 100) / 100,
    gyroY: Math.round(gyroY * 100) / 100,
    gyroZ: Math.round(gyroZ * 100) / 100,
    speed: Math.round(speed * 10) / 10,
    lat: Math.round(lat * 100000) / 100000,
    lng: Math.round(lng * 100000) / 100000,
    status,
    timestamp: Date.now(),
  };

  const newScore = applyScoringDelta(driver.safetyScore, event ?? "Normal");

  return { reading, event, newScore };
}

export function applyScoringDelta(
  score: number,
  type: IncidentType | "Normal",
): number {
  let delta = 0;
  switch (type) {
    case "HarshBraking":
      delta = -5;
      break;
    case "Overspeeding":
      delta = -3;
      break;
    case "Accident":
      delta = -20;
      break;
    case "RecklessDriving":
      delta = -4;
      break;
    case "Pothole":
      delta = 0;
      break;
    case "RoadBlockage":
      delta = 0;
      break;
    case "Normal":
      delta = 0.5;
      break;
    default:
      delta = 0;
  }
  return Math.max(0, Math.min(100, score + delta));
}

export function getSafetyRating(score: number): "Safe" | "Moderate" | "Risky" {
  if (score >= 80) return "Safe";
  if (score >= 60) return "Moderate";
  return "Risky";
}

export function checkBadges(
  driver: Driver,
  allIncidents: Incident[],
): BadgeType[] {
  const earned: BadgeType[] = [];

  // SevenDaysSafe: 7+ consecutive safe days
  if (driver.consecutiveSafeDays >= 7) {
    earned.push("SevenDaysSafe");
  }

  // NoHarshBraking: no harsh braking incidents
  const driverIncidents = allIncidents.filter((i) => i.driverId === driver.id);
  const hasHarshBraking = driverIncidents.some(
    (i) => i.type === "HarshBraking",
  );
  if (!hasHarshBraking) {
    earned.push("NoHarshBraking");
  }

  // CommunityHelper: reported 3+ incidents
  const reportedByDriver = allIncidents.filter(
    (i) => i.reportedBy === driver.name && i.driverId !== driver.id,
  );
  if (reportedByDriver.length >= 3) {
    earned.push("CommunityHelper");
  }

  // TopFiveDriver: safety score >= 88
  if (driver.safetyScore >= 88) {
    earned.push("TopFiveDriver");
  }

  return [...new Set(earned)];
}

export function generateNewIncident(
  driverId: string,
  type: IncidentType,
  lat: number,
  lng: number,
): Incident {
  const driver = SEED_DRIVERS.find((d) => d.id === driverId);
  return {
    id: `inc_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    driverId,
    type,
    severity: randomSeverity(type),
    lat,
    lng,
    description: randomDescription(type),
    timestamp: Date.now(),
    upvotes: 0,
    downvotes: 0,
    verified: false,
    reportedBy: driver?.name ?? "Unknown",
  };
}

export { randomLocation, randFloat };
