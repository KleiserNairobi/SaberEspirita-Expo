import { BottomSheetMessage } from "@/components/BottomSheetMessage";
import { BottomSheetMessageConfig } from "@/components/BottomSheetMessage/types";
import { useAppTheme } from "@/hooks/useAppTheme";
import { PRAYER_CHAIN_KEYS } from "@/hooks/queries/usePrayerChain";
import { AmbientEnvironmentCard } from "@/pages/pray/components/AmbientEnvironmentCard";
import { usePrayer } from "@/pages/pray/hooks/usePrayer";
import { PrayStackParamList } from "@/routers/types";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, BookOpen, Check, Play, Sparkles } from "lucide-react-native";
import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Animated, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { createStyles } from "./styles";
import { useAmbientPlayerStore } from "@/stores/ambientPlayerStore";
import { useVibrationNotebookStore } from "@/stores/vibrationNotebookStore";
import { prayerApiService } from "@/services/api/prayerApiService";
import { prayerChainApiService } from "@/services/api/prayerChainApiService";
import { statsApiService } from "@/services/api/statsApiService";
import { useAmbientAudios } from "@/pages/pray/hooks/useAmbientAudios";
import { IPrayer } from "@/types/prayer";
import { getFooterVerticalPadding } from "@/utils/layout";

type NavigationProp = NativeStackNavigationProp<PrayStackParamList, "PrayerPrep">;
type RouteParam = RouteProp<PrayStackParamList, "PrayerPrep">;

