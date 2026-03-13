import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface GroupChat {
    id: bigint;
    creator: Principal;
    members: Array<Principal>;
    name: string;
    createdAt: Time;
}
export type Time = bigint;
export interface GroupMessage {
    content: string;
    sender: Principal;
    groupId: bigint;
    timestamp: Time;
}
export interface Contact {
    alias?: string;
    ownerPrincipal: Principal;
    contactPrincipal: Principal;
    addedAt: Time;
}
export interface UserProfile {
    displayName: string;
    publicKey: string;
    createdAt: Time;
    lastSeen: Time;
}
export interface DirectMessage {
    content: string;
    contentHash: string;
    recipient: Principal;
    sender: Principal;
    timestamp: Time;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addContact(contact: Principal, alias: string | null): Promise<void>;
    addGroupMembers(groupId: bigint, newMembers: Array<Principal>): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createGroupChat(name: string, initialMembers: Array<Principal>): Promise<bigint>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDirectMessageHistory(other: Principal, limit: bigint): Promise<Array<DirectMessage>>;
    getGroupMessageHistory(groupId: bigint, limit: bigint): Promise<Array<GroupMessage>>;
    getNetworkStats(): Promise<{
        uptimeNanos: bigint;
        totalMessages: bigint;
        totalUsers: bigint;
        totalGroups: bigint;
    }>;
    getOwnProfile(): Promise<UserProfile>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listContacts(): Promise<Array<Contact>>;
    listMyGroups(): Promise<Array<GroupChat>>;
    registerOrUpdateProfile(displayName: string, publicKey: string): Promise<void>;
    removeContact(contact: Principal): Promise<void>;
    removeGroupMember(groupId: bigint, member: Principal): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    sendDirectMessage(recipient: Principal, content: string): Promise<void>;
    sendGroupMessage(groupId: bigint, content: string): Promise<void>;
    updateLastSeen(): Promise<void>;
}
