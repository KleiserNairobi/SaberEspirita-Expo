import React, { useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { BookOpen, EyeOff, Flag, Sparkles } from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BottomSheetMessage } from "@/components/BottomSheetMessage";
import { BottomSheetMessageConfig } from "@/components/BottomSheetMessage/types";
import { useAppTheme } from "@/hooks/useAppTheme";
import {
  useHidePrayerRequest,
  usePrayerChainFeed,
  useReportPrayerRequest,
  useSendSupportReaction,
  useVibratePrayerRequest,
} from "@/hooks/queries/usePrayerChain";
import { useAuthStore } from "@/stores/authStore";
import { PrayStackParamList } from "@/routers/types";
import {
  FeedSortOption,
  mapRequestCategoryToPrayerMoment,
  PRAYER_CATEGORY_META,
  PrayerRequestCategory,
  PrayerRequestItem,
  PrayerSupportType,
} from "@/types/prayerChain";
import { getDailyPrayerComfortQuote } from "../constants/prayerComfortQuotes";
import { createStyles } from "../styles";
import { PrayerRequestCard } from "./PrayerRequestCard";
import { VibrateActionBottomSheet } from "./VibrateActionBottomSheet";
import { ReportRequestBottomSheet } from "./ReportRequestBottomSheet";

const CATEGORIES: Array<{ key: PrayerRequestCategory | "ALL"; label: string }> = [
  { key: "ALL", label: "Todos" },
  ...(Object.keys(PRAYER_CATEGORY_META) as PrayerRequestCategory[]).map((key) => ({
    key,
    label: PRAYER_CATEGORY_META[key].label,
  })),
];

