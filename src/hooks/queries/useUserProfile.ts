import { useCallback, useEffect } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useQuery } from "@tanstack/react-query";
import { authApiService, UserProfileDTO } from "@/services/api/authApiService";
import { useAuthStore } from "@/stores/authStore";

export function useUserProfile() {
  const { user, isGuest, setUser } = useAuthStore();

  const query = useQuery<UserProfileDTO | null>({
    queryKey: ["userProfile", user?.uid],
    queryFn: async () => {
      if (isGuest || !user) return null;
      return await authApiService.getProfile();
    },
    enabled: !isGuest && !!user,
    staleTime: 10 * 60 * 1000, // 10 minutos
    refetchOnWindowFocus: false,
  });

  const refetch = query.refetch;
  const uid = user?.uid;

  // Dispara a atualização apenas quando o usuário realmente entra na tela de Conta
  useFocusEffect(
    useCallback(() => {
      if (!isGuest && uid) {
        void refetch();
      }
    }, [isGuest, uid, refetch])
  );

  useEffect(() => {
    const currentUser = useAuthStore.getState().user;
    if (query.data && currentUser) {
      const rawPhoto = query.data.photoUrl || query.data.photoURL || null;
      const photoURL =
        rawPhoto && typeof rawPhoto === "string" && rawPhoto.trim().length > 0
          ? rawPhoto.trim()
          : null;
      const displayName =
        query.data.displayName || query.data.userName || currentUser.displayName;
      const role = query.data.role || currentUser.role || "user";
      const isPremium = query.data.isPremium ?? currentUser.isPremium ?? false;
      const subscriptionProvider =
        query.data.subscriptionProvider !== undefined
          ? query.data.subscriptionProvider
          : (currentUser.subscriptionProvider ?? null);
      const subscriptionStatus =
        query.data.subscriptionStatus !== undefined
          ? query.data.subscriptionStatus
          : (currentUser.subscriptionStatus ?? null);
      const subscriptionPlanName =
        query.data.subscriptionPlanName !== undefined
          ? query.data.subscriptionPlanName
          : (currentUser.subscriptionPlanName ?? null);
      const subscriptionExpiresAt =
        query.data.subscriptionExpiresAt !== undefined
          ? query.data.subscriptionExpiresAt
          : (currentUser.subscriptionExpiresAt ?? null);
      const subscriptionAutoRenew =
        query.data.subscriptionAutoRenew !== undefined
          ? query.data.subscriptionAutoRenew
          : (currentUser.subscriptionAutoRenew ?? null);

      const hasChanged =
        currentUser.photoURL !== photoURL ||
        currentUser.displayName !== displayName ||
        currentUser.role !== role ||
        Boolean(currentUser.isPremium) !== Boolean(isPremium) ||
        (currentUser.subscriptionProvider ?? null) !== (subscriptionProvider ?? null) ||
        (currentUser.subscriptionStatus ?? null) !== (subscriptionStatus ?? null) ||
        (currentUser.subscriptionPlanName ?? null) !== (subscriptionPlanName ?? null) ||
        (currentUser.subscriptionExpiresAt ?? null) !== (subscriptionExpiresAt ?? null) ||
        (currentUser.subscriptionAutoRenew ?? null) !== (subscriptionAutoRenew ?? null);

      if (hasChanged) {
        setUser({
          ...currentUser,
          photoURL,
          displayName,
          role,
          isPremium,
          subscriptionProvider,
          subscriptionStatus,
          subscriptionPlanName,
          subscriptionExpiresAt,
          subscriptionAutoRenew,
        });
      }
    }
  }, [query.data, setUser]);

  return query;
}
