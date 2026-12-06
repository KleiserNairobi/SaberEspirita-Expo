import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import * as Storage from "@/utils/Storage";
import { prayerChainApiService } from "@/services/api/prayerChainApiService";
import { useAuthStore } from "@/stores/authStore";
import { VibrationNotebookItem } from "@/types/prayerChain";

const zustandStorage = {
  setItem: (name: string, value: string) => {
    Storage.saveString(name, value);
  },
  getItem: (name: string) => Storage.loadString(name),
  removeItem: (name: string) => {
    Storage.remove(name);
  },
};

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function withDailyStatus(item: VibrationNotebookItem, today: string): VibrationNotebookItem {
  return {
    ...item,
    vibratedToday: item.lastVibratedDate === today || item.vibratedToday,
    prayedToday: item.lastPrayedDate === today || Boolean(item.prayedToday),
  };
}

interface VibrationNotebookState {
  items: VibrationNotebookItem[];
  lastPrayedDate: string | null;
  isSyncing: boolean;
  syncFromServer: () => Promise<void>;
  addPerson: (personName: string, reason?: string) => Promise<void>;
  removePerson: (id: string) => Promise<void>;
  vibratePerson: (id: string) => Promise<void>;
  vibrateAllToday: (ids?: string[], markPrayed?: boolean) => Promise<void>;
  markNotebookPrayedToday: () => void;
}

export const useVibrationNotebookStore = create<VibrationNotebookState>()(
  persist(
    (set, get) => ({
      items: [],
      lastPrayedDate: null,
      isSyncing: false,

      syncFromServer: async () => {
        const user = useAuthStore.getState().user;
        if (!user) return;
        set({ isSyncing: true });
        try {
          const remote = await prayerChainApiService.getNotebook();
          const today = getTodayIsoDate();
          const normalized = remote.map((item) => ({
            ...item,
            vibratedToday: item.lastVibratedDate === today || Boolean(item.vibratedToday),
            prayedToday: item.lastPrayedDate === today || Boolean(item.prayedToday),
          }));
          const serverPrayedToday = normalized.some((item) => item.prayedToday);
          set((state) => ({
            items: normalized,
            lastPrayedDate: serverPrayedToday
              ? today
              : state.lastPrayedDate === today
                ? today
                : null,
          }));
        } catch (error) {
          console.warn("[VibrationNotebook] Erro ao sincronizar com servidor:", error);
        } finally {
          set({ isSyncing: false });
        }
      },

      addPerson: async (personName: string, reason?: string) => {
        const cleanName = personName.trim();
        if (!cleanName) return;
        const cleanReason = reason?.trim() || null;

        const user = useAuthStore.getState().user;
        if (user) {
          try {
            const created = await prayerChainApiService.addNotebookItem({
              personName: cleanName,
              reason: cleanReason ?? undefined,
            });
            set((state) => ({ items: [created, ...state.items] }));
            return;
          } catch (error) {
            console.warn("[VibrationNotebook] Fallback local ao criar:", error);
          }
        }

        const localItem: VibrationNotebookItem = {
          id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          personName: cleanName,
          reason: cleanReason,
          isActive: true,
          totalVibrations: 0,
          lastVibratedDate: null,
          vibratedToday: false,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ items: [localItem, ...state.items] }));
      },

      removePerson: async (id: string) => {
        set((state) => ({ items: state.items.filter((i) => i.id !== id) }));
        const user = useAuthStore.getState().user;
        if (user && !id.startsWith("local_")) {
          try {
            await prayerChainApiService.deleteNotebookItem(id);
          } catch (error) {
            console.warn("[VibrationNotebook] Erro ao remover no servidor:", error);
          }
        }
      },

      vibratePerson: async (id: string) => {
        const today = getTodayIsoDate();
        set((state) => ({
          items: state.items.map((item) => {
            if (item.id !== id) return item;
            const alreadyToday = item.lastVibratedDate === today;
            return {
              ...item,
              lastVibratedDate: today,
              vibratedToday: true,
              totalVibrations: alreadyToday ? item.totalVibrations : item.totalVibrations + 1,
            };
          }),
        }));

        const user = useAuthStore.getState().user;
        if (user && !id.startsWith("local_")) {
          try {
            const updated = await prayerChainApiService.vibrateNotebookItem(id);
            set((state) => ({
              items: state.items.map((item) => (item.id === id ? updated : item)),
            }));
          } catch (error) {
            console.warn("[VibrationNotebook] Erro ao registrar vibração:", error);
          }
        }
      },

      vibrateAllToday: async (ids?: string[], markPrayed = false) => {
        const today = getTodayIsoDate();
        const targetSet = ids && ids.length > 0 ? new Set(ids) : null;

        set((state) => ({
          lastPrayedDate: markPrayed ? today : state.lastPrayedDate,
          items: state.items.map((item) => {
            if (targetSet && !targetSet.has(item.id)) return item;
            const alreadyToday = item.lastVibratedDate === today;
            return {
              ...item,
              lastVibratedDate: today,
              vibratedToday: true,
              lastPrayedDate: markPrayed ? today : item.lastPrayedDate,
              prayedToday: markPrayed ? true : item.prayedToday,
              totalVibrations: alreadyToday ? item.totalVibrations : item.totalVibrations + 1,
            };
          }),
        }));

        const user = useAuthStore.getState().user;
        if (user) {
          const remoteIds = get()
            .items.filter((i) => !i.id.startsWith("local_") && (!targetSet || targetSet.has(i.id)))
            .map((i) => i.id);
          if (remoteIds.length > 0) {
            try {
              const updatedList = await prayerChainApiService.vibrateNotebookBatch(
                remoteIds,
                markPrayed
              );
              const byId = new Map(updatedList.map((u) => [u.id, u]));
              set((state) => ({
                items: state.items.map((item) =>
                  withDailyStatus(byId.get(item.id) ?? item, today)
                ),
              }));
            } catch (error) {
              console.warn("[VibrationNotebook] Erro ao vibrar em lote:", error);
            }
          }
        }
      },

      markNotebookPrayedToday: () => {
        set({ lastPrayedDate: getTodayIsoDate() });
      },
    }),
    {
      name: "vibration-notebook",
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);
