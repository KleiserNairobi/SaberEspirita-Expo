import React, { useCallback, useEffect, useRef, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQueryClient } from "@tanstack/react-query";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import TrackPlayer from "react-native-track-player";

import { OfflineStateCard } from "@/components/OfflineStateCard";
import { ReaderPreferencesBottomSheet } from "@/components/ReaderPreferencesBottomSheet";
import { ReadingToolbar } from "@/components/ReadingToolbar";
import { useAppTheme } from "@/hooks/useAppTheme";
import { AmbientPlayerControls } from "@/pages/pray/components/AmbientPlayerControls";
import { usePrayer } from "@/pages/pray/hooks/usePrayer";
import { createStyles } from "@/pages/pray/prayer/styles";
import { PrayStackParamList } from "@/routers/types";
import { statsApiService } from "@/services/api/statsApiService";
import { prayerChainApiService } from "@/services/api/prayerChainApiService";
import { PRAYER_CHAIN_KEYS } from "@/hooks/queries/usePrayerChain";
import { useAmbientPlayerStore } from "@/stores/ambientPlayerStore";
import { usePrayerFavoritesStore } from "@/stores/prayerFavoritesStore";
import { useReaderPreferencesStore } from "@/stores/readerPreferencesStore";
import { useVibrationNotebookStore } from "@/stores/vibrationNotebookStore";
import { sharePrayer } from "@/utils/sharing";
import { isSpeaking, speakText, stopSpeaking } from "@/utils/textToSpeech";
import { getFooterVerticalPadding } from "@/utils/layout";

