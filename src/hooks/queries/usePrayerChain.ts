import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { prayerChainApiService } from "@/services/api/prayerChainApiService";
import { useAuthStore } from "@/stores/authStore";
import {
  CreatePrayerRequestPayload,
  FeedSortOption,
  PrayerRequestCategory,
  PrayerSupportType,
  ReportPrayerRequestPayload,
} from "@/types/prayerChain";

export const PRAYER_CHAIN_KEYS = {
  all: ["prayer-chain"] as const,
  feed: (category: PrayerRequestCategory | "ALL", sort: FeedSortOption) =>
    [...PRAYER_CHAIN_KEYS.all, "feed", category, sort] as const,
  summary: () => [...PRAYER_CHAIN_KEYS.all, "summary"] as const,
  notebook: () => [...PRAYER_CHAIN_KEYS.all, "notebook"] as const,
};

export function usePrayerChainFeed(
  category: PrayerRequestCategory | "ALL",
  sort: FeedSortOption
) {
  return useInfiniteQuery({
    queryKey: PRAYER_CHAIN_KEYS.feed(category, sort),
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      prayerChainApiService.getPublicFeed({
        category,
        sort,
        page: pageParam,
        size: 20,
      }),
    getNextPageParam: (lastPage) => {
      const next = (lastPage.number ?? 0) + 1;
      return next < (lastPage.totalPages ?? 0) ? next : undefined;
    },
    staleTime: 60 * 1000,
  });
}

export function usePrayerChainSummary() {
  const user = useAuthStore((s) => s.user);
  return useQuery({
    queryKey: PRAYER_CHAIN_KEYS.summary(),
    queryFn: () => prayerChainApiService.getMySummary(),
    enabled: !!user,
    staleTime: 60 * 1000,
  });
}

export function useCreatePrayerRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePrayerRequestPayload) =>
      prayerChainApiService.createRequest(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRAYER_CHAIN_KEYS.all });
    },
  });
}

export function useVibratePrayerRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (requestId: string) => prayerChainApiService.vibrate(requestId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRAYER_CHAIN_KEYS.all });
    },
  });
}

export function useSendSupportReaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      requestId,
      reactionType,
    }: {
      requestId: string;
      reactionType: PrayerSupportType;
    }) => prayerChainApiService.sendSupport(requestId, reactionType),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRAYER_CHAIN_KEYS.all });
    },
  });
}

export function useRenewPrayerRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (requestId: string) => prayerChainApiService.renewRequest(requestId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRAYER_CHAIN_KEYS.all });
    },
  });
}

export function useSendGratitude() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (requestId: string) => prayerChainApiService.sendGratitude(requestId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRAYER_CHAIN_KEYS.all });
    },
  });
}

export function useDeletePrayerRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (requestId: string) => prayerChainApiService.deleteRequest(requestId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRAYER_CHAIN_KEYS.all });
    },
  });
}

export function useHidePrayerRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (requestId: string) => prayerChainApiService.hideRequest(requestId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRAYER_CHAIN_KEYS.all });
    },
  });
}

export function useReportPrayerRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      requestId,
      payload,
    }: {
      requestId: string;
      payload: ReportPrayerRequestPayload;
    }) => prayerChainApiService.reportRequest(requestId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRAYER_CHAIN_KEYS.all });
    },
  });
}
