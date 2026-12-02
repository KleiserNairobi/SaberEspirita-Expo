import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { AppState, AppStateStatus, Platform } from "react-native";

import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { useQueryClient } from "@tanstack/react-query";
import { CustomerInfo, PurchasesPackage } from "react-native-purchases";

import { BottomSheetMessage } from "@/components/BottomSheetMessage";
import { BottomSheetMessageConfig } from "@/components/BottomSheetMessage/types";
import { PaywallModal } from "@/components/PaywallModal";
import { PaywallContextInfo } from "@/components/PaywallModal/types";
import { navigationRef } from "@/routers/RootNavigator";
import { subscriptionApiService } from "@/services/api/subscriptionApiService";
import { revenueCatService } from "@/services/subscription/revenueCatService";
import { useAuthStore, useIsPremium } from "@/stores/authStore";

export interface RestoreResult {
  restored: boolean;
  message: string;
}

interface SubscriptionContextValue {
  isPremium: boolean;
  packages: PurchasesPackage[];
  customerInfo: CustomerInfo | null;
  isLoadingOfferings: boolean;
  isPurchasing: boolean;
  isRestoring: boolean;
  isConfigured: boolean;
  paywallVisible: boolean;
  paywallContext: PaywallContextInfo | null;
  openPaywall: (context?: PaywallContextInfo) => void;
  closePaywall: () => void;
  purchase: (pkg: PurchasesPackage) => Promise<void>;
  restore: () => Promise<RestoreResult>;
  reloadOfferings: () => Promise<void>;
  refreshSubscription: () => Promise<void>;
  openStoreManagement: () => Promise<void>;
}

const SubscriptionContext = createContext<SubscriptionContextValue | undefined>(
  undefined
);

const FOREGROUND_SYNC_THROTTLE_MS = 5 * 60 * 1000;
const WEBHOOK_RETRY_DELAYS_MS = [0, 1500, 3000];

