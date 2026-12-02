import apiClient from "./apiClient";

export type SubscriptionProviderType =
  | "GOOGLE_PLAY"
  | "APPLE"
  | "ASAAS"
  | "PROMOTIONAL"
  | string;

export interface SubscriptionStatusDTO {
  isPremium: boolean;
  provider: SubscriptionProviderType | null;
  status: string | null;
  planName: string | null;
  expiresAt: string | null;
  autoRenew: boolean | null;
}

export const subscriptionApiService = {
  /**
   * Obtém o status consolidado e a origem da assinatura do usuário autenticado.
   */
  async getMySubscription(): Promise<SubscriptionStatusDTO> {
    const response = await apiClient.get<SubscriptionStatusDTO>("/subscriptions/me");
    return response.data;
  },
};
