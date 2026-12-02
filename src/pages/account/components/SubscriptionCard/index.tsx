import React from "react";

import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";

import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Crown, ExternalLink, RefreshCw, ShieldCheck } from "lucide-react-native";

import { useSubscription } from "@/contexts/SubscriptionContext";
import { useAppTheme } from "@/hooks/useAppTheme";
import { useAuthStore, useIsAdmin, useIsPremium } from "@/stores/authStore";

import { createStyles } from "./styles";

function formatDatePtBr(dateStr?: string | null): string | null {
  if (!dateStr) return null;
  try {
    const parsed = new Date(dateStr);
    if (isNaN(parsed.getTime())) return null;
    return format(parsed, "dd/MM/yyyy", { locale: ptBR });
  } catch {
    return null;
  }
}

export function SubscriptionCard() {
  const { theme } = useAppTheme();
  const styles = createStyles(theme);
  const user = useAuthStore((state) => state.user);
  const isGuest = useAuthStore((state) => state.isGuest);
  const isPremium = useIsPremium();
  const isAdmin = useIsAdmin();
  const { openPaywall, restore, isRestoring, openStoreManagement } =
    useSubscription();

  if (isGuest || !user) {
    return null;
  }

  const provider = user.subscriptionProvider?.toUpperCase() || null;
  const formattedDate = formatDatePtBr(user.subscriptionExpiresAt);
  const isStoreProvider = provider === "GOOGLE_PLAY" || provider === "APPLE";
  const isWebProvider = provider === "ASAAS";

  // 1. Usuário Free
  if (!isPremium) {
    return (
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <View style={styles.iconBox}>
            <Crown size={18} color={theme.colors.warning} />
          </View>
          <View style={styles.headerTextWrapper}>
            <Text style={styles.title}>Saber Espírita Premium</Text>
            <Text style={styles.subtitle}>Plano atual: Gratuito</Text>
          </View>
        </View>

        <Text style={styles.description}>
          Desbloqueie todas as séries exclusivas, conversas ilimitadas com
          a IA, apostilas e todo o acervo de áudios.
        </Text>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => openPaywall({ source: "account" })}
            activeOpacity={0.8}
          >
            <Text style={styles.primaryButtonText}>Conhecer planos</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => void restore()}
            disabled={isRestoring}
            activeOpacity={0.75}
          >
            {isRestoring ? (
              <ActivityIndicator size="small" color={theme.colors.primary} />
            ) : (
              <RefreshCw size={14} color={theme.colors.primary} />
            )}
            <Text style={styles.secondaryButtonText}>Restaurar Compras</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // 2. Usuário Admin ou Cortesia Promocional (ou legado sem provider de loja/web)
  if (isAdmin || provider === "PROMOTIONAL" || (!isStoreProvider && !isWebProvider)) {
    return (
      <View style={[styles.card, styles.cardPremium]}>
        <View style={styles.headerRow}>
          <View style={styles.iconBox}>
            <ShieldCheck size={18} color={theme.colors.warning} />
          </View>
          <View style={styles.headerTextWrapper}>
            <View style={styles.titleRow}>
              <Text style={styles.title}>
                {user.subscriptionPlanName || "Acesso Completo"}
              </Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {isAdmin ? "Administrador" : "Assinante Apoiador"}
                </Text>
              </View>
            </View>
            <Text style={styles.subtitle}>
              {formattedDate
                ? `Válido até ${formattedDate}`
                : "Todos os recursos liberados"}
            </Text>
          </View>
        </View>
      </View>
    );
  }

  // 3. Assinante Web-to-App (Asaas) — conformidade anti-steering estrita
  if (isWebProvider) {
    return (
      <View style={[styles.card, styles.cardPremium]}>
        <View style={styles.headerRow}>
          <View style={styles.iconBox}>
            <Crown size={18} color={theme.colors.warning} />
          </View>
          <View style={styles.headerTextWrapper}>
            <View style={styles.titleRow}>
              <Text style={styles.title}>
                {user.subscriptionPlanName || "Plano Premium"}
              </Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Assinante Apoiador</Text>
              </View>
            </View>
            <Text style={styles.subtitle}>
              {formattedDate
                ? user.subscriptionAutoRenew === false
                  ? `Acesso até ${formattedDate}`
                  : `Vigência até ${formattedDate}`
                : "Assinatura ativa"}
            </Text>
          </View>
        </View>

        <View style={styles.neutralWebBox}>
          <Text style={styles.neutralWebText}>
            Assinatura ativa gerenciada na conta web
          </Text>
        </View>
      </View>
    );
  }

  // 4. Assinante Nativo de Loja (GOOGLE_PLAY ou APPLE)
  const storeLabel = provider === "APPLE" ? "App Store" : "Google Play";
  const statusLabel =
    user.subscriptionStatus === "GRACE_PERIOD"
      ? "Em período de carência"
      : formattedDate
        ? user.subscriptionAutoRenew === false
          ? `Acesso até ${formattedDate}`
          : `Renova em ${formattedDate}`
        : "Assinatura ativa";

  return (
    <View style={[styles.card, styles.cardPremium]}>
      <View style={styles.headerRow}>
        <View style={styles.iconBox}>
          <Crown size={18} color={theme.colors.warning} />
        </View>
        <View style={styles.headerTextWrapper}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>
              {user.subscriptionPlanName || "Plano Premium"}
            </Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Assinante Apoiador</Text>
            </View>
          </View>
          <Text style={styles.subtitle}>
            {storeLabel} • {statusLabel}
          </Text>
        </View>
      </View>

      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => void openStoreManagement()}
          activeOpacity={0.75}
        >
          <ExternalLink size={14} color={theme.colors.primary} />
          <Text style={styles.secondaryButtonText}>Gerenciar assinatura</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.restoreLink}
          onPress={() => void restore()}
          disabled={isRestoring}
          activeOpacity={0.75}
        >
          {isRestoring ? (
            <ActivityIndicator size="small" color={theme.colors.primary} />
          ) : (
            <RefreshCw size={13} color={theme.colors.primary} />
          )}
          <Text style={styles.restoreLinkText}>Restaurar Compras</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
