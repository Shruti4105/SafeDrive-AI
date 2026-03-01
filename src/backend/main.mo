import Array "mo:core/Array";
import Float "mo:core/Float";
import Int64 "mo:core/Int64";
import Nat "mo:core/Nat";
import Time "mo:core/Time";

actor SafeDriveAI {

  // ─────────────────────────────────────────────
  // TYPES
  // ─────────────────────────────────────────────

  public type IncidentType = {
    #Pothole;
    #Accident;
    #RecklessDriving;
    #HarshBraking;
    #Overspeeding;
    #RoadBlockage;
  };

  public type Severity = {
    #Low;
    #Medium;
    #High;
    #Critical;
  };

  public type DrivingStatus = {
    #Normal;
    #HarshBraking;
    #Overspeeding;
    #Accident;
    #RecklessDriving;
  };

  public type BadgeType = {
    #SevenDaysSafe;
    #NoHarshBraking;
    #CommunityHelper;
    #TopFiveDriver;
  };

  public type WeeklyScore = {
    weekStart : Int;
    score : Float;
  };

  public type Driver = {
    id : Text;
    name : Text;
    safetyScore : Float;
    totalIncidents : Nat;
    badges : [BadgeType];
    weeklyScores : [WeeklyScore];
    createdAt : Int;
  };

  public type Incident = {
    id : Text;
    driverId : Text;
    incidentType : IncidentType;
    severity : Severity;
    lat : Float;
    lng : Float;
    description : Text;
    timestamp : Int;
    upvotes : Nat;
    downvotes : Nat;
    verified : Bool;
    reportedBy : Text;
  };

  public type SensorLog = {
    id : Text;
    driverId : Text;
    accelX : Float;
    accelY : Float;
    accelZ : Float;
    gyroX : Float;
    gyroY : Float;
    gyroZ : Float;
    speed : Float;
    lat : Float;
    lng : Float;
    drivingStatus : DrivingStatus;
    timestamp : Int;
  };

  public type EmergencyContact = {
    id : Text;
    driverId : Text;
    name : Text;
    phone : Text;
    relation : Text;
    alertSent : Bool;
  };

  public type WeeklyReport = {
    totalIncidents : Nat;
    avgSafetyScore : Float;
    topIncidentType : Text;
    potholeCount : Nat;
    accidentCount : Nat;
    recklessCount : Nat;
    harshBrakeCount : Nat;
    overspeedCount : Nat;
    blockageCount : Nat;
  };

  // ─────────────────────────────────────────────
  // STORAGE
  // ─────────────────────────────────────────────

  var driversArr : [Driver] = [];
  var incidentsArr : [Incident] = [];
  var sensorLogsArr : [SensorLog] = [];
  var contactsArr : [EmergencyContact] = [];
  var seedDone : Bool = false;
  var tickCounter : Nat = 0;

  // ─────────────────────────────────────────────
  // HELPERS
  // ─────────────────────────────────────────────

  func appendArr<T>(a : [T], b : [T]) : [T] {
    let aSize = a.size();
    let bSize = b.size();
    Array.tabulate<T>(aSize + bSize, func(i : Nat) : T {
      if (i < aSize) a[i] else b[i - aSize]
    })
  };

  func filterArr<T>(a : [T], f : T -> Bool) : [T] {
    var result : [T] = [];
    for (item in a.vals()) {
      if (f(item)) { result := appendArr(result, [item]) };
    };
    result
  };

  func takeFirst<T>(a : [T], n : Nat) : [T] {
    let sz = a.size();
    let take = if (sz <= n) sz else n;
    Array.tabulate<T>(take, func(i : Nat) : T { a[i] })
  };

  func intToFloat(x : Int) : Float {
    Float.fromInt64(Int64.fromInt(x))
  };

  func clampScore(s : Float) : Float {
    if (s < 0.0) 0.0 else if (s > 100.0) 100.0 else s
  };

  func pseudoRand(seed : Int) : Float {
    let x : Int = (seed * 1664525 + 1013904223) % 2147483648;
    let pos : Int = if (x < 0) -x else x;
    intToFloat(pos % 1000000) / 1000000.0
  };

  func makeId(prefix : Text) : Text {
    tickCounter += 1;
    prefix # "-" # tickCounter.toText() # "-" # Time.now().toText()
  };

  // ─────────────────────────────────────────────
  // INTERNAL SCORE UPDATE
  // ─────────────────────────────────────────────

  func updateScoreInternal(driverId : Text, delta : Float) {
    driversArr := driversArr.map(func(d : Driver) : Driver {
      if (d.id == driverId) {
        let newScore = clampScore(d.safetyScore + delta);
        let newInc = if (delta < 0.0) d.totalIncidents + 1 else d.totalIncidents;
        ({ d with safetyScore = newScore; totalIncidents = newInc } : Driver)
      } else d
    });
  };

  func scoreDeltaForType(t : IncidentType) : Float {
    switch (t) {
      case (#Accident) -20.0;
      case (#HarshBraking) -5.0;
      case (#Overspeeding) -3.0;
      case _ -2.0;
    }
  };

  // ─────────────────────────────────────────────
  // BADGE HELPERS
  // ─────────────────────────────────────────────

  func hasBadge(badges : [BadgeType], b : BadgeType) : Bool {
    var found = false;
    for (badge in badges.vals()) {
      switch (badge, b) {
        case (#SevenDaysSafe, #SevenDaysSafe) { found := true };
        case (#NoHarshBraking, #NoHarshBraking) { found := true };
        case (#CommunityHelper, #CommunityHelper) { found := true };
        case (#TopFiveDriver, #TopFiveDriver) { found := true };
        case _ {};
      };
    };
    found
  };

  // ─────────────────────────────────────────────
  // DRIVER MANAGEMENT
  // ─────────────────────────────────────────────

  public func createDriver(name : Text) : async Driver {
    let d : Driver = {
      id = makeId("drv");
      name = name;
      safetyScore = 100.0;
      totalIncidents = 0;
      badges = [];
      weeklyScores = [];
      createdAt = Time.now();
    };
    driversArr := appendArr(driversArr, [d]);
    d
  };

  public query func getDriver(id : Text) : async ?Driver {
    var result : ?Driver = null;
    for (d in driversArr.vals()) {
      if (d.id == id) { result := ?d };
    };
    result
  };

  public query func getAllDrivers() : async [Driver] {
    driversArr
  };

  public query func getLeaderboard() : async [Driver] {
    let sorted = driversArr.sort(func(a : Driver, b : Driver) : { #less; #equal; #greater } {
      if (a.safetyScore > b.safetyScore) #less
      else if (a.safetyScore < b.safetyScore) #greater
      else #equal
    });
    takeFirst(sorted, 10)
  };

  public func updateDriverScore(driverId : Text, delta : Float) : async Bool {
    updateScoreInternal(driverId, delta);
    true
  };

  // ─────────────────────────────────────────────
  // INCIDENT MANAGEMENT
  // ─────────────────────────────────────────────

  func addIncidentInternal(
    driverId : Text,
    incidentType : IncidentType,
    severity : Severity,
    lat : Float,
    lng : Float,
    description : Text,
    reportedBy : Text,
  ) : Incident {
    let inc : Incident = {
      id = makeId("inc");
      driverId = driverId;
      incidentType = incidentType;
      severity = severity;
      lat = lat;
      lng = lng;
      description = description;
      timestamp = Time.now();
      upvotes = 0;
      downvotes = 0;
      verified = false;
      reportedBy = reportedBy;
    };
    incidentsArr := appendArr(incidentsArr, [inc]);
    updateScoreInternal(driverId, scoreDeltaForType(incidentType));
    inc
  };

  public func reportIncident(
    driverId : Text,
    incidentType : IncidentType,
    severity : Severity,
    lat : Float,
    lng : Float,
    description : Text,
    reportedBy : Text,
  ) : async Incident {
    addIncidentInternal(driverId, incidentType, severity, lat, lng, description, reportedBy)
  };

  public query func getAllIncidents() : async [Incident] {
    incidentsArr
  };

  public query func getRecentIncidents(limit : Nat) : async [Incident] {
    let sorted = incidentsArr.sort(func(a : Incident, b : Incident) : { #less; #equal; #greater } {
      if (a.timestamp > b.timestamp) #less
      else if (a.timestamp < b.timestamp) #greater
      else #equal
    });
    takeFirst(sorted, limit)
  };

  public query func getIncidentsByType(t : IncidentType) : async [Incident] {
    filterArr(incidentsArr, func(i : Incident) : Bool {
      switch (i.incidentType, t) {
        case (#Pothole, #Pothole) true;
        case (#Accident, #Accident) true;
        case (#RecklessDriving, #RecklessDriving) true;
        case (#HarshBraking, #HarshBraking) true;
        case (#Overspeeding, #Overspeeding) true;
        case (#RoadBlockage, #RoadBlockage) true;
        case _ false;
      }
    })
  };

  public query func getIncidentsByDateRange(startTime : Int, endTime : Int) : async [Incident] {
    filterArr(incidentsArr, func(i : Incident) : Bool {
      i.timestamp >= startTime and i.timestamp <= endTime
    })
  };

  public func upvoteIncident(incidentId : Text) : async Bool {
    var found = false;
    incidentsArr := incidentsArr.map(func(i : Incident) : Incident {
      if (i.id == incidentId) {
        found := true;
        let newUp = i.upvotes + 1;
        ({ i with upvotes = newUp; verified = newUp >= 5 } : Incident)
      } else i
    });
    found
  };

  public func downvoteIncident(incidentId : Text) : async Bool {
    var found = false;
    let updated = filterArr(incidentsArr, func(i : Incident) : Bool {
      if (i.id == incidentId) {
        found := true;
        let newDown = i.downvotes + 1;
        newDown < 5
      } else true
    });
    incidentsArr := updated;
    found
  };

  // ─────────────────────────────────────────────
  // SENSOR LOGGING
  // ─────────────────────────────────────────────

  public func logSensorData(
    driverId : Text,
    accelX : Float,
    accelY : Float,
    accelZ : Float,
    gyroX : Float,
    gyroY : Float,
    gyroZ : Float,
    speed : Float,
    lat : Float,
    lng : Float,
    status : DrivingStatus,
  ) : async SensorLog {
    let log : SensorLog = {
      id = makeId("sns");
      driverId = driverId;
      accelX = accelX;
      accelY = accelY;
      accelZ = accelZ;
      gyroX = gyroX;
      gyroY = gyroY;
      gyroZ = gyroZ;
      speed = speed;
      lat = lat;
      lng = lng;
      drivingStatus = status;
      timestamp = Time.now();
    };
    sensorLogsArr := appendArr(sensorLogsArr, [log]);
    if (sensorLogsArr.size() > 500) {
      let sz = sensorLogsArr.size();
      sensorLogsArr := Array.tabulate<SensorLog>(500, func(i : Nat) : SensorLog { sensorLogsArr[sz - 500 + i] });
    };
    log
  };

  public query func getLatestSensorLog(driverId : Text) : async ?SensorLog {
    let filtered = filterArr(sensorLogsArr, func(l : SensorLog) : Bool { l.driverId == driverId });
    if (filtered.size() == 0) return null;
    let sorted = filtered.sort(func(a : SensorLog, b : SensorLog) : { #less; #equal; #greater } {
      if (a.timestamp > b.timestamp) #less
      else if (a.timestamp < b.timestamp) #greater
      else #equal
    });
    ?sorted[0]
  };

  public query func getRecentSensorLogs(driverId : Text, limit : Nat) : async [SensorLog] {
    let filtered = filterArr(sensorLogsArr, func(l : SensorLog) : Bool { l.driverId == driverId });
    let sorted = filtered.sort(func(a : SensorLog, b : SensorLog) : { #less; #equal; #greater } {
      if (a.timestamp > b.timestamp) #less
      else if (a.timestamp < b.timestamp) #greater
      else #equal
    });
    takeFirst(sorted, limit)
  };

  // ─────────────────────────────────────────────
  // EMERGENCY CONTACTS
  // ─────────────────────────────────────────────

  public func addEmergencyContact(driverId : Text, name : Text, phone : Text, relation : Text) : async EmergencyContact {
    let c : EmergencyContact = {
      id = makeId("ec");
      driverId = driverId;
      name = name;
      phone = phone;
      relation = relation;
      alertSent = false;
    };
    contactsArr := appendArr(contactsArr, [c]);
    c
  };

  public query func getEmergencyContacts(driverId : Text) : async [EmergencyContact] {
    filterArr(contactsArr, func(c : EmergencyContact) : Bool { c.driverId == driverId })
  };

  public func removeEmergencyContact(contactId : Text) : async Bool {
    let before = contactsArr.size();
    contactsArr := filterArr(contactsArr, func(c : EmergencyContact) : Bool { c.id != contactId });
    contactsArr.size() < before
  };

  public func triggerEmergencyAlert(driverId : Text) : async Nat {
    var count : Nat = 0;
    contactsArr := contactsArr.map(func(c : EmergencyContact) : EmergencyContact {
      if (c.driverId == driverId) {
        count += 1;
        ({ c with alertSent = true } : EmergencyContact)
      } else c
    });
    count
  };

  public func resetEmergencyAlerts(driverId : Text) : async Bool {
    contactsArr := contactsArr.map(func(c : EmergencyContact) : EmergencyContact {
      if (c.driverId == driverId) ({ c with alertSent = false } : EmergencyContact) else c
    });
    true
  };

  // ─────────────────────────────────────────────
  // SIMULATION ENGINE
  // ─────────────────────────────────────────────

  public func runSimulationTick(driverId : Text) : async SensorLog {
    tickCounter += 1;
    let now = Time.now();
    let seed = now + tickCounter * 997;

    let lat = 18.9 + pseudoRand(seed) * 0.3;
    let lng = 72.8 + pseudoRand(seed + 1) * 0.2;
    let speed = pseudoRand(seed + 2) * 80.0;
    let accelX = pseudoRand(seed + 3) * 3.0 - 1.5;
    let accelY = pseudoRand(seed + 4) * 3.0 - 1.5;
    let accelZ = 8.5 + pseudoRand(seed + 5) * 2.0;
    let gyroX = pseudoRand(seed + 6) * 60.0 - 30.0;
    let gyroY = pseudoRand(seed + 7) * 60.0 - 30.0;
    let gyroZ = pseudoRand(seed + 8) * 60.0 - 30.0;

    let roll = pseudoRand(seed + 9);
    let status : DrivingStatus = if (roll < 0.02) #Accident
      else if (roll < 0.07) #HarshBraking
      else if (roll < 0.12) #Overspeeding
      else if (roll < 0.15) #RecklessDriving
      else #Normal;

    switch (status) {
      case (#Normal) { updateScoreInternal(driverId, 0.5) };
      case (#HarshBraking) {
        let _ = addIncidentInternal(driverId, #HarshBraking, #Medium, lat, lng, "Auto-detected harsh braking", driverId);
      };
      case (#Overspeeding) {
        let _ = addIncidentInternal(driverId, #Overspeeding, #High, lat, lng, "Auto-detected overspeeding", driverId);
      };
      case (#Accident) {
        let _ = addIncidentInternal(driverId, #Accident, #Critical, lat, lng, "Auto-detected accident", driverId);
        var alertCount : Nat = 0;
        contactsArr := contactsArr.map(func(c : EmergencyContact) : EmergencyContact {
          if (c.driverId == driverId) {
            alertCount += 1;
            ({ c with alertSent = true } : EmergencyContact)
          } else c
        });
        ignore alertCount;
      };
      case (#RecklessDriving) {
        let _ = addIncidentInternal(driverId, #RecklessDriving, #High, lat, lng, "Auto-detected reckless driving", driverId);
      };
    };

    let log : SensorLog = {
      id = makeId("sns");
      driverId = driverId;
      accelX = accelX;
      accelY = accelY;
      accelZ = accelZ;
      gyroX = gyroX;
      gyroY = gyroY;
      gyroZ = gyroZ;
      speed = speed;
      lat = lat;
      lng = lng;
      drivingStatus = status;
      timestamp = now;
    };
    sensorLogsArr := appendArr(sensorLogsArr, [log]);
    if (sensorLogsArr.size() > 500) {
      let sz = sensorLogsArr.size();
      sensorLogsArr := Array.tabulate<SensorLog>(500, func(i : Nat) : SensorLog { sensorLogsArr[sz - 500 + i] });
    };
    log
  };

  // ─────────────────────────────────────────────
  // WEEKLY REPORT
  // ─────────────────────────────────────────────

  public query func generateWeeklyReport() : async WeeklyReport {
    let total = incidentsArr.size();
    var scoreSum : Float = 0.0;
    for (d in driversArr.vals()) { scoreSum := scoreSum + d.safetyScore };
    let avg = if (driversArr.size() == 0) 0.0 else scoreSum / intToFloat(driversArr.size());

    var potholes : Nat = 0;
    var accidents : Nat = 0;
    var reckless : Nat = 0;
    var harsh : Nat = 0;
    var overspeed : Nat = 0;
    var blockage : Nat = 0;

    for (i in incidentsArr.vals()) {
      switch (i.incidentType) {
        case (#Pothole) { potholes += 1 };
        case (#Accident) { accidents += 1 };
        case (#RecklessDriving) { reckless += 1 };
        case (#HarshBraking) { harsh += 1 };
        case (#Overspeeding) { overspeed += 1 };
        case (#RoadBlockage) { blockage += 1 };
      };
    };

    let topType = if (harsh >= accidents and harsh >= reckless and harsh >= overspeed and harsh >= potholes and harsh >= blockage) "HarshBraking"
      else if (overspeed >= accidents and overspeed >= reckless and overspeed >= potholes and overspeed >= blockage) "Overspeeding"
      else if (accidents >= reckless and accidents >= potholes and accidents >= blockage) "Accident"
      else if (reckless >= potholes and reckless >= blockage) "RecklessDriving"
      else if (potholes >= blockage) "Pothole"
      else "RoadBlockage";

    {
      totalIncidents = total;
      avgSafetyScore = avg;
      topIncidentType = topType;
      potholeCount = potholes;
      accidentCount = accidents;
      recklessCount = reckless;
      harshBrakeCount = harsh;
      overspeedCount = overspeed;
      blockageCount = blockage;
    }
  };

  public func recordWeeklyScore(driverId : Text) : async Bool {
    let now = Time.now();
    driversArr := driversArr.map(func(d : Driver) : Driver {
      if (d.id == driverId) {
        let ws : WeeklyScore = { weekStart = now; score = d.safetyScore };
        ({ d with weeklyScores = appendArr(d.weeklyScores, [ws]) } : Driver)
      } else d
    });
    true
  };

  // ─────────────────────────────────────────────
  // BADGES
  // ─────────────────────────────────────────────

  public func checkAndAwardBadges(driverId : Text) : async [BadgeType] {
    var newBadges : [BadgeType] = [];
    var driverOpt : ?Driver = null;
    for (d in driversArr.vals()) {
      if (d.id == driverId) { driverOpt := ?d };
    };

    switch (driverOpt) {
      case null {};
      case (?driver) {
        if (driver.safetyScore >= 90.0 and not hasBadge(driver.badges, #SevenDaysSafe)) {
          newBadges := appendArr(newBadges, [#SevenDaysSafe]);
        };

        var harshCount : Nat = 0;
        for (i in incidentsArr.vals()) {
          switch (i.incidentType) {
            case (#HarshBraking) { if (i.driverId == driverId) harshCount += 1 };
            case _ {};
          };
        };
        if (harshCount == 0 and not hasBadge(driver.badges, #NoHarshBraking)) {
          newBadges := appendArr(newBadges, [#NoHarshBraking]);
        };

        var reportedCount : Nat = 0;
        for (i in incidentsArr.vals()) {
          if (i.reportedBy == driverId) { reportedCount += 1 };
        };
        if (reportedCount >= 3 and not hasBadge(driver.badges, #CommunityHelper)) {
          newBadges := appendArr(newBadges, [#CommunityHelper]);
        };

        let sorted = driversArr.sort(func(a : Driver, b : Driver) : { #less; #equal; #greater } {
          if (a.safetyScore > b.safetyScore) #less
          else if (a.safetyScore < b.safetyScore) #greater
          else #equal
        });
        let top5 = takeFirst(sorted, 5);
        var inTop5 = false;
        for (d in top5.vals()) {
          if (d.id == driverId) { inTop5 := true };
        };
        if (inTop5 and not hasBadge(driver.badges, #TopFiveDriver)) {
          newBadges := appendArr(newBadges, [#TopFiveDriver]);
        };

        if (newBadges.size() > 0) {
          driversArr := driversArr.map(func(d : Driver) : Driver {
            if (d.id == driverId) {
              ({ d with badges = appendArr(d.badges, newBadges) } : Driver)
            } else d
          });
        };
      };
    };
    newBadges
  };

  // ─────────────────────────────────────────────
  // SEED DATA
  // ─────────────────────────────────────────────

  public query func getSeedStatus() : async Bool { seedDone };

  public func initializeSeedData() : async Text {
    if (seedDone) return "Already seeded";

    let now = Time.now();

    let d0 : Driver = { id = "drv-seed-0"; name = "Arjun Sharma"; safetyScore = 95.0; totalIncidents = 0; badges = [#SevenDaysSafe]; weeklyScores = [{ weekStart = now - 604800000000000; score = 90.0 }, { weekStart = now - 1209600000000000; score = 87.0 }]; createdAt = now };
    let d1 : Driver = { id = "drv-seed-1"; name = "Priya Patel"; safetyScore = 88.0; totalIncidents = 2; badges = []; weeklyScores = [{ weekStart = now - 604800000000000; score = 83.0 }, { weekStart = now - 1209600000000000; score = 80.0 }]; createdAt = now };
    let d2 : Driver = { id = "drv-seed-2"; name = "Rahul Mehta"; safetyScore = 72.0; totalIncidents = 5; badges = []; weeklyScores = [{ weekStart = now - 604800000000000; score = 77.0 }, { weekStart = now - 1209600000000000; score = 74.0 }]; createdAt = now };
    let d3 : Driver = { id = "drv-seed-3"; name = "Sneha Gupta"; safetyScore = 98.0; totalIncidents = 0; badges = [#SevenDaysSafe, #NoHarshBraking]; weeklyScores = [{ weekStart = now - 604800000000000; score = 96.0 }, { weekStart = now - 1209600000000000; score = 93.0 }]; createdAt = now };
    let d4 : Driver = { id = "drv-seed-4"; name = "Vikram Singh"; safetyScore = 65.0; totalIncidents = 8; badges = []; weeklyScores = [{ weekStart = now - 604800000000000; score = 70.0 }, { weekStart = now - 1209600000000000; score = 68.0 }]; createdAt = now };
    let d5 : Driver = { id = "drv-seed-5"; name = "Anita Rao"; safetyScore = 91.0; totalIncidents = 1; badges = [#SevenDaysSafe]; weeklyScores = [{ weekStart = now - 604800000000000; score = 88.0 }, { weekStart = now - 1209600000000000; score = 85.0 }]; createdAt = now };
    let d6 : Driver = { id = "drv-seed-6"; name = "Deepak Kumar"; safetyScore = 55.0; totalIncidents = 12; badges = []; weeklyScores = [{ weekStart = now - 604800000000000; score = 60.0 }, { weekStart = now - 1209600000000000; score = 58.0 }]; createdAt = now };
    let d7 : Driver = { id = "drv-seed-7"; name = "Kavya Nair"; safetyScore = 83.0; totalIncidents = 3; badges = []; weeklyScores = [{ weekStart = now - 604800000000000; score = 80.0 }, { weekStart = now - 1209600000000000; score = 78.0 }]; createdAt = now };
    let d8 : Driver = { id = "drv-seed-8"; name = "Rohit Joshi"; safetyScore = 76.0; totalIncidents = 4; badges = []; weeklyScores = [{ weekStart = now - 604800000000000; score = 73.0 }, { weekStart = now - 1209600000000000; score = 71.0 }]; createdAt = now };
    let d9 : Driver = { id = "drv-seed-9"; name = "Meera Iyer"; safetyScore = 100.0; totalIncidents = 0; badges = [#SevenDaysSafe, #NoHarshBraking, #TopFiveDriver]; weeklyScores = [{ weekStart = now - 604800000000000; score = 98.0 }, { weekStart = now - 1209600000000000; score = 96.0 }]; createdAt = now };

    driversArr := [d0, d1, d2, d3, d4, d5, d6, d7, d8, d9];

    let i0 : Incident = { id = "inc-seed-0"; driverId = "drv-seed-4"; incidentType = #HarshBraking; severity = #High; lat = 19.0760; lng = 72.8777; description = "Sudden harsh braking at Dadar junction"; timestamp = now - 3600000000000; upvotes = 6; downvotes = 0; verified = true; reportedBy = "drv-seed-4" };
    let i1 : Incident = { id = "inc-seed-1"; driverId = "drv-seed-6"; incidentType = #Accident; severity = #Critical; lat = 19.0330; lng = 72.8648; description = "Minor collision near Sion flyover"; timestamp = now - 7200000000000; upvotes = 8; downvotes = 0; verified = true; reportedBy = "drv-seed-6" };
    let i2 : Incident = { id = "inc-seed-2"; driverId = "drv-seed-2"; incidentType = #Overspeeding; severity = #Medium; lat = 19.1136; lng = 72.8697; description = "Over 80kmh on Western Express Highway"; timestamp = now - 10800000000000; upvotes = 3; downvotes = 1; verified = false; reportedBy = "drv-seed-2" };
    let i3 : Incident = { id = "inc-seed-3"; driverId = "drv-seed-1"; incidentType = #Pothole; severity = #Low; lat = 18.9667; lng = 72.8360; description = "Large pothole near Colaba causeway"; timestamp = now - 14400000000000; upvotes = 5; downvotes = 0; verified = true; reportedBy = "drv-seed-1" };
    let i4 : Incident = { id = "inc-seed-4"; driverId = "drv-seed-4"; incidentType = #RecklessDriving; severity = #High; lat = 19.0544; lng = 72.8322; description = "Reckless overtaking on Link Road"; timestamp = now - 18000000000000; upvotes = 4; downvotes = 0; verified = false; reportedBy = "drv-seed-4" };
    let i5 : Incident = { id = "inc-seed-5"; driverId = "drv-seed-6"; incidentType = #RoadBlockage; severity = #Medium; lat = 19.0176; lng = 72.8562; description = "Road blocked due to construction at Parel"; timestamp = now - 21600000000000; upvotes = 7; downvotes = 0; verified = true; reportedBy = "drv-seed-6" };
    let i6 : Incident = { id = "inc-seed-6"; driverId = "drv-seed-2"; incidentType = #HarshBraking; severity = #Medium; lat = 19.0895; lng = 72.8656; description = "Emergency braking near Andheri station"; timestamp = now - 25200000000000; upvotes = 2; downvotes = 2; verified = false; reportedBy = "drv-seed-2" };
    let i7 : Incident = { id = "inc-seed-7"; driverId = "drv-seed-8"; incidentType = #Pothole; severity = #High; lat = 19.1307; lng = 72.9146; description = "Deep pothole causing vehicle damage at Ghatkopar"; timestamp = now - 28800000000000; upvotes = 9; downvotes = 0; verified = true; reportedBy = "drv-seed-8" };
    let i8 : Incident = { id = "inc-seed-8"; driverId = "drv-seed-4"; incidentType = #Overspeeding; severity = #High; lat = 19.0728; lng = 72.9928; description = "Over 100kmh on Eastern Freeway"; timestamp = now - 32400000000000; upvotes = 1; downvotes = 0; verified = false; reportedBy = "drv-seed-4" };
    let i9 : Incident = { id = "inc-seed-9"; driverId = "drv-seed-6"; incidentType = #Accident; severity = #High; lat = 18.9894; lng = 72.8356; description = "Rear-end collision at Nariman Point"; timestamp = now - 36000000000000; upvotes = 6; downvotes = 0; verified = true; reportedBy = "drv-seed-6" };
    let i10 : Incident = { id = "inc-seed-10"; driverId = "drv-seed-7"; incidentType = #Pothole; severity = #Medium; lat = 19.1941; lng = 72.9657; description = "Pothole cluster near Mulund toll"; timestamp = now - 39600000000000; upvotes = 4; downvotes = 0; verified = false; reportedBy = "drv-seed-7" };
    let i11 : Incident = { id = "inc-seed-11"; driverId = "drv-seed-5"; incidentType = #RecklessDriving; severity = #Low; lat = 19.0454; lng = 72.8566; description = "Aggressive lane changing near Matunga"; timestamp = now - 43200000000000; upvotes = 3; downvotes = 1; verified = false; reportedBy = "drv-seed-5" };
    let i12 : Incident = { id = "inc-seed-12"; driverId = "drv-seed-2"; incidentType = #HarshBraking; severity = #Critical; lat = 19.1637; lng = 72.9285; description = "Sudden stop causing near-accident at Vikhroli"; timestamp = now - 46800000000000; upvotes = 5; downvotes = 0; verified = true; reportedBy = "drv-seed-2" };
    let i13 : Incident = { id = "inc-seed-13"; driverId = "drv-seed-8"; incidentType = #RoadBlockage; severity = #High; lat = 19.0060; lng = 72.8197; description = "Waterlogging blocking 3 lanes at Hindmata"; timestamp = now - 50400000000000; upvotes = 10; downvotes = 0; verified = true; reportedBy = "drv-seed-8" };
    let i14 : Incident = { id = "inc-seed-14"; driverId = "drv-seed-4"; incidentType = #Accident; severity = #Medium; lat = 19.0454; lng = 72.8766; description = "Sideswipe collision at Bandra-Kurla Complex"; timestamp = now - 54000000000000; upvotes = 7; downvotes = 0; verified = true; reportedBy = "drv-seed-4" };
    let i15 : Incident = { id = "inc-seed-15"; driverId = "drv-seed-3"; incidentType = #Pothole; severity = #Low; lat = 18.9640; lng = 72.8092; description = "Small pothole at Cuffe Parade"; timestamp = now - 57600000000000; upvotes = 2; downvotes = 0; verified = false; reportedBy = "drv-seed-3" };
    let i16 : Incident = { id = "inc-seed-16"; driverId = "drv-seed-6"; incidentType = #Overspeeding; severity = #Critical; lat = 19.0728; lng = 72.8826; description = "120kmh in 60kmh zone on Jogeshwari-Vikhroli Link Road"; timestamp = now - 61200000000000; upvotes = 8; downvotes = 0; verified = true; reportedBy = "drv-seed-6" };
    let i17 : Incident = { id = "inc-seed-17"; driverId = "drv-seed-1"; incidentType = #HarshBraking; severity = #Medium; lat = 19.0000; lng = 72.8333; description = "Panic stop near Worli Sea Face"; timestamp = now - 64800000000000; upvotes = 3; downvotes = 2; verified = false; reportedBy = "drv-seed-1" };
    let i18 : Incident = { id = "inc-seed-18"; driverId = "drv-seed-8"; incidentType = #RecklessDriving; severity = #High; lat = 19.1000; lng = 72.8800; description = "Weaving through traffic at Powai Lake"; timestamp = now - 68400000000000; upvotes = 5; downvotes = 0; verified = true; reportedBy = "drv-seed-8" };
    let i19 : Incident = { id = "inc-seed-19"; driverId = "drv-seed-4"; incidentType = #Pothole; severity = #Critical; lat = 19.0500; lng = 72.9200; description = "Massive pothole causing tyre blowout at Chembur"; timestamp = now - 72000000000000; upvotes = 12; downvotes = 0; verified = true; reportedBy = "drv-seed-4" };

    incidentsArr := [i0, i1, i2, i3, i4, i5, i6, i7, i8, i9, i10, i11, i12, i13, i14, i15, i16, i17, i18, i19];

    let ec0 : EmergencyContact = { id = "ec-seed-0"; driverId = "drv-seed-0"; name = "Sunita Sharma"; phone = "+91-9876543210"; relation = "Spouse"; alertSent = false };
    let ec1 : EmergencyContact = { id = "ec-seed-1"; driverId = "drv-seed-0"; name = "Ramesh Sharma"; phone = "+91-9876543211"; relation = "Father"; alertSent = false };
    let ec2 : EmergencyContact = { id = "ec-seed-2"; driverId = "drv-seed-3"; name = "Rohit Gupta"; phone = "+91-9876543212"; relation = "Spouse"; alertSent = false };

    contactsArr := [ec0, ec1, ec2];
    seedDone := true;
    "Seeded: 10 drivers, 20 incidents, 3 emergency contacts"
  };

}
