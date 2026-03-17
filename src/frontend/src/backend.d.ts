import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface BookerStats {
    total: bigint;
    pendingApprovals: bigint;
    bookerId: Principal;
    late: bigint;
    missed: bigint;
    bookerName: string;
    onTime: bigint;
    currentStreak: bigint;
    performancePct: number;
}
export interface AdminStats {
    overallPerformancePct: number;
    late: bigint;
    missed: bigint;
    pendingApprovalsCount: bigint;
    bookerBreakdown: Array<BookerStats>;
    totalRecords: bigint;
    onTime: bigint;
}
export interface SyncRecord {
    id: bigint;
    status: SyncStatus;
    bookerId: Principal;
    date: string;
    orderNo: string;
    bookerName: string;
    approvalStatus: ApprovalStatus;
    approvalNote?: string;
    syncTime: bigint;
    shopName: string;
    amount: number;
    gpsLat?: number;
    gpsLng?: number;
    reason?: string;
}
export interface UserProfile {
    name: string;
}
export enum ApprovalStatus {
    pending = "pending",
    approved = "approved",
    rejected = "rejected"
}
export enum SyncStatus {
    late = "late",
    missed = "missed",
    onTime = "onTime"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    approveRecord(id: bigint, note: string | null): Promise<{
        __kind__: "ok";
        ok: SyncRecord;
    } | {
        __kind__: "err";
        err: string;
    }>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    claimBookerName(name: string): Promise<{
        __kind__: "ok";
        ok: string;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getAdminStats(): Promise<AdminStats>;
    getAdminStatsByDate(date: string): Promise<AdminStats>;
    getAllRecords(dateFilter: string | null): Promise<Array<SyncRecord>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getMyProfile(): Promise<string | null>;
    getMyRecords(): Promise<Array<SyncRecord>>;
    getMyStats(): Promise<BookerStats>;
    getPendingApprovals(): Promise<Array<SyncRecord>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listBookers(): Promise<Array<[Principal, string]>>;
    registerBooker(name: string): Promise<{
        __kind__: "ok";
        ok: string;
    } | {
        __kind__: "err";
        err: string;
    }>;
    rejectRecord(id: bigint, note: string | null): Promise<{
        __kind__: "ok";
        ok: SyncRecord;
    } | {
        __kind__: "err";
        err: string;
    }>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    submitSync(orderNo: string, shopName: string, amount: number, reason: string | null, gpsLat: number | null, gpsLng: number | null): Promise<{
        __kind__: "ok";
        ok: SyncRecord;
    } | {
        __kind__: "err";
        err: string;
    }>;
}