export function PrayerPrepScreen() {
  const { theme } = useAppTheme();
  const styles = createStyles(theme);
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp<PrayStackParamList, "PrayerPrep">>();
  const { id, vibrationTarget } = route.params || {};
  const queryClient = useQueryClient();
  const { data: prayer, isLoading } = usePrayer(id ?? "");
  const [isCompletingVibration, setIsCompletingVibration] = useState(false);
  const [isLoadingGuidedPrayer, setIsLoadingGuidedPrayer] = useState(false);
  const messageSheetRef = useRef<BottomSheetModal>(null);
  const [messageConfig, setMessageConfig] = useState<BottomSheetMessageConfig | null>(null);

  function showMessage(config: BottomSheetMessageConfig) {
    setMessageConfig(config);
    setTimeout(() => messageSheetRef.current?.present(), 100);
  }
  const { isDownloading, currentTrack, currentAudioId, setPlaying, setCurrentTrack } = useAmbientPlayerStore();
  const { data: audios } = useAmbientAudios();

  // Extermina o som caso o usuário desista na Preparação e volte pra Home/Lista
  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", (e) => {
      if (e.data.action.type === "GO_BACK" || e.data.action.type === "POP") {
        setPlaying(false);
        setCurrentTrack(null, null); // Limpa trilha e ID de seleção
      }
    });
    return unsubscribe;
  }, [navigation, setPlaying, setCurrentTrack]);

  // ANIMAÇÕES NATIVAS
  const enterAnim = React.useRef(new Animated.Value(0)).current;
  const pulseAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    // 1. Entrada suave de baixo para cima
    Animated.timing(enterAnim, {
      toValue: 1,
      duration: 1000,
      delay: 100,
      useNativeDriver: true,
    }).start();

    // 2. Anéis Pulsando Lento (respiração)
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 3500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 3500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [enterAnim, pulseAnim]);

  // Interpolações da Aura
  const ringOuterStyle = {
    opacity: pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.1, 0.4] }),
    transform: [
      { scale: pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1.15] }) },
    ],
  };
  const ringMiddleStyle = {
    opacity: pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.2, 0.6] }),
    transform: [
      { scale: pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1.1] }) },
    ],
  };
  const ringInnerStyle = {
    opacity: pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0.9] }),
    transform: [
      { scale: pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.05] }) },
    ],
  };

  // Interpolação de entrada (Fade-in e Slide-up)
  const contentStyle = {
    opacity: enterAnim,
    transform: [
      {
        translateY: enterAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [30, 0],
        }),
      },
    ],
  };

  function handleStartPrayer() {
    // Se tem um áudio selecionado (ID presente), mas ainda não tem trilha local (URL ausente)
    // e está baixando, não permitimos avançar para não quebrar a imersão na próxima tela.
    if (currentAudioId && !currentTrack && isDownloading) {
      return;
    }

    setPlaying(true); // Auto-Play garantido e forçado se houvesse track 

    if (currentAudioId && currentTrack) {
      const activeAudio = audios?.find(a => a.id === currentAudioId);
      if (activeAudio) {
        statsApiService.logEvent({
          eventName: "ambient_play",
          category: "audio",
          label: activeAudio.title,
        });
      }
    }

    navigation.navigate("Prayer", {
      id: id!,
      vibrationTarget,
    });
  }

  function mapTargetCategoryToMoment(category?: string): string {
    switch (category) {
      case "SAUDE":
        return "POR-CURA";
      case "PAZ":
        return "POR-PAZ";
      case "ANIMO":
        return "POR-ANIMO";
      case "GRATIDAO":
        return "POR-GRATIDAO";
      default:
        return "POR-ALGUEM";
    }
  }

  async function handleFinishVibrationOnly() {
    if (!vibrationTarget || isCompletingVibration) return;
    setIsCompletingVibration(true);
    try {
      if (vibrationTarget.requestId) {
        await prayerChainApiService.vibrate(vibrationTarget.requestId);
        await queryClient.invalidateQueries({ queryKey: PRAYER_CHAIN_KEYS.all });
      }
      if (vibrationTarget.notebookIds?.length) {
        await useVibrationNotebookStore
          .getState()
          .vibrateAllToday(vibrationTarget.notebookIds);
      }
      setPlaying(false);
      setCurrentTrack(null, null);
      showMessage({
        type: "success",
        title: "Vibração concluída",
        message: `Suas vibrações de paz e amparo por ${vibrationTarget.name} foram registradas.`,
        primaryButton: {
          label: "Amém",
          onPress: () => {
            messageSheetRef.current?.dismiss();
            navigation.goBack();
          },
        },
      });
    } catch (error: any) {
      showMessage({
        type: "warning",
        title: "Aviso",
        message:
          error?.response?.data?.message ||
          "Não foi possível concluir a vibração neste momento.",
        primaryButton: {
          label: "Entendi",
          onPress: () => messageSheetRef.current?.dismiss(),
        },
      });
    } finally {
      setIsCompletingVibration(false);
    }
  }

  async function handleOpenGuidedPrayer() {
    if (currentAudioId && !currentTrack && isDownloading) {
      return;
    }
    setIsLoadingGuidedPrayer(true);
    try {
      const targetMoment = mapTargetCategoryToMoment(vibrationTarget?.category);
      const cached = queryClient.getQueryData<IPrayer[]>([
        "prayers",
        "allWithCategories",
        "v2",
      ]);
      const allPrayers =
        cached && cached.length > 0 ? cached : await prayerApiService.getPrayers();

      const chosen =
        allPrayers.find(
          (p) => p.categories?.includes(targetMoment) || p.categories?.includes("POR-ALGUEM")
        ) ?? allPrayers[0];

      if (!chosen) {
        showMessage({
          type: "info",
          title: "Acervo indisponível",
          message:
            "Não encontramos uma prece guiada no momento. Você pode concluir a vibração diretamente.",
          primaryButton: {
            label: "Entendi",
            onPress: () => messageSheetRef.current?.dismiss(),
          },
        });
        return;
      }

      setPlaying(true);
      if (currentAudioId && currentTrack) {
        const activeAudio = audios?.find((a) => a.id === currentAudioId);
        if (activeAudio) {
          statsApiService.logEvent({
            eventName: "ambient_play",
            category: "audio",
            label: activeAudio.title,
          });
        }
      }

      navigation.navigate("Prayer", {
        id: chosen.id,
        vibrationTarget,
      });
    } catch {
      showMessage({
        type: "error",
        title: "Erro de conexão",
        message: "Não foi possível carregar uma prece do acervo agora.",
        primaryButton: {
          label: "Entendi",
          onPress: () => messageSheetRef.current?.dismiss(),
        },
      });
    } finally {
      setIsLoadingGuidedPrayer(false);
    }
  }

  const isVibrationOnlyMode = Boolean(vibrationTarget) && !id;

  if (!isVibrationOnlyMode && isLoading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={theme.colors.primary} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  if (!isVibrationOnlyMode && !prayer) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.title, { marginBottom: 16 }]}>Oração não encontrada</Text>
          <TouchableOpacity
            style={[styles.backButton, { width: "auto", paddingHorizontal: 20 }]}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Text style={{ color: theme.colors.primary, fontWeight: "600" }}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={[styles.safeArea, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          {/* Botão Voltar */}
          <View style={styles.headerSide}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <ArrowLeft size={20} color={theme.colors.primary} />
            </TouchableOpacity>
          </View>

          {/* Ícone Central com Anéis Animados */}
          <View style={styles.iconRingsContainer}>
            <Animated.View style={[styles.ringOuter, ringOuterStyle]} />
            <Animated.View style={[styles.ringMiddle, ringMiddleStyle]} />
            <Animated.View style={[styles.ringInner, ringInnerStyle]} />
            <View style={styles.iconLargeContainer}>
              <Sparkles size={40} color={theme.colors.background} />
            </View>
          </View>

          {/* Espaço para Equilíbrio */}
          <View style={styles.headerSide} />
        </View>
      </View>

      <Animated.ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        style={contentStyle}
      >
        <View style={styles.messageContainer}>
          <Text style={styles.title}>
            {isVibrationOnlyMode
              ? "Momento de Vibração"
              : prayer?.title || "Preparação para a Prece"}
          </Text>
          <Text style={styles.subtitle}>
            {`Aquiete o coração e respire fundo. Se desejar,\n escolha uma melodia para elevar sua prece.`}
          </Text>
        </View>

        {vibrationTarget ? (
          <View style={styles.vibrationTargetWrapper}>
            <View style={styles.vibrationTargetBadge}>
              <Sparkles size={13} color={theme.colors.primary} />
              <Text style={styles.vibrationTargetBadgeText}>Em vibração por</Text>
            </View>
            <View style={styles.vibrationTargetCard}>
              <Text style={styles.vibrationTargetName}>{vibrationTarget.name}</Text>
              {vibrationTarget.context ? (
                <Text style={styles.vibrationTargetContext}>
                  {vibrationTarget.context}
                </Text>
              ) : null}
            </View>
          </View>
        ) : null}

        <View style={styles.ambientContainer}>
          <AmbientEnvironmentCard variant="selector" />
        </View>
      </Animated.ScrollView>

      <View
        style={[
          styles.footerContainer,
          getFooterVerticalPadding(insets, theme.spacing.md),
        ]}
      >
        {isVibrationOnlyMode ? (
          <View style={styles.vibrationFooterStack}>
            <TouchableOpacity
              style={[
                styles.startButton,
                isCompletingVibration && { opacity: 0.6 },
              ]}
              onPress={handleFinishVibrationOnly}
              activeOpacity={0.8}
              disabled={isCompletingVibration}
            >
              {isCompletingVibration ? (
                <ActivityIndicator
                  color={theme.colors.background}
                  size="small"
                  style={{ marginRight: theme.spacing.sm }}
                />
              ) : (
                <Check size={20} color={theme.colors.background} />
              )}
              <Text style={styles.startButtonText}>
                {isCompletingVibration ? "Registrando..." : "Concluir Vibração"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.secondaryGuidedButton,
                (isLoadingGuidedPrayer || (isDownloading && currentAudioId)) && {
                  opacity: 0.6,
                },
              ]}
              onPress={handleOpenGuidedPrayer}
              activeOpacity={0.8}
              disabled={isLoadingGuidedPrayer || (isDownloading && !!currentAudioId)}
            >
              {isLoadingGuidedPrayer ? (
                <ActivityIndicator size="small" color={theme.colors.primary} />
              ) : (
                <BookOpen size={18} color={theme.colors.primary} />
              )}
              <Text style={styles.secondaryGuidedButtonText}>
                Ler uma prece guiada do acervo
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.startButton, (isDownloading && currentAudioId) && { opacity: 0.6 }]}
            onPress={handleStartPrayer}
            activeOpacity={0.8}
            disabled={isDownloading && !!currentAudioId}
          >
            {isDownloading && currentAudioId ? (
              <ActivityIndicator 
                color={theme.colors.background} 
                size="small" 
                style={{ marginRight: 10 }} 
              />
            ) : (
              <Play
                size={20}
                color={theme.colors.background}
                fill={theme.colors.background}
              />
            )}
            <Text style={styles.startButtonText}>
              {isDownloading && currentAudioId ? "Preparando Melodia..." : "Iniciar Prece"}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <BottomSheetMessage
        ref={messageSheetRef}
        config={messageConfig}
        onDismiss={() => setMessageConfig(null)}
      />
    </View>
  );
}
