import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AdminStats, BookerStats, SyncRecord } from "../backend.d";
import { useActor } from "./useActor";

export function useUserRole() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["userRole"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyProfile() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["myProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getMyProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyRecords() {
  const { actor, isFetching } = useActor();
  return useQuery<SyncRecord[]>({
    queryKey: ["myRecords"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyRecords();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyStats() {
  const { actor, isFetching } = useActor();
  return useQuery<BookerStats | null>({
    queryKey: ["myStats"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getMyStats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAdminStats(date?: string) {
  const { actor, isFetching } = useActor();
  return useQuery<AdminStats | null>({
    queryKey: ["adminStats", date],
    queryFn: async () => {
      if (!actor) return null;
      if (date) return actor.getAdminStatsByDate(date);
      return actor.getAdminStats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllRecords(dateFilter?: string) {
  const { actor, isFetching } = useActor();
  return useQuery<SyncRecord[]>({
    queryKey: ["allRecords", dateFilter],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllRecords(dateFilter ?? null);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useListBookers() {
  const { actor, isFetching } = useActor();
  return useQuery<[import("@icp-sdk/core/principal").Principal, string][]>({
    queryKey: ["listBookers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listBookers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function usePendingApprovals() {
  const { actor, isFetching } = useActor();
  return useQuery<SyncRecord[]>({
    queryKey: ["pendingApprovals"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPendingApprovals();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useApproveRecord() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, note }: { id: bigint; note: string | null }) => {
      if (!actor) throw new Error("Not connected");
      const result = await actor.approveRecord(id, note);
      if (result.__kind__ === "err") throw new Error(result.err);
      return result.ok;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pendingApprovals"] });
      qc.invalidateQueries({ queryKey: ["allRecords"] });
      qc.invalidateQueries({ queryKey: ["adminStats"] });
    },
  });
}

export function useRejectRecord() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, note }: { id: bigint; note: string | null }) => {
      if (!actor) throw new Error("Not connected");
      const result = await actor.rejectRecord(id, note);
      if (result.__kind__ === "err") throw new Error(result.err);
      return result.ok;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pendingApprovals"] });
      qc.invalidateQueries({ queryKey: ["allRecords"] });
      qc.invalidateQueries({ queryKey: ["adminStats"] });
    },
  });
}

export function useSubmitSync() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      orderNo: string;
      shopName: string;
      amount: number;
      reason: string | null;
      gpsLat: number | null;
      gpsLng: number | null;
    }) => {
      if (!actor) throw new Error("Not connected");
      const result = await actor.submitSync(
        params.orderNo,
        params.shopName,
        params.amount,
        params.reason,
        params.gpsLat,
        params.gpsLng,
      );
      if (result.__kind__ === "err") throw new Error(result.err);
      return result.ok;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["myRecords"] });
      qc.invalidateQueries({ queryKey: ["myStats"] });
    },
  });
}

export function useClaimBookerName() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error("Not connected");
      const result = await actor.claimBookerName(name);
      if (result.__kind__ === "err") throw new Error(result.err);
      return result.ok;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["myProfile"] });
      qc.invalidateQueries({ queryKey: ["userRole"] });
    },
  });
}

export function useRegisterBooker() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error("Not connected");
      const result = await actor.registerBooker(name);
      if (result.__kind__ === "err") throw new Error(result.err);
      return result.ok;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["listBookers"] });
    },
  });
}
