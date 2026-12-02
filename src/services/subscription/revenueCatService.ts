import { Linking, Platform } from "react-native";

import Purchases, {
  CustomerInfo,
  LOG_LEVEL,
  PurchasesEntitlementInfo,
  PurchasesOffering,
  PurchasesPackage,
} from "react-native-purchases";

const ANDROID_KEY = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY?.trim() || "";
const IOS_KEY = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY?.trim() || "";
const ENTITLEMENT_ID =
  process.env.EXPO_PUBLIC_REVENUECAT_ENTITLEMENT_ID?.trim() || "premium";

let isConfigured = false;
let currentIdentifiedUid: string | null = null;

function isValidPublicKey(key: string): boolean {
  return Boolean(key && !key.startsWith("your_"));
}

function getPlatformApiKey(): string {
  return Platform.OS === "ios" ? IOS_KEY : ANDROID_KEY;
}

export interface PurchaseResult {
  customerInfo: CustomerInfo | null;
  cancelled: boolean;
}

export const revenueCatService = {
  getEntitlementId(): string {
    return ENTITLEMENT_ID;
  },

  isConfigured(): boolean {
    return isConfigured;
  },

  async configureRevenueCat(): Promise<boolean> {
    if (isConfigured) {
      return true;
    }

    const apiKey = getPlatformApiKey();
    if (!isValidPublicKey(apiKey)) {
      if (__DEV__) {
        console.warn(
          "[RevenueCat] Chave pública não configurada para a plataforma:",
          Platform.OS
        );
      }
      return false;
    }

    try {
      await Purchases.setLogLevel(__DEV__ ? LOG_LEVEL.DEBUG : LOG_LEVEL.WARN);
      Purchases.configure({ apiKey });
      isConfigured = true;
      return true;
    } catch (error) {
      console.warn("[RevenueCat] Falha ao configurar SDK:", error);
      return false;
    }
  },

  async identifyUser(uid: string): Promise<CustomerInfo | null> {
    const ready = await this.configureRevenueCat();
    if (!ready || !uid) {
      return null;
    }

    try {
      if (currentIdentifiedUid === uid) {
        return await Purchases.getCustomerInfo();
      }
      const { customerInfo } = await Purchases.logIn(uid);
      currentIdentifiedUid = uid;
      return customerInfo;
    } catch (error) {
      console.warn("[RevenueCat] Falha ao vincular usuário:", error);
      return null;
    }
  },

  async logOutSafely(): Promise<void> {
    if (!isConfigured) {
      currentIdentifiedUid = null;
      return;
    }

    try {
      const isAnon = await Purchases.isAnonymous();
      if (!isAnon) {
        await Purchases.logOut();
      }
    } catch (error) {
      console.warn("[RevenueCat] Falha não crítica ao desassociar usuário:", error);
    } finally {
      currentIdentifiedUid = null;
    }
  },

  async fetchCurrentOffering(): Promise<PurchasesOffering | null> {
    const ready = await this.configureRevenueCat();
    if (!ready) {
      return null;
    }

    try {
      const offerings = await Purchases.getOfferings();
      return offerings.current ?? null;
    } catch (error) {
      console.warn("[RevenueCat] Falha ao buscar ofertas:", error);
      return null;
    }
  },

  hasActiveEntitlement(customerInfo?: CustomerInfo | null): boolean {
    if (!customerInfo?.entitlements?.active) {
      return false;
    }
    return Boolean(
      customerInfo.entitlements.active[ENTITLEMENT_ID] ||
        Object.keys(customerInfo.entitlements.active).length > 0
    );
  },

  getActiveEntitlementInfo(
    customerInfo?: CustomerInfo | null
  ): PurchasesEntitlementInfo | null {
    if (!customerInfo?.entitlements?.active) {
      return null;
    }
    return (
      customerInfo.entitlements.active[ENTITLEMENT_ID] ??
      Object.values(customerInfo.entitlements.active)[0] ??
      null
    );
  },

  async purchasePackage(pkg: PurchasesPackage): Promise<PurchaseResult> {
    const ready = await this.configureRevenueCat();
    if (!ready) {
      throw new Error(
        "O serviço de assinaturas da loja ainda não está configurado neste ambiente."
      );
    }

    try {
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      return {
        customerInfo,
        cancelled: false,
      };
    } catch (error: any) {
      if (error?.userCancelled === true) {
        return {
          customerInfo: null,
          cancelled: true,
        };
      }
      throw error;
    }
  },

  async restorePurchases(): Promise<CustomerInfo | null> {
    const ready = await this.configureRevenueCat();
    if (!ready) {
      throw new Error(
        "O serviço de assinaturas da loja ainda não está configurado neste ambiente."
      );
    }

    return await Purchases.restorePurchases();
  },

  async openStoreSubscriptionManagement(
    customerInfo?: CustomerInfo | null
  ): Promise<void> {
    const managementUrl = customerInfo?.managementURL;
    const fallbackUrl =
      Platform.OS === "ios"
        ? "https://apps.apple.com/account/subscriptions"
        : "https://play.google.com/store/account/subscriptions";

    const targetUrl = managementUrl || fallbackUrl;
    const canOpen = await Linking.canOpenURL(targetUrl);
    if (canOpen) {
      await Linking.openURL(targetUrl);
    } else {
      await Linking.openURL(fallbackUrl);
    }
  },
};
