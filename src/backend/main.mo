import Time "mo:core/Time";
import Text "mo:core/Text";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Float "mo:core/Float";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Iter "mo:core/Iter";
import List "mo:core/List";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";



actor {
  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Types
  type SyncStatus = {
    #onTime;
    #late;
    #missed;
  };

  type ApprovalStatus = {
    #approved;
    #pending;
    #rejected;
  };

  type SyncRecord = {
    id : Nat;
    bookerId : Principal;
    bookerName : Text;
    orderNo : Text;
    shopName : Text;
    amount : Float;
    syncTime : Int;
    status : SyncStatus;
    reason : ?Text;
    gpsLat : ?Float;
    gpsLng : ?Float;
    date : Text;
    approvalStatus : ApprovalStatus;
    approvalNote : ?Text;
  };

  type BookerStats = {
    bookerName : Text;
    bookerId : Principal;
    total : Nat;
    onTime : Nat;
    late : Nat;
    missed : Nat;
    performancePct : Float;
    currentStreak : Nat;
    pendingApprovals : Nat;
  };

  type AdminStats = {
    totalRecords : Nat;
    onTime : Nat;
    late : Nat;
    missed : Nat;
    overallPerformancePct : Float;
    bookerBreakdown : [BookerStats];
    pendingApprovalsCount : Nat;
  };

  public type UserProfile = {
    name : Text;
  };

  // Persistent storage
  let syncRecords = Map.empty<Nat, SyncRecord>();
  let bookerNames = Map.empty<Principal, Text>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  var nextId = 1;

  // Pre-registered booker names (mutable set)
  var predefinedBookers : [Text] = [
    "Haroon",
    "Shakeel Ahmed",
    "Naila Yousaf",
    "Intikhab Alam",
    "Hammad Naeem",
    "Asim Rasheed",
    "Shahbaz Bajwa",
  ];

  // Utils
  func getCurrentDate() : Text {
    let time = Time.now() + (5 * 60 * 60 * 1000000000);
    let days = time / (86400 * 1000000000);
    let year = 1970 + (days / 365);
    let month = 1 + ((days % 365) / 30);
    let day = 1 + ((days % 365) % 30);
    let dayText = if (day < 10) {
      "0" # day.toText();
    } else {
      day.toText();
    };
    let monthText = if (month < 10) {
      "0" # month.toText();
    } else {
      month.toText();
    };
    year.toText() # "-" # monthText # "-" # dayText;
  };

  func determineStatus(currentTime : Int) : SyncStatus {
    let utcHour = Int.abs((currentTime / (3600 * 1000000000)) % 24);
    let pktHour = (utcHour + 5) % 24;

    if (pktHour < 16) { #onTime } else if (pktHour < 17) {
      #late;
    } else { #missed };
  };

  func arrayContains(arr : [Text], item : Text) : Bool {
    for (element in arr.vals()) {
      if (element == item) {
        return true;
      };
    };
    false;
  };

  func valuesContains(iter : Iter.Iter<Text>, item : Text) : Bool {
    for (element in iter) {
      if (element == item) {
        return true;
      };
    };
    false;
  };

  // Profile management functions (required by frontend)
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller == user or AccessControl.isAdmin(accessControlState, caller)) {
      userProfiles.get(user);
    } else {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Main logic
  public shared ({ caller }) func submitSync(
    orderNo : Text,
    shopName : Text,
    amount : Float,
    reason : ?Text,
    gpsLat : ?Float,
    gpsLng : ?Float,
  ) : async { #ok : SyncRecord; #err : Text } {
    // OrderBooker only - must be a registered user
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only order bookers can submit syncs");
    };

    let bookerId = caller;
    let bookerName = switch (bookerNames.get(bookerId)) {
      case (?name) { name };
      case (null) { return #err("Booker not registered") };
    };

    let syncTime = Time.now();
    let status = determineStatus(syncTime);
    let date = getCurrentDate();

    if (status == #missed and reason == null) {
      return #err("Reason required for missed syncs");
    };

    let approvalStatus = switch (status) {
      case (#onTime) { #approved };
      case (_) { #pending };
    };

    let record : SyncRecord = {
      id = nextId;
      bookerId;
      bookerName;
      orderNo;
      shopName;
      amount;
      syncTime;
      status;
      reason;
      gpsLat;
      gpsLng;
      date;
      approvalStatus;
      approvalNote = null;
    };

    syncRecords.add(nextId, record);
    nextId += 1;

    #ok(record);
  };

  public query ({ caller }) func getMyRecords() : async [SyncRecord] {
    // OrderBooker only
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only order bookers can view records");
    };

    syncRecords.values().toArray().filter<SyncRecord>(
      func(record) {
        record.bookerId == caller;
      },
    );
  };

  public query ({ caller }) func getMyStats() : async BookerStats {
    // OrderBooker only
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only order bookers can view stats");
    };

    let bookerId = caller;
    let bookerName = switch (bookerNames.get(bookerId)) {
      case (?name) { name };
      case (null) { Runtime.trap("Booker not registered") };
    };

    let allRecords = syncRecords.values().toArray();
    let myRecords = allRecords.filter(func(record) { record.bookerId == bookerId });

    let total = myRecords.size();
    let onTime = myRecords.filter(func(record) { record.status == #onTime }).size();
    let late = myRecords.filter(func(record) { record.status == #late }).size();
    let missed = myRecords.filter(func(record) { record.status == #missed }).size();

    let performancePct = if (total > 0) {
      (onTime * 100).toFloat() / total.toFloat();
    } else { 0.0 };

    let currentStreak = 0;

    let pendingApprovals = myRecords.filter(func(record) { record.approvalStatus == #pending }).size();

    {
      bookerName;
      bookerId;
      total;
      onTime;
      late;
      missed;
      performancePct;
      currentStreak;
      pendingApprovals;
    };
  };

  public query ({ caller }) func getAllRecords(dateFilter : ?Text) : async [SyncRecord] {
    // Admin only
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all records");
    };

    let allRecords = syncRecords.values().toArray();
    switch (dateFilter) {
      case (?date) {
        allRecords.filter<SyncRecord>(func(record) { record.date == date });
      };
      case (null) { allRecords };
    };
  };

  public query ({ caller }) func getAdminStats() : async AdminStats {
    // Admin only
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view admin stats");
    };

    calculateAdminStats(syncRecords.values().toArray(), null);
  };

  public query ({ caller }) func getAdminStatsByDate(date : Text) : async AdminStats {
    // Admin only
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view admin stats");
    };

    let filteredRecords = syncRecords.values().toArray().filter(func(record) { record.date == date });
    calculateAdminStats(filteredRecords, ?date);
  };

  func calculateAdminStats(records : [SyncRecord], _dateFilter : ?Text) : AdminStats {
    let totalRecords = records.size();
    let onTime = records.filter(func(record) { record.status == #onTime }).size();
    let late = records.filter(func(record) { record.status == #late }).size();
    let missed = records.filter(func(record) { record.status == #missed }).size();

    let overallPerformancePct = if (totalRecords > 0) {
      (onTime * 100).toFloat() / totalRecords.toFloat();
    } else { 0.0 };

    let pendingApprovalsCount = records.filter(func(record) { record.approvalStatus == #pending }).size();

    let bookerBreakdown = bookerNames.entries().toArray().map(
      func((bookerId, bookerName)) {
        let bookerRecords = records.filter(func(record) { record.bookerId == bookerId });

        let total = bookerRecords.size();
        let onTime = bookerRecords.filter(func(record) { record.status == #onTime }).size();
        let late = bookerRecords.filter(func(record) { record.status == #late }).size();
        let missed = bookerRecords.filter(func(record) { record.status == #missed }).size();

        let performancePct = if (total > 0) {
          (onTime * 100).toFloat() / total.toFloat();
        } else { 0.0 };

        let currentStreak = 0;

        let pendingApprovals = bookerRecords.filter(func(record) { record.approvalStatus == #pending }).size();

        {
          bookerName;
          bookerId;
          total;
          onTime;
          late;
          missed;
          performancePct;
          currentStreak;
          pendingApprovals;
        };
      }
    );

    {
      totalRecords;
      onTime;
      late;
      missed;
      overallPerformancePct;
      bookerBreakdown;
      pendingApprovalsCount;
    };
  };

  public query ({ caller }) func getPendingApprovals() : async [SyncRecord] {
    // Admin only
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view pending approvals");
    };

    syncRecords.values().toArray().filter<SyncRecord>(
      func(record) {
        record.approvalStatus == #pending;
      }
    );
  };

  public shared ({ caller }) func approveRecord(id : Nat, note : ?Text) : async { #ok : SyncRecord; #err : Text } {
    // Admin only
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can approve records");
    };

    switch (syncRecords.get(id)) {
      case (?record) {
        if (record.approvalStatus != #pending) {
          return #err("Record already reviewed");
        };

        let updatedRecord : SyncRecord = { record with
          approvalStatus = #approved;
          approvalNote = note;
        };
        syncRecords.add(id, updatedRecord);
        #ok(updatedRecord);
      };
      case (null) { #err("Record not found") };
    };
  };

  public shared ({ caller }) func rejectRecord(id : Nat, note : ?Text) : async { #ok : SyncRecord; #err : Text } {
    // Admin only
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can reject records");
    };

    switch (syncRecords.get(id)) {
      case (?record) {
        if (record.approvalStatus != #pending) {
          return #err("Record already reviewed");
        };

        let updatedRecord : SyncRecord = { record with
          approvalStatus = #rejected;
          approvalNote = note;
        };
        syncRecords.add(id, updatedRecord);
        #ok(updatedRecord);
      };
      case (null) { #err("Record not found") };
    };
  };

  public shared ({ caller }) func registerBooker(name : Text) : async { #ok : Text; #err : Text } {
    // Admin only
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can register bookers");
    };

    if (arrayContains(predefinedBookers, name)) {
      #err("Booker name already exists");
    } else {
      predefinedBookers := predefinedBookers.concat([name]);
      #ok("Booker registered: " # name);
    };
  };

  public shared ({ caller }) func claimBookerName(name : Text) : async { #ok : Text; #err : Text } {
    // User only (order bookers)
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can claim booker names");
    };

    if (not arrayContains(predefinedBookers, name)) {
      #err("Invalid booker name");
    } else if (valuesContains(bookerNames.values(), name)) {
      #err("Booker name already claimed");
    } else {
      bookerNames.add(caller, name);
      #ok("Booker name claimed: " # name);
    };
  };

  public query ({ caller }) func getMyProfile() : async ?Text {
    // User only
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their profile");
    };
    bookerNames.get(caller);
  };

  public query ({ caller }) func listBookers() : async [(Principal, Text)] {
    // Admin only
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can list bookers");
    };
    bookerNames.entries().toArray();
  };
};