export function PrayerScreen() {
  const { theme } = useAppTheme();
  const styles = createStyles(theme);
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<PrayStackParamList>>();
  const route = useRoute<RouteProp<PrayStackParamList, "Prayer">>();
  const { id, vibrationTarget } = route.params;

  const hasLogged = useRef(false);
  const [isNarrating, setIsNarrating] = useState(false);

  const {
    data: prayer,
    isLoading,
    isError,
    refetch,
    isRefetching,
  } = usePrayer(id);
  const { isFavorite, toggleFavorite } = usePrayerFavoritesStore();
  const {
    getFontSize,
    getLineHeight,
    getScreenTitleSize,
    getAuthorSize,
    getSourceSize,
  } = useReaderPreferencesStore();
  const readerPreferencesRef = useRef<BottomSheetModal>(null);

  const handleOpenPreferences = useCallback(() => {
    readerPreferencesRef.current?.present();
  }, []);
  const queryClient = useQueryClient();
  const { setPlaying, setCurrentTrack } = useAmbientPlayerStore();

  // Extermina som instantaneamente se houver regressão na pilha (Back Hardware, Seta ou Cancelamento)
  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", (e) => {
      if (e.data.action.type === "GO_BACK" || e.data.action.type === "POP") {
        setPlaying(false);
        setCurrentTrack(null, null);
        TrackPlayer.reset().catch(() => {});
        stopSpeaking();
      }
    });
    return unsubscribe;
  }, [navigation, setPlaying, setCurrentTrack]);

  // Removemos o log precipitado. O uso agora é garantido apenas perante o encerramento da prece.

  async function handleShare() {
    if (!prayer) return;

    try {
      await sharePrayer(prayer);
    } catch (error) {
      Alert.alert("Erro", "Não foi possível compartilhar a oração");
    }
  }

  async function handleNarrate() {
    if (!prayer) return;

    try {
      const speaking = await isSpeaking();

      if (speaking || isNarrating) {
        await stopSpeaking();
        setIsNarrating(false);
      } else {
        setIsNarrating(true);
        await speakText(
          `${prayer.title}. ${prayer.content}`,
          undefined,
          () => setIsNarrating(false),
          () => setIsNarrating(false)
        );
      }
    } catch (error) {
      setIsNarrating(false);
      Alert.alert("Erro", "Não foi possível narrar a oração");
    }
  }

  function handleToggleFavorite() {
    if (!prayer) return;
    toggleFavorite(prayer.id);
  }

  function handleGoBack() {
    navigation.goBack();
  }

  function handleFinishPrayer() {
    // 1. Registra com fidelidade que o usuário concluiu esta prece
    if (prayer && !hasLogged.current) {
      statsApiService.logEvent({
        eventName: "prayer_completed",
        category: "prayer",
        label: prayer.title,
        id: prayer.id,
        prayerId: prayer.id,
        title: prayer.title,
      });
      hasLogged.current = true;
      queryClient.invalidateQueries({ queryKey: ["prayers", "trending"] });
    }

    if (vibrationTarget?.requestId) {
      prayerChainApiService
        .vibrate(vibrationTarget.requestId)
        .then(() => {
          queryClient.invalidateQueries({ queryKey: PRAYER_CHAIN_KEYS.all });
        })
        .catch(() => {});
    }
    if (vibrationTarget?.notebookIds?.length) {
      const notebookStore = useVibrationNotebookStore.getState();
      notebookStore.vibrateAllToday(vibrationTarget.notebookIds, true);
      notebookStore.markNotebookPrayedToday();
    }

    // 2. Quando finalizamos e saímos, garantimos a destruição da trilha
    setPlaying(false);
    setCurrentTrack(null, null);

    if (navigation.canGoBack()) {
      const routesCount = navigation.getState()?.routes?.length ?? 0;
      if (vibrationTarget && routesCount >= 4) {
        navigation.pop(3);
      } else {
        navigation.pop(2);
      }
    } else {
      navigation.navigate("PrayHome");
    }
  }

  if (isLoading && !prayer) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <ReadingToolbar onBack={handleGoBack} showActions={false} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (isError || !prayer) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <ReadingToolbar onBack={handleGoBack} showActions={false} />
        <View style={{ flex: 1, justifyContent: "center", paddingHorizontal: 20 }}>
          <OfflineStateCard
            title="Não foi possível carregar a oração"
            description="Verifique sua conexão com a internet para ler esta prece."
            onRetry={() => refetch()}
            isRetrying={isRefetching}
          />
        </View>
      </SafeAreaView>
    );
  }

  const isFav = isFavorite(prayer.id);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* 1. Barra de Ações no Topo (Voltar à esquerda; Favoritar, Narrar, Compartilhar, Aa à direita) */}
      <ReadingToolbar
        onBack={handleGoBack}
        onShare={handleShare}
        onNarrate={handleNarrate}
        isNarrating={isNarrating}
        onPreferences={handleOpenPreferences}
        showFavorite={true}
        isFavorite={isFav}
        onFavorite={handleToggleFavorite}
      />

      <ScrollView
        style={styles.safeArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Título da Oração (Alinhado à esquerda e escalável com Aa) */}
        <View style={styles.header}>
          {vibrationTarget ? (
            <View style={styles.vibrationBanner}>
              <Text style={styles.vibrationBannerLabel}>Em vibração por</Text>
              <Text style={styles.vibrationBannerName}>{vibrationTarget.name}</Text>
            </View>
          ) : null}
          <Text
            style={[
              styles.title,
              {
                fontSize: getScreenTitleSize(),
                lineHeight: Math.round(getScreenTitleSize() * 1.25),
              },
            ]}
          >
            {prayer.title}
          </Text>
        </View>

        {/* Conteúdo */}
        <Text
          style={[
            styles.content,
            { fontSize: getFontSize(), lineHeight: getLineHeight() },
          ]}
        >
          {prayer.content}
        </Text>

        {/* Assinatura Literária ao Final (Sem travessão, com quebra de linha em Baskervville Italic escalável) */}
        {(prayer.author || prayer.source) && (
          <View style={styles.signatureContainer}>
            {prayer.author ? (
              <Text
                style={[
                  styles.signatureAuthor,
                  {
                    fontSize: getAuthorSize(),
                    lineHeight: Math.round(getAuthorSize() * 1.35),
                  },
                ]}
              >
                {prayer.author}
              </Text>
            ) : null}
            {prayer.source ? (
              <Text
                style={[
                  styles.signatureSource,
                  {
                    fontSize: getSourceSize(),
                    lineHeight: Math.round(getSourceSize() * 1.35),
                  },
                ]}
              >
                {prayer.source}
              </Text>
            ) : null}
          </View>
        )}
      </ScrollView>

      <View
        style={[
          styles.fixedFooter,
          getFooterVerticalPadding(insets, theme.spacing.md),
        ]}
      >
        <AmbientPlayerControls />

        <TouchableOpacity
          style={styles.finishButton}
          onPress={handleFinishPrayer}
          activeOpacity={0.8}
        >
          <Text style={styles.finishButtonText}>Finalizei Minha Prece</Text>
        </TouchableOpacity>
      </View>

      <ReaderPreferencesBottomSheet ref={readerPreferencesRef} />
    </SafeAreaView>
  );
}