export function CommunityTab() {
  const { theme } = useAppTheme();
  const insets = useSafeAreaInsets();
  const styles = createStyles(theme);
  const navigation = useNavigation<NativeStackNavigationProp<PrayStackParamList>>();
  const user = useAuthStore((s) => s.user);

  const [category, setCategory] = useState<PrayerRequestCategory | "ALL">("ALL");
  const [sort, setSort] = useState<FeedSortOption>("aguardando");
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<PrayerRequestItem | null>(null);
  const [menuRequest, setMenuRequest] = useState<PrayerRequestItem | null>(null);
  const [reportTarget, setReportTarget] = useState<PrayerRequestItem | null>(null);

  const vibrateSheetRef = useRef<BottomSheetModal>(null);
  const optionsSheetRef = useRef<BottomSheetModal>(null);
  const reportSheetRef = useRef<BottomSheetModal>(null);
  const messageSheetRef = useRef<BottomSheetModal>(null);
  const [messageConfig, setMessageConfig] = useState<BottomSheetMessageConfig | null>(null);

  function showMessage(config: BottomSheetMessageConfig) {
    setMessageConfig(config);
    setTimeout(() => messageSheetRef.current?.present(), 150);
  }

  const quote = useMemo(() => getDailyPrayerComfortQuote(), []);

  const {
    data,
    isLoading,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = usePrayerChainFeed(category, sort);

  async function handleRefresh() {
    setIsManualRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsManualRefreshing(false);
    }
  }

  const vibrateMutation = useVibratePrayerRequest();
  const supportMutation = useSendSupportReaction();
  const hideMutation = useHidePrayerRequest();
  const reportMutation = useReportPrayerRequest();

  const items = useMemo(
    () => data?.pages.flatMap((page) => page.content ?? []) ?? [],
    [data]
  );

  function requireAuth(actionLabel: string): boolean {
    if (user) return true;
    showMessage({
      type: "info",
      title: "Acesse sua conta",
      message: `Para ${actionLabel}, entre na sua conta na aba Conta.`,
      primaryButton: {
        label: "Entendi",
        onPress: () => messageSheetRef.current?.dismiss(),
      },
    });
    return false;
  }

  function handleOpenVibrate(item: PrayerRequestItem) {
    if (!requireAuth("vibrar por um irmão")) return;
    setSelectedRequest(item);
    vibrateSheetRef.current?.present();
  }

  function handleOpenMore(item: PrayerRequestItem) {
    if (!requireAuth("gerenciar exibição ou denunciar")) return;
    setMenuRequest(item);
    optionsSheetRef.current?.present();
  }

  async function handleQuickVibrate(item: PrayerRequestItem) {
    try {
      const updated = await vibrateMutation.mutateAsync(item.id);
      setSelectedRequest(updated);
      vibrateSheetRef.current?.dismiss();
    } catch (error: any) {
      const msg =
        error?.response?.data?.message || "Não foi possível registrar a vibração agora.";
      vibrateSheetRef.current?.dismiss();
      showMessage({
        type: "warning",
        title: "Aviso",
        message: msg,
        primaryButton: {
          label: "Entendi",
          onPress: () => messageSheetRef.current?.dismiss(),
        },
      });
    }
  }

  async function handleSendSupport(
    item: PrayerRequestItem,
    reactionType: PrayerSupportType
  ) {
    try {
      const updated = await supportMutation.mutateAsync({
        requestId: item.id,
        reactionType,
      });
      setSelectedRequest(updated);
      vibrateSheetRef.current?.dismiss();
      showMessage({
        type: "success",
        title: "Apoio enviado",
        message: "O autor receberá sua mensagem de carinho.",
        primaryButton: {
          label: "Entendi",
          onPress: () => messageSheetRef.current?.dismiss(),
        },
      });
    } catch (error: any) {
      const msg =
        error?.response?.data?.message || "Não foi possível enviar o apoio agora.";
      vibrateSheetRef.current?.dismiss();
      showMessage({
        type: "warning",
        title: "Aviso",
        message: msg,
        primaryButton: {
          label: "Entendi",
          onPress: () => messageSheetRef.current?.dismiss(),
        },
      });
    }
  }

  function handleChoosePrayer(item: PrayerRequestItem) {
    vibrateSheetRef.current?.dismiss();
    navigation.navigate("AllPrayers", {
      initialCategory: mapRequestCategoryToPrayerMoment(item.category),
      vibrationTarget: {
        name: item.authorDisplayName,
        context: item.content,
        category: item.category,
        requestId: item.id,
      },
    });
  }

  async function handleHideRequest() {
    if (!menuRequest) return;
    const target = menuRequest;
    optionsSheetRef.current?.dismiss();
    try {
      await hideMutation.mutateAsync(target.id);
    } catch {
      showMessage({
        type: "error",
        title: "Erro",
        message: "Não foi possível ocultar este pedido.",
        primaryButton: {
          label: "Entendi",
          onPress: () => messageSheetRef.current?.dismiss(),
        },
      });
    }
  }

  function handleOpenReport() {
    if (!menuRequest) return;
    const target = menuRequest;
    optionsSheetRef.current?.dismiss();
    setReportTarget(target);
    reportSheetRef.current?.present();
  }

  async function handleSubmitReport(
    target: PrayerRequestItem,
    reason: string,
    details?: string
  ) {
    try {
      await reportMutation.mutateAsync({
        requestId: target.id,
        payload: { reason, details },
      });
      reportSheetRef.current?.dismiss();
      showMessage({
        type: "success",
        title: "Denúncia enviada",
        message: "Obrigado pelo cuidado com a comunidade. O pedido foi ocultado para você.",
        primaryButton: {
          label: "Entendi",
          onPress: () => messageSheetRef.current?.dismiss(),
        },
      });
    } catch {
      reportSheetRef.current?.dismiss();
      showMessage({
        type: "error",
        title: "Erro",
        message: "Não foi possível enviar a denúncia agora.",
        primaryButton: {
          label: "Entendi",
          onPress: () => messageSheetRef.current?.dismiss(),
        },
      });
    }
  }

  const listHeader = (
    <View style={{ gap: theme.spacing.sm }}>
      <View style={styles.quoteWrapper}>
        <View style={styles.quoteBadge}>
          <BookOpen size={13} color={theme.colors.reflection} />
          <Text style={styles.quoteBadgeText}>Inspiração na prece</Text>
        </View>
        <View style={styles.quoteCard}>
          <Text style={styles.quoteText}>"{quote.text}"</Text>
          <Text style={styles.quoteSource}>{quote.source}</Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtersScroll}
      >
        {CATEGORIES.map((cat) => {
          const active = category === cat.key;
          return (
            <TouchableOpacity
              key={cat.key}
              style={[styles.filterChip, active && styles.filterChipActive]}
              onPress={() => setCategory(cat.key)}
              activeOpacity={0.75}
            >
              <Text
                style={[
                  styles.filterChipText,
                  active && styles.filterChipTextActive,
                ]}
              >
                {cat.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.sortRow}>
        <Text style={styles.requestMeta}>Ordenar mural:</Text>
        <View style={styles.sortToggleGroup}>
          <TouchableOpacity
            style={[
              styles.sortPill,
              sort === "aguardando" && styles.sortPillActive,
            ]}
            onPress={() => setSort("aguardando")}
            activeOpacity={0.75}
          >
            <Text
              style={[
                styles.sortPillText,
                sort === "aguardando" && styles.sortPillTextActive,
              ]}
            >
              Aguardando preces
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.sortPill, sort === "recentes" && styles.sortPillActive]}
            onPress={() => setSort("recentes")}
            activeOpacity={0.75}
          >
            <Text
              style={[
                styles.sortPillText,
                sort === "recentes" && styles.sortPillTextActive,
              ]}
            >
              Recentes
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={listHeader}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={isManualRefreshing}
        onRefresh={handleRefresh}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.4}
        renderItem={({ item }) => (
          <PrayerRequestCard
            item={item}
            onPressVibrate={handleOpenVibrate}
            onPressMore={handleOpenMore}
          />
        )}
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.emptyContainer}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Sparkles size={32} color={theme.colors.primary} />
              <Text style={styles.emptyTitle}>Nenhum pedido nesta categoria</Text>
              <Text style={styles.emptySubtitle}>
                Seja o primeiro a compartilhar uma intenção ou selecione outra categoria acima.
              </Text>
            </View>
          )
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <ActivityIndicator
              size="small"
              color={theme.colors.primary}
              style={{ marginVertical: theme.spacing.md }}
            />
          ) : null
        }
      />

      <VibrateActionBottomSheet
        ref={vibrateSheetRef}
        request={selectedRequest}
        isVibrating={vibrateMutation.isPending}
        isSendingSupport={supportMutation.isPending}
        onChoosePrayer={handleChoosePrayer}
        onQuickVibrate={handleQuickVibrate}
        onSendSupport={handleSendSupport}
      />

      <BottomSheetModal
        ref={optionsSheetRef}
        enableDynamicSizing={true}
        backgroundStyle={styles.bottomSheetBackground}
        handleIndicatorStyle={styles.bottomSheetHandle}
        backdropComponent={(props) => (
          <BottomSheetBackdrop
            {...props}
            disappearsOnIndex={-1}
            appearsOnIndex={0}
            opacity={0.5}
          />
        )}
      >
        <BottomSheetView
          style={[
            styles.sheetContent,
            { paddingBottom: Math.max(insets.bottom, theme.spacing.lg) + theme.spacing.sm },
          ]}
        >
          <Text style={styles.sheetTitle}>Opções do pedido</Text>

          <View style={{ gap: theme.spacing.sm }}>
            <TouchableOpacity
              style={styles.sheetSoftPrimaryButton}
              onPress={handleHideRequest}
              activeOpacity={0.75}
            >
              <EyeOff size={20} color={theme.colors.primary} />
              <Text style={styles.sheetSoftPrimaryButtonText}>Ocultar para mim</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.sheetSoftDangerButton}
              onPress={handleOpenReport}
              activeOpacity={0.75}
            >
              <Flag size={20} color={theme.colors.error} />
              <Text style={styles.sheetSoftDangerButtonText}>
                Denunciar conteúdo impróprio
              </Text>
            </TouchableOpacity>
          </View>
        </BottomSheetView>
      </BottomSheetModal>

      <ReportRequestBottomSheet
        ref={reportSheetRef}
        request={reportTarget}
        isSubmitting={reportMutation.isPending}
        onSubmitReport={handleSubmitReport}
      />

      <BottomSheetMessage
        ref={messageSheetRef}
        config={messageConfig}
        onDismiss={() => setMessageConfig(null)}
      />
    </View>
  );
}
