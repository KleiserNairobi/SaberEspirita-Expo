import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import {
  CheckCircle2,
  Flame,
  Heart,
  RefreshCw,
  ShieldAlert,
  Trash2,
} from "lucide-react-native";

import { BottomSheetMessage } from "@/components/BottomSheetMessage";
import { BottomSheetMessageConfig } from "@/components/BottomSheetMessage/types";
import { useAppTheme } from "@/hooks/useAppTheme";
import {
  useDeletePrayerRequest,
  usePrayerChainSummary,
  useRenewPrayerRequest,
  useSendGratitude,
} from "@/hooks/queries/usePrayerChain";
import { useAuthStore } from "@/stores/authStore";
import { PRAYER_CATEGORY_META, PrayerRequestItem } from "@/types/prayerChain";
import { createStyles } from "../styles";

export function MyPrayersTab() {
  const { theme } = useAppTheme();
  const styles = createStyles(theme);
  const user = useAuthStore((s) => s.user);

  const { data: summary, isLoading, refetch, isRefetching } = usePrayerChainSummary();
  const renewMutation = useRenewPrayerRequest();
  const gratitudeMutation = useSendGratitude();
  const deleteMutation = useDeletePrayerRequest();

  const messageSheetRef = useRef<BottomSheetModal>(null);
  const [messageConfig, setMessageConfig] = useState<BottomSheetMessageConfig | null>(null);

  function showMessage(config: BottomSheetMessageConfig) {
    setMessageConfig(config);
    setTimeout(() => messageSheetRef.current?.present(), 100);
  }

  if (!user) {
    return (
      <View style={styles.emptyContainer}>
        <Heart size={32} color={theme.colors.primary} />
        <Text style={styles.emptyTitle}>Acompanhe seus pedidos</Text>
        <Text style={styles.emptySubtitle}>
          Entre na sua conta na aba Conta para publicar pedidos, acompanhar quantos irmãos vibraram e enviar gratidão.
        </Text>
      </View>
    );
  }

  if (isLoading && !summary) {
    return (
      <View style={styles.emptyContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  async function handleRenew(item: PrayerRequestItem) {
    try {
      await renewMutation.mutateAsync(item.id);
      showMessage({
        type: "success",
        title: "Pedido renovado",
        message: "Seu pedido permanecerá ativo por mais 7 dias.",
        primaryButton: {
          label: "Entendi",
          onPress: () => messageSheetRef.current?.dismiss(),
        },
      });
    } catch (error: any) {
      showMessage({
        type: "warning",
        title: "Aviso",
        message: error?.response?.data?.message || "Não foi possível renovar.",
        primaryButton: {
          label: "Entendi",
          onPress: () => messageSheetRef.current?.dismiss(),
        },
      });
    }
  }

  async function handleGratitude(item: PrayerRequestItem) {
    try {
      await gratitudeMutation.mutateAsync(item.id);
      showMessage({
        type: "success",
        title: "Gratidão enviada",
        message: "Os irmãos que vibraram por este pedido foram notificados com seu agradecimento.",
        primaryButton: {
          label: "Amém",
          onPress: () => messageSheetRef.current?.dismiss(),
        },
      });
    } catch (error: any) {
      showMessage({
        type: "warning",
        title: "Aviso",
        message: error?.response?.data?.message || "Não foi possível enviar gratidão.",
        primaryButton: {
          label: "Entendi",
          onPress: () => messageSheetRef.current?.dismiss(),
        },
      });
    }
  }

  function handleDelete(item: PrayerRequestItem) {
    showMessage({
      type: "question",
      title: "Excluir pedido",
      message: "Deseja remover este pedido da Corrente de Preces?",
      primaryButton: {
        label: "Excluir",
        onPress: () => {
          messageSheetRef.current?.dismiss();
          deleteMutation.mutate(item.id);
        },
      },
      secondaryButton: {
        label: "Cancelar",
        onPress: () => messageSheetRef.current?.dismiss(),
      },
    });
  }

  const header = (
    <View style={{ gap: theme.spacing.md }}>
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{summary?.vibrationsReceived ?? 0}</Text>
          <Text style={styles.statLabel}>Vibrações Recebidas</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{summary?.vibrationsOffered ?? 0}</Text>
          <Text style={styles.statLabel}>Vibrações Oferecidas</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Meus Pedidos</Text>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={summary?.myRequests ?? []}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={isRefetching}
        onRefresh={refetch}
        renderItem={({ item }) => {
          const catMeta = PRAYER_CATEGORY_META[item.category] ?? {
            label: item.category,
            colorKey: "primary" as const,
          };
          const catColor = theme.colors[catMeta.colorKey];
          const isModerated = item.status === "HIDDEN_BY_MODERATION";
          const isExpired = item.status === "EXPIRED";

          return (
            <View style={styles.requestCard}>
              <View style={styles.requestHeader}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: theme.spacing.xs, flexWrap: "wrap" }}>
                  <View
                    style={[
                      styles.categoryBadge,
                      { backgroundColor: `${catColor}15`, borderColor: `${catColor}45` },
                    ]}
                  >
                    <Text style={[styles.categoryBadgeText, { color: catColor }]}>
                      {catMeta.label}
                    </Text>
                  </View>

                  {item.isAnonymous && (
                    <View
                      style={[
                        styles.categoryBadge,
                        {
                          backgroundColor: `${theme.colors.reflection}15`,
                          borderColor: `${theme.colors.reflection}40`,
                        },
                      ]}
                    >
                      <Text style={[styles.categoryBadgeText, { color: theme.colors.reflection }]}>
                        Anônimo
                      </Text>
                    </View>
                  )}

                  {isModerated && (
                    <View
                      style={[
                        styles.categoryBadge,
                        {
                          backgroundColor: `${theme.colors.error}15`,
                          borderColor: `${theme.colors.error}45`,
                        },
                      ]}
                    >
                      <Text style={[styles.categoryBadgeText, { color: theme.colors.error }]}>
                        Oculto por moderação
                      </Text>
                    </View>
                  )}

                  {isExpired && (
                    <View
                      style={[
                        styles.categoryBadge,
                        {
                          backgroundColor: theme.colors.background,
                          borderColor: theme.colors.border,
                        },
                      ]}
                    >
                      <Text style={[styles.categoryBadgeText, { color: theme.colors.textSecondary }]}>
                        Expirado
                      </Text>
                    </View>
                  )}
                </View>

                <View style={styles.intercessionCountRow}>
                  <Flame size={14} color={theme.colors.warning} />
                  <Text style={styles.intercessionCountText}>{item.intercessionsCount}</Text>
                </View>
              </View>

              <Text style={styles.requestContent}>{item.content}</Text>

              {isModerated ? (
                <View style={styles.welcomeNote}>
                  <ShieldAlert size={14} color={theme.colors.error} />
                  <Text style={[styles.welcomeNoteText, { color: theme.colors.error }]}>
                    Este pedido foi ocultado pela moderação.
                  </Text>
                </View>
              ) : (
                <Text style={styles.requestMeta}>
                  {isExpired
                    ? "Prazo encerrado"
                    : `Expira em ${item.daysRemaining === 1 ? "1 dia" : `${item.daysRemaining} dias`}`}
                  {item.gratitudeSentAt ? " • Gratidão enviada" : ""}
                </Text>
              )}

              <View style={styles.myActionsRow}>
                {item.canRenew && (
                  <TouchableOpacity
                    style={styles.inlineOutlineBtn}
                    onPress={() => handleRenew(item)}
                    activeOpacity={0.75}
                  >
                    <RefreshCw size={13} color={theme.colors.primary} />
                    <Text style={styles.inlineOutlineBtnText}>Renovar +7d</Text>
                  </TouchableOpacity>
                )}

                {!item.gratitudeSentAt && !isModerated && (
                  <TouchableOpacity
                    style={styles.inlineOutlineBtn}
                    onPress={() => handleGratitude(item)}
                    activeOpacity={0.75}
                  >
                    <CheckCircle2 size={13} color={theme.colors.primary} />
                    <Text style={styles.inlineOutlineBtnText}>Enviar Gratidão</Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={styles.inlineDangerBtn}
                  onPress={() => handleDelete(item)}
                  activeOpacity={0.75}
                >
                  <Trash2 size={13} color={theme.colors.error} />
                  <Text style={styles.inlineDangerBtnText}>Excluir</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Heart size={32} color={theme.colors.primary} />
            <Text style={styles.emptyTitle}>Você ainda não fez pedidos</Text>
            <Text style={styles.emptySubtitle}>
              Toque em "+ Pedir" no topo para compartilhar uma intenção com a comunidade.
            </Text>
          </View>
        }
      />

      <BottomSheetMessage
        ref={messageSheetRef}
        config={messageConfig}
        onDismiss={() => setMessageConfig(null)}
      />
    </View>
  );
}
