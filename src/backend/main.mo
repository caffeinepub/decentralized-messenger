import Map "mo:core/Map";
import Array "mo:core/Array";
import List "mo:core/List";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Text "mo:core/Text";
import Order "mo:core/Order";
import Int "mo:core/Int";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Custom Types
  type UserProfile = {
    displayName : Text;
    publicKey : Text;
    lastSeen : Time.Time;
    createdAt : Time.Time;
  };

  type Contact = {
    ownerPrincipal : Principal;
    contactPrincipal : Principal;
    alias : ?Text;
    addedAt : Time.Time;
  };

  type DirectMessage = {
    sender : Principal;
    recipient : Principal;
    content : Text;
    timestamp : Time.Time;
    contentHash : Text;
  };

  type GroupChat = {
    id : Nat;
    name : Text;
    creator : Principal;
    members : [Principal];
    createdAt : Time.Time;
  };

  type GroupMessage = {
    groupId : Nat;
    sender : Principal;
    content : Text;
    timestamp : Time.Time;
  };

  // Comparison modules for sorting/filtering
  module DirectMessage {
    public func compare(a : DirectMessage, b : DirectMessage) : Order.Order {
      Int.compare(a.timestamp, b.timestamp);
    };
  };

  module GroupMessage {
    public func compare(a : GroupMessage, b : GroupMessage) : Order.Order {
      Int.compare(a.timestamp, b.timestamp);
    };
  };

  // State Management (using persistent Map data structures)
  let profiles = Map.empty<Principal, UserProfile>();
  let contacts = Map.empty<Principal, List.List<Contact>>();
  let directMessages = Map.empty<Principal, List.List<DirectMessage>>();
  let groupChats = Map.empty<Nat, GroupChat>();
  let groupMessages = Map.empty<Nat, List.List<GroupMessage>>();
  var nextGroupId = 0;
  let canisterStartTime = Time.now();

  // Initialize the access control state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Required Profile Functions (for frontend integration)
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    profiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile or be an admin");
    };
    profiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    profiles.add(caller, profile);
  };

  // User Profile Functions
  public shared ({ caller }) func registerOrUpdateProfile(displayName : Text, publicKey : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can register or update profiles");
    };

    let existingProfile = profiles.get(caller);
    let createdAt = switch (existingProfile) {
      case (null) { Time.now() };
      case (?p) { p.createdAt };
    };

    let profile : UserProfile = {
      displayName;
      publicKey;
      lastSeen = Time.now();
      createdAt;
    };
    profiles.add(caller, profile);
  };

  public shared ({ caller }) func getOwnProfile() : async UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their own profile");
    };

    switch (profiles.get(caller)) {
      case (null) { Runtime.trap("Profile not found. Please register first.") };
      case (?profile) { profile };
    };
  };

  public shared ({ caller }) func updateLastSeen() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update last seen");
    };

    switch (profiles.get(caller)) {
      case (null) { Runtime.trap("Profile not found. Please register first.") };
      case (?profile) {
        profiles.add(
          caller,
          { profile with lastSeen = Time.now() },
        );
      };
    };
  };

  // Contact Management Functions
  public shared ({ caller }) func addContact(contact : Principal, alias : ?Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add contacts");
    };

    let entry : Contact = {
      ownerPrincipal = caller;
      contactPrincipal = contact;
      alias;
      addedAt = Time.now();
    };
    let existingList = switch (contacts.get(caller)) {
      case (null) { List.empty<Contact>() };
      case (?list) { list };
    };
    existingList.add(entry);
    contacts.add(caller, existingList);
  };

  public shared ({ caller }) func removeContact(contact : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove contacts");
    };

    switch (contacts.get(caller)) {
      case (null) { Runtime.trap("Contact does not exist.") };
      case (?existingList) {
        let filteredList = existingList.filter(
          func(c) {
            c.contactPrincipal != contact;
          }
        );
        contacts.add(caller, filteredList);
      };
    };
  };

  public shared ({ caller }) func listContacts() : async [Contact] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list contacts");
    };

    switch (contacts.get(caller)) {
      case (null) { [] };
      case (?existingList) { existingList.toArray() };
    };
  };

  // Direct Messaging Functions
  public shared ({ caller }) func sendDirectMessage(recipient : Principal, content : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send messages");
    };

    let message : DirectMessage = {
      sender = caller;
      recipient;
      content;
      timestamp = Time.now();
      contentHash = content;
    };

    let existingMessages = switch (directMessages.get(caller)) {
      case (null) { List.empty<DirectMessage>() };
      case (?list) { list };
    };

    // Rate limiting: Only allow 1 message per second
    let lastMessageTime = switch (existingMessages.last()) {
      case (null) { 0 };
      case (?lastMessage) { lastMessage.timestamp };
    };
    if (Time.now() - lastMessageTime < 1_000_000_000) {
      Runtime.trap("You can only send one message per second.");
    };

    // Spam filter: Reject exact duplicate content within 10 seconds
    let isDuplicate = existingMessages.any(
      func(m) {
        m.content == content and (Time.now() - m.timestamp) < 10_000_000_000
      }
    );
    if (isDuplicate) {
      Runtime.trap("Duplicate message detected within 10 seconds.");
    };

    existingMessages.add(message);
    directMessages.add(caller, existingMessages);

    let newDirectMessages = switch (directMessages.get(recipient)) {
      case (null) { List.empty<DirectMessage>() };
      case (?list) { list };
    };
    newDirectMessages.add(message);
    directMessages.add(recipient, newDirectMessages);
  };

  public shared ({ caller }) func getDirectMessageHistory(other : Principal, limit : Nat) : async [DirectMessage] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view message history");
    };

    let resultList = switch (directMessages.get(caller)) {
      case (null) { List.empty<DirectMessage>() };
      case (?messages) {
        messages.filter(
          func(msg) { (msg.sender == caller and msg.recipient == other) or (msg.sender == other and msg.recipient == caller) }
        );
      };
    };

    let sortedArray = resultList.toArray().sort();
    let actualLimit = if (sortedArray.size() < limit) { sortedArray.size() } else { limit };
    sortedArray.sliceToArray(0, actualLimit);
  };

  // Group Chat Functions
  public shared ({ caller }) func createGroupChat(name : Text, initialMembers : [Principal]) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create group chats");
    };

    let groupId = nextGroupId;
    nextGroupId += 1;

    let group : GroupChat = {
      id = groupId;
      name;
      creator = caller;
      members = [caller].concat(initialMembers);
      createdAt = Time.now();
    };
    groupChats.add(groupId, group);
    groupId;
  };

  public shared ({ caller }) func addGroupMembers(groupId : Nat, newMembers : [Principal]) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add group members");
    };

    let group = switch (groupChats.get(groupId)) {
      case (null) { Runtime.trap("Group does not exist.") };
      case (?g) { g };
    };

    if (caller != group.creator) {
      Runtime.trap("Only the group creator can add members.");
    };

    let updatedMembers = group.members.concat(newMembers);
    groupChats.add(
      groupId,
      { group with members = updatedMembers },
    );
  };

  public shared ({ caller }) func removeGroupMember(groupId : Nat, member : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove group members");
    };

    let group = switch (groupChats.get(groupId)) {
      case (null) { Runtime.trap("Group does not exist.") };
      case (?g) { g };
    };

    if (caller != group.creator) {
      Runtime.trap("Only the group creator can remove members.");
    };

    let filteredMembers = group.members.filter(
      func(m) {
        m != member;
      }
    );

    groupChats.add(
      groupId,
      { group with members = filteredMembers },
    );
  };

  public shared ({ caller }) func sendGroupMessage(groupId : Nat, content : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send group messages");
    };

    let group = switch (groupChats.get(groupId)) {
      case (null) { Runtime.trap("Group does not exist.") };
      case (?g) { g };
    };

    let isMember = group.members.any(
      func(member) {
        member == caller;
      }
    );
    if (not isMember) {
      Runtime.trap("You are not a member of this group.");
    };

    let groupMessage : GroupMessage = {
      groupId;
      sender = caller;
      content;
      timestamp = Time.now();
    };

    let messages = switch (groupMessages.get(groupId)) {
      case (null) { List.empty<GroupMessage>() };
      case (?list) { list };
    };
    messages.add(groupMessage);
    groupMessages.add(groupId, messages);
  };

  public shared ({ caller }) func getGroupMessageHistory(groupId : Nat, limit : Nat) : async [GroupMessage] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view group message history");
    };

    // Verify caller is a member of the group
    let group = switch (groupChats.get(groupId)) {
      case (null) { Runtime.trap("Group does not exist.") };
      case (?g) { g };
    };

    let isMember = group.members.any(
      func(member) {
        member == caller;
      }
    );
    if (not isMember) {
      Runtime.trap("You are not a member of this group.");
    };

    let resultList = switch (groupMessages.get(groupId)) {
      case (null) { List.empty<GroupMessage>() };
      case (?messages) { messages };
    };

    let sortedArray = resultList.toArray().sort();
    let actualLimit = if (sortedArray.size() < limit) { sortedArray.size() } else { limit };
    sortedArray.sliceToArray(0, actualLimit);
  };

  public shared ({ caller }) func listMyGroups() : async [GroupChat] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list their groups");
    };

    let filteredGroups = groupChats.values().filter(
      func(group) {
        group.members.any(
          func(member) {
            member == caller;
          }
        );
      }
    );
    filteredGroups.toArray();
  };

  // Network Stats (Admin-only or public read)
  public query ({ caller }) func getNetworkStats() : async {
    totalUsers : Nat;
    totalMessages : Nat;
    totalGroups : Nat;
    uptimeNanos : Int;
  } {
    // Allow any authenticated user (including guests) to view stats
    let totalUsers = profiles.size();

    var totalMessages = 0;
    for ((_, messages) in directMessages.entries()) {
      totalMessages += messages.size();
    };

    let totalGroups = groupChats.size();
    let uptimeNanos = Time.now() - canisterStartTime;

    {
      totalUsers;
      totalMessages;
      totalGroups;
      uptimeNanos;
    };
  };
};
