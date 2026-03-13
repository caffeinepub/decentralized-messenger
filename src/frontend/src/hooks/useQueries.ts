import type { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";

export function useOwnProfile() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["ownProfile"],
    queryFn: async () => {
      if (!actor) return null;
      try {
        return await actor.getCallerUserProfile();
      } catch {
        return null;
      }
    },
    enabled: !!actor && !isFetching,
    staleTime: 30_000,
  });
}

export function useListContacts() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["contacts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listContacts();
    },
    enabled: !!actor && !isFetching,
    staleTime: 15_000,
  });
}

export function useListGroups() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["groups"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listMyGroups();
    },
    enabled: !!actor && !isFetching,
    staleTime: 15_000,
  });
}

export function useDirectMessages(other: Principal | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["dm", other?.toText()],
    queryFn: async () => {
      if (!actor || !other) return [];
      return actor.getDirectMessageHistory(other, BigInt(50));
    },
    enabled: !!actor && !isFetching && !!other,
    refetchInterval: 3000,
  });
}

export function useGroupMessages(groupId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["groupMessages", groupId?.toString()],
    queryFn: async () => {
      if (!actor || groupId === null) return [];
      return actor.getGroupMessageHistory(groupId, BigInt(50));
    },
    enabled: !!actor && !isFetching && groupId !== null,
    refetchInterval: 3000,
  });
}

export function useNetworkStats() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["networkStats"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getNetworkStats();
    },
    enabled: !!actor && !isFetching,
    staleTime: 10_000,
  });
}

export function useGetUserProfile(principal: Principal | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["userProfile", principal?.toText()],
    queryFn: async () => {
      if (!actor || !principal) return null;
      return actor.getUserProfile(principal);
    },
    enabled: !!actor && !isFetching && !!principal,
    staleTime: 60_000,
  });
}

export function useSendDirectMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      recipient,
      content,
    }: { recipient: Principal; content: string }) => {
      if (!actor) throw new Error("Not connected");
      await actor.sendDirectMessage(recipient, content);
    },
    onSuccess: (_data, { recipient }) => {
      queryClient.invalidateQueries({ queryKey: ["dm", recipient.toText()] });
    },
  });
}

export function useSendGroupMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      groupId,
      content,
    }: { groupId: bigint; content: string }) => {
      if (!actor) throw new Error("Not connected");
      await actor.sendGroupMessage(groupId, content);
    },
    onSuccess: (_data, { groupId }) => {
      queryClient.invalidateQueries({
        queryKey: ["groupMessages", groupId.toString()],
      });
    },
  });
}

export function useAddContact() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      contact,
      alias,
    }: { contact: Principal; alias: string | null }) => {
      if (!actor) throw new Error("Not connected");
      await actor.addContact(contact, alias);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
    },
  });
}

export function useRemoveContact() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (contact: Principal) => {
      if (!actor) throw new Error("Not connected");
      await actor.removeContact(contact);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
    },
  });
}

export function useRegisterProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      displayName,
      publicKey,
    }: { displayName: string; publicKey: string }) => {
      if (!actor) throw new Error("Not connected");
      await actor.registerOrUpdateProfile(displayName, publicKey);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ownProfile"] });
    },
  });
}

export function useCreateGroupChat() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      members,
    }: { name: string; members: Principal[] }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createGroupChat(name, members);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
    },
  });
}

export function useUpdateLastSeen() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async () => {
      if (!actor) return;
      await actor.updateLastSeen();
    },
  });
}
