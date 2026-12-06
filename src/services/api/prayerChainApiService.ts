import apiClient from "./apiClient";
import {
  CreateNotebookItemPayload,
  CreatePrayerRequestPayload,
  FeedSortOption,
  PrayerChainPage,
  PrayerChainSummary,
  PrayerRequestCategory,
  PrayerRequestItem,
  PrayerSupportType,
  ReportPrayerRequestPayload,
  VibrationNotebookItem,
} from "@/types/prayerChain";

export const prayerChainApiService = {
  async getPublicFeed(params: {
    category?: PrayerRequestCategory | "ALL";
    sort?: FeedSortOption;
    page?: number;
    size?: number;
  }): Promise<PrayerChainPage> {
    const query: Record<string, string | number> = {
      sort: params.sort ?? "aguardando",
      page: params.page ?? 0,
      size: params.size ?? 20,
    };
    if (params.category && params.category !== "ALL") {
      query.category = params.category;
    }
    const response = await apiClient.get<PrayerChainPage>("/prayer-chain/requests", {
      params: query,
    });
    return response.data;
  },

  async createRequest(payload: CreatePrayerRequestPayload): Promise<PrayerRequestItem> {
    const response = await apiClient.post<PrayerRequestItem>("/prayer-chain/requests", payload);
    return response.data;
  },

  async getMySummary(): Promise<PrayerChainSummary> {
    const response = await apiClient.get<PrayerChainSummary>("/prayer-chain/me/summary");
    return response.data;
  },

  async vibrate(requestId: string): Promise<PrayerRequestItem> {
    const response = await apiClient.post<PrayerRequestItem>(
      `/prayer-chain/requests/${requestId}/vibrate`
    );
    return response.data;
  },

  async sendSupport(
    requestId: string,
    reactionType: PrayerSupportType
  ): Promise<PrayerRequestItem> {
    const response = await apiClient.post<PrayerRequestItem>(
      `/prayer-chain/requests/${requestId}/support`,
      { reactionType }
    );
    return response.data;
  },

  async renewRequest(requestId: string): Promise<PrayerRequestItem> {
    const response = await apiClient.post<PrayerRequestItem>(
      `/prayer-chain/requests/${requestId}/renew`
    );
    return response.data;
  },

  async sendGratitude(requestId: string): Promise<PrayerRequestItem> {
    const response = await apiClient.post<PrayerRequestItem>(
      `/prayer-chain/requests/${requestId}/gratitude`
    );
    return response.data;
  },

  async deleteRequest(requestId: string): Promise<void> {
    await apiClient.delete(`/prayer-chain/requests/${requestId}`);
  },

  async hideRequest(requestId: string): Promise<void> {
    await apiClient.post(`/prayer-chain/requests/${requestId}/hide`);
  },

  async reportRequest(
    requestId: string,
    payload: ReportPrayerRequestPayload
  ): Promise<void> {
    await apiClient.post(`/prayer-chain/requests/${requestId}/report`, payload);
  },

  // Caderno Privado de Vibrações
  async getNotebook(): Promise<VibrationNotebookItem[]> {
    const response = await apiClient.get<VibrationNotebookItem[]>("/prayer-chain/notebook");
    return response.data || [];
  },

  async addNotebookItem(payload: CreateNotebookItemPayload): Promise<VibrationNotebookItem> {
    const response = await apiClient.post<VibrationNotebookItem>(
      "/prayer-chain/notebook",
      payload
    );
    return response.data;
  },

  async deleteNotebookItem(id: string): Promise<void> {
    await apiClient.delete(`/prayer-chain/notebook/${id}`);
  },

  async vibrateNotebookItem(id: string): Promise<VibrationNotebookItem> {
    const response = await apiClient.post<VibrationNotebookItem>(
      `/prayer-chain/notebook/${id}/vibrate`
    );
    return response.data;
  },

  async vibrateNotebookBatch(
    ids?: string[],
    markPrayed = false
  ): Promise<VibrationNotebookItem[]> {
    const response = await apiClient.post<VibrationNotebookItem[]>(
      "/prayer-chain/notebook/vibrate-all",
      { ids: ids ?? [], markPrayed }
    );
    return response.data || [];
  },
};
