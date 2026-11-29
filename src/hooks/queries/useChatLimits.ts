import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChatDailyLimitsResponse, ChatType, chatApiService } from "@/services/api/chatApiService";
import { LocalChatLimitsService } from "@/services/local/localChatLimitsService";
import { useAuthStore } from "@/stores/authStore";

const GUEST_CHAT_LIMITS: ChatDailyLimitsResponse = {
  canSend: false,
  requiresAuth: true,
  isUnlimited: false,
  messagesSentToday: 0,
  dailyLimit: 5,
  remainingMessages: 0,
  remainingToday: 0,
  reason: "Crie sua conta gratuita para conversar e ter 5 mensagens diárias por assistente.",
};

export function useChatLimits(chatType: string = "EMOTIONAL") {
  const { user, isGuest } = useAuthStore();
  const normalizedType =
    String(chatType).toLowerCase().includes("scientific") || String(chatType).toLowerCase().includes("doctrinal")
      ? "SCIENTIFIC"
      : "EMOTIONAL";

  return useQuery<ChatDailyLimitsResponse | null>({
    queryKey: ["chatLimits", user?.uid || "guest", normalizedType],
    queryFn: async () => {
      if (isGuest || !user?.uid) {
        return GUEST_CHAT_LIMITS;
      }
      return chatApiService.getDailyLimits(normalizedType as any);
    },
    enabled: !!user?.uid || isGuest,
    staleTime: 60_000,          // 1 minuto
    refetchOnWindowFocus: false, // evita refetch quando teclado dispensa ao rolar (keyboardDismissMode)
  });
}

export function useIncrementChatUsage() {
  const queryClient = useQueryClient();
  const { user, isGuest } = useAuthStore();

  return useMutation({
    mutationFn: async (chatType: string) => {
      if (isGuest || !user?.uid) {
        return;
      }
      const normalizedType =
        String(chatType).toLowerCase().includes("scientific") || String(chatType).toLowerCase().includes("doctrinal")
          ? "SCIENTIFIC"
          : "EMOTIONAL";

      await chatApiService.incrementUsage(normalizedType as any);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chatLimits"] });
      queryClient.invalidateQueries({ queryKey: ["chatStats"] });
    },
  });
}

export function useChatStats() {
  const { user, isGuest } = useAuthStore();

  return useQuery({
    queryKey: ["chatStats", user?.uid || "guest"],
    queryFn: async () => {
      if (isGuest) {
        return LocalChatLimitsService.getUserStats();
      }
      if (!user?.uid) return null;
      return chatApiService.getUserStats();
    },
    enabled: !!user?.uid || isGuest,
  });
}