function wait(ms: number): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function SubscriptionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const isGuest = useAuthStore((state) => state.isGuest);
  const initialized = useAuthStore((state) => state.initialized);
  const applySubscriptionStatus = useAuthStore(
    (state) => state.applySubscriptionStatus
  );
  const syncSubscriptionStatus = useAuthStore(
    (state) => state.syncSubscriptionStatus
  );
  const isPremium = useIsPremium();

  const [packages, setPackages] = useState<PurchasesPackage[]>([]);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
  const [isConfigured, setIsConfigured] = useState(false);
  const [isLoadingOfferings, setIsLoadingOfferings] = useState(false);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [paywallVisible, setPaywallVisible] = useState(false);
  const [paywallContext, setPaywallContext] = useState<PaywallContextInfo | null>(
    null
  );

  const messageSheetRef = useRef<BottomSheetModal>(null);
  const [messageConfig, setMessageConfig] =
    useState<BottomSheetMessageConfig | null>(null);
  const lastForegroundSyncRef = useRef<number>(0);
  const legalListenerUnsubRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      legalListenerUnsubRef.current?.();
      legalListenerUnsubRef.current = null;
    };
  }, []);

  const presentFeedback = useCallback((config: BottomSheetMessageConfig) => {
    setMessageConfig(config);
    setTimeout(() => {
      messageSheetRef.current?.present();
    }, 120);
  }, []);

  const invalidatePremiumQueries = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ["userProfile"] });
    void queryClient.invalidateQueries({ queryKey: ["chatLimits"] });
    void queryClient.invalidateQueries({ queryKey: ["booklets"] });
    void queryClient.invalidateQueries({ queryKey: ["courseMaterials"] });
  }, [queryClient]);

  const reloadOfferings = useCallback(async () => {
    setIsLoadingOfferings(true);
    try {
      const configured = await revenueCatService.configureRevenueCat();
      setIsConfigured(configured);
      if (!configured) {
        setPackages([]);
        return;
      }
      const offering = await revenueCatService.fetchCurrentOffering();
      setPackages(offering?.availablePackages ?? []);
    } finally {
      setIsLoadingOfferings(false);
    }
  }, []);

  // Inicializa RevenueCat e vincula appUserID após sessão autenticada
  useEffect(() => {
    let active = true;

    async function bootstrapRevenueCat() {
      if (!initialized) return;

      const configured = await revenueCatService.configureRevenueCat();
      if (!active) return;
      setIsConfigured(configured);

      if (!configured) return;

      if (user?.uid && !isGuest) {
        const info = await revenueCatService.identifyUser(user.uid);
        if (active && info) {
          setCustomerInfo(info);
        }
      }

      await reloadOfferings();
    }

    void bootstrapRevenueCat();
    return () => {
      active = false;
    };
  }, [initialized, user?.uid, isGuest, reloadOfferings]);

  // Sincronização silenciosa ao retornar ao app (throttle de 5 min)
  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      (nextState: AppStateStatus) => {
        if (nextState !== "active") return;
        const state = useAuthStore.getState();
        if (!state.user || state.isGuest) return;

        const now = Date.now();
        if (now - lastForegroundSyncRef.current < FOREGROUND_SYNC_THROTTLE_MS) {
          return;
        }
        lastForegroundSyncRef.current = now;
        void state.syncSubscriptionStatus();
      }
    );

    return () => subscription.remove();
  }, []);

  const reconcileWithBackend = useCallback(async () => {
    for (const delayMs of WEBHOOK_RETRY_DELAYS_MS) {
      await wait(delayMs);
      try {
        const dto = await subscriptionApiService.getMySubscription();
        if (dto?.isPremium) {
          applySubscriptionStatus(dto);
          return dto;
        }
      } catch {
        // Ignora falha transitória durante a propagação do webhook
      }
    }
    return null;
  }, [applySubscriptionStatus]);

  const closePaywall = useCallback(() => {
    setPaywallVisible(false);
  }, []);

  const openLegalFromPaywall = useCallback((screen: "Terms" | "Privacy") => {
    setPaywallVisible(false);

    const nav = navigationRef.current;
    if (!nav?.isReady?.()) return;

    legalListenerUnsubRef.current?.();
    legalListenerUnsubRef.current = null;

    let enteredLegalScreen = false;
    const unsubscribe = nav.addListener?.("state", () => {
      const currentRoute = nav.getCurrentRoute?.()?.name;
      if (currentRoute === "Terms" || currentRoute === "Privacy") {
        enteredLegalScreen = true;
        return;
      }

      if (enteredLegalScreen) {
        unsubscribe?.();
        legalListenerUnsubRef.current = null;

        const currentUser = useAuthStore.getState().user;
        const normalizedRole = currentUser?.role?.trim().toLowerCase();
        const isAdmin =
          normalizedRole === "admin" || normalizedRole === "role_admin";

        if (!currentUser?.isPremium && !isAdmin) {
          setTimeout(() => {
            setPaywallVisible(true);
          }, 150);
        }
      }
    });

    if (typeof unsubscribe === "function") {
      legalListenerUnsubRef.current = unsubscribe;
    }

    nav.navigate("App", { screen });
  }, []);

  const openPaywall = useCallback(
    (context?: PaywallContextInfo) => {
      // Prevenção de cobrança dupla: assinante ou admin nunca vê ofertas
      if (isPremium) {
        return;
      }

      const authState = useAuthStore.getState();
      if (authState.isGuest || !authState.user) {
        presentFeedback({
          type: "info",
          title: "Conta gratuita necessária",
          message:
            "Crie sua conta gratuita ou faça login antes de assinar o Saber Espírita Premium. Assim seu acesso fica salvo em qualquer aparelho.",
          primaryButton: {
            label: "Criar conta / Entrar",
            onPress: () => {
              messageSheetRef.current?.dismiss();
              if (navigationRef.current?.isReady?.()) {
                navigationRef.current.navigate("App", {
                  screen: "Tabs",
                  params: { screen: "AccountTab" },
                });
              }
            },
          },
          secondaryButton: {
            label: "Agora não",
            onPress: () => messageSheetRef.current?.dismiss(),
          },
        });
        return;
      }

      setPaywallContext(context ?? null);
      setPaywallVisible(true);
      if (packages.length === 0 && !isLoadingOfferings) {
        void reloadOfferings();
      }
    },
    [isPremium, packages.length, isLoadingOfferings, presentFeedback, reloadOfferings]
  );

  const purchase = useCallback(
    async (pkg: PurchasesPackage) => {
      setIsPurchasing(true);
      try {
        const result = await revenueCatService.purchasePackage(pkg);
        if (result.cancelled) {
          return;
        }

        if (result.customerInfo) {
          setCustomerInfo(result.customerInfo);
        }

        if (revenueCatService.hasActiveEntitlement(result.customerInfo)) {
          const activeEnt = revenueCatService.getActiveEntitlementInfo(
            result.customerInfo
          );
          // Atualização otimista imediata sem tocar em tokens ou sessão MMKV
          applySubscriptionStatus({
            isPremium: true,
            provider: Platform.OS === "ios" ? "APPLE" : "GOOGLE_PLAY",
            status: "ACTIVE",
            planName: pkg.product.title || "Plano Premium",
            expiresAt: activeEnt?.expirationDate ?? null,
            autoRenew: activeEnt?.willRenew ?? true,
          });

          await reconcileWithBackend();
          invalidatePremiumQueries();
          setPaywallVisible(false);

          presentFeedback({
            type: "success",
            title: "Assinatura ativada!",
            message:
              "Que alegria ter você como Assinante Apoiador! Todas as séries exclusivas, conversas com a IA e materiais já estão liberados.",
            primaryButton: {
              label: "Começar a explorar",
              onPress: () => messageSheetRef.current?.dismiss(),
            },
          });
        }
      } catch (error: any) {
        const msg =
          error?.message ||
          "Não foi possível concluir a assinatura neste momento. Tente novamente em instantes.";
        presentFeedback({
          type: "error",
          title: "Falha na assinatura",
          message: msg,
          primaryButton: {
            label: "Entendi",
            onPress: () => messageSheetRef.current?.dismiss(),
          },
        });
      } finally {
        setIsPurchasing(false);
      }
    },
    [
      applySubscriptionStatus,
      invalidatePremiumQueries,
      presentFeedback,
      reconcileWithBackend,
    ]
  );

  const restore = useCallback(async (): Promise<RestoreResult> => {
    setIsRestoring(true);
    try {
      const info = await revenueCatService.restorePurchases();
      if (info) {
        setCustomerInfo(info);
      }

      if (revenueCatService.hasActiveEntitlement(info)) {
        const activeEnt = revenueCatService.getActiveEntitlementInfo(info);
        applySubscriptionStatus({
          isPremium: true,
          provider: Platform.OS === "ios" ? "APPLE" : "GOOGLE_PLAY",
          status: "ACTIVE",
          planName: "Plano Premium",
          expiresAt: activeEnt?.expirationDate ?? null,
          autoRenew: activeEnt?.willRenew ?? true,
        });

        await reconcileWithBackend();
        invalidatePremiumQueries();
        setPaywallVisible(false);

        const message =
          "Sua assinatura foi restaurada com sucesso e o acesso Premium já está liberado.";
        presentFeedback({
          type: "success",
          title: "Compras restauradas",
          message,
          primaryButton: {
            label: "Ótimo",
            onPress: () => messageSheetRef.current?.dismiss(),
          },
        });
        return { restored: true, message };
      }

      // Fallback: verifica se existe assinatura ativa por outro canal (ex.: Asaas) no backend
      const backendStatus = await syncSubscriptionStatus();
      if (backendStatus?.isPremium) {
        invalidatePremiumQueries();
        setPaywallVisible(false);
        const message =
          "Encontramos uma assinatura ativa vinculada à sua conta e atualizamos seu acesso.";
        presentFeedback({
          type: "success",
          title: "Acesso sincronizado",
          message,
          primaryButton: {
            label: "Ótimo",
            onPress: () => messageSheetRef.current?.dismiss(),
          },
        });
        return { restored: true, message };
      }

      const emptyMsg =
        "Nenhuma assinatura ativa foi encontrada para esta conta da loja.";
      presentFeedback({
        type: "info",
        title: "Nenhuma compra encontrada",
        message: emptyMsg,
        primaryButton: {
          label: "Entendi",
          onPress: () => messageSheetRef.current?.dismiss(),
        },
      });
      return { restored: false, message: emptyMsg };
    } catch (error: any) {
      const errMsg =
        error?.message ||
        "Não foi possível verificar suas compras na loja neste momento.";
      presentFeedback({
        type: "error",
        title: "Erro ao restaurar",
        message: errMsg,
        primaryButton: {
          label: "Entendi",
          onPress: () => messageSheetRef.current?.dismiss(),
        },
      });
      return { restored: false, message: errMsg };
    } finally {
      setIsRestoring(false);
    }
  }, [
    applySubscriptionStatus,
    invalidatePremiumQueries,
    presentFeedback,
    reconcileWithBackend,
    syncSubscriptionStatus,
  ]);

  const refreshSubscription = useCallback(async () => {
    await syncSubscriptionStatus();
    invalidatePremiumQueries();
  }, [syncSubscriptionStatus, invalidatePremiumQueries]);

  const openStoreManagement = useCallback(async () => {
    await revenueCatService.openStoreSubscriptionManagement(customerInfo);
  }, [customerInfo]);

  const contextValue = useMemo<SubscriptionContextValue>(
    () => ({
      isPremium,
      packages,
      customerInfo,
      isLoadingOfferings,
      isPurchasing,
      isRestoring,
      isConfigured,
      paywallVisible,
      paywallContext,
      openPaywall,
      closePaywall,
      purchase,
      restore,
      reloadOfferings,
      refreshSubscription,
      openStoreManagement,
    }),
    [
      isPremium,
      packages,
      customerInfo,
      isLoadingOfferings,
      isPurchasing,
      isRestoring,
      isConfigured,
      paywallVisible,
      paywallContext,
      openPaywall,
      closePaywall,
      purchase,
      restore,
      reloadOfferings,
      refreshSubscription,
      openStoreManagement,
    ]
  );

  return (
    <SubscriptionContext.Provider value={contextValue}>
      {children}

      <PaywallModal
        visible={paywallVisible}
        context={paywallContext}
        packages={packages}
        isLoadingOfferings={isLoadingOfferings}
        isPurchasing={isPurchasing}
        isRestoring={isRestoring}
        onClose={closePaywall}
        onOpenLegal={openLegalFromPaywall}
        onPurchase={purchase}
        onRestore={async () => {
          await restore();
        }}
        onRetryOfferings={reloadOfferings}
      />

      <BottomSheetMessage
        ref={messageSheetRef}
        config={messageConfig}
        onDismiss={() => setMessageConfig(null)}
      />
    </SubscriptionContext.Provider>
  );
}

export function useSubscription(): SubscriptionContextValue {
  const ctx = useContext(SubscriptionContext);
  if (!ctx) {
    throw new Error(
      "useSubscription deve ser usado dentro de um SubscriptionProvider."
    );
  }
  return ctx;
}
