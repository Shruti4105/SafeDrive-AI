# SafeDrive AI – Road Safety Intelligence Dashboard

## Current State

New project. No existing code.

## Requested Changes (Diff)

### Add

**Backend (Motoko)**
- `Driver` data type: id, name, safetyScore, totalIncidents, badges, weeklyScores
- `Incident` data type: id, driverId, incidentType (Pothole/Accident/RecklessDriving/HarshBraking/Overspeeding/RoadBlockage), severity (Low/Medium/High/Critical), lat, lng, description, timestamp, upvotes, downvotes, verified, reportedBy
- `SensorLog` data type: id, driverId, accelX/Y/Z, gyroX/Y/Z, speed, lat, lng, drivingStatus, timestamp
- `EmergencyContact` data type: id, userId, name, phone, relation, alertSent
- `Badge` type: SevenDaysSafe / NoHarshBraking / CommunityHelper / TopFiveDriver
- `WeeklyScore` type: weekStart timestamp, score
- CRUD for drivers, incidents, sensor logs, emergency contacts
- Safety score engine: starts at 100; harsh brake -5, overspeeding -3, accident -20, safe 10min +2
- Badge auto-award logic based on score/behavior
- Community upvote/downvote: mark verified at 5+ upvotes, remove at 5+ downvotes
- Leaderboard query (top 10 drivers by safety score)
- Weekly safety report aggregate: total incidents, top danger zones, score trends
- Simulation tick: called from frontend interval, generates realistic sensor data + probabilistic incident events for active drivers

**Frontend (React + Tailwind)**
- Dark dashboard theme with sidebar navigation
- 10 modules:
  1. Real-Time Incident Feed (polling every 3s, color-coded by severity)
  2. IoT Sensor Simulation Panel (accelerometer X/Y/Z, gyroscope X/Y/Z, speed, GPS, status — updates every 2s)
  3. Incident Reporting Form (type, severity, lat/lng, comment — submits to backend)
  4. Road Safety Heatmap (Leaflet.js map with markers colored by severity, filter by date/type)
  5. Driver Safety Score panel (line chart via Recharts, progress bar, Safe/Moderate/Risky label)
  6. Leaderboard (top 10 ranked drivers)
  7. Community Reports (upvote/downvote, verified badge display)
  8. Emergency Contacts (add/remove contacts, simulated alert on accident detection)
  9. Weekly Safety Report (charts + stats, PDF download via browser print)
  10. Gamification Badges display
- Animated stat cards for key metrics
- Toast notifications for high-severity incidents and alerts
- Simulation engine runs client-side interval that calls backend simulation tick every 2s

### Modify
- None (new project)

### Remove
- None (new project)

## Implementation Plan

1. Write spec.md (this file)
2. Rename project to "SafeDrive AI"
3. Select no external Caffeine components (no auth/blob needed for MVP)
4. Generate Motoko backend with all data types, CRUD, score engine, badge logic, simulation tick, leaderboard, weekly report
5. Frontend subagent builds all 10 modules with dark theme, Recharts, Leaflet, simulation loop, toast alerts
6. Deploy
