import React from "react";

import { RefreshControl, ScrollView, Text, TouchableOpacity, View } from "react-native";

import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQueryClient } from "@tanstack/react-query";
import { Bell, BookOpen, Heart } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useHasUnreadNotifications } from "@/hooks/queries/useNotifications";
import { useAppTheme } from "@/hooks/useAppTheme";
import { useResponsiveLayout } from "@/hooks/useResponsiveLayout";
import { AIChatCard } from "@/pages/pray/components/AIChatCard";
import { MoodSelector } from "@/pages/pray/components/MoodSelector";
import { PrayerChainCard } from "@/pages/pray/components/PrayerChainCard";
import { TrendingPrayers } from "@/pages/pray/components/TrendingPrayers";
import { WelcomingHero } from "@/pages/pray/components/WelcomingHero";
import { createStyles } from "@/pages/pray/styles";
import { AppStackParamList, PrayStackParamList } from "@/routers/types";
import { useAmbientPlayerStore } from "@/stores/ambientPlayerStore";
import { useAuth } from "@/stores/authStore";
import { useMoodStore } from "@/stores/moodStore";
import { usePrayerFavoritesStore } from "@/stores/prayerFavoritesStore";
import { useVibrationNotebookStore } from "@/stores/vibrationNotebookStore";

// Removed MOMENT_ICONS mapping

export default function PrayScreen() {
  const { theme } = useAppTheme();
  const { isCompact } = useResponsiveLayout();
  const isTablet = !isCompact;
  const styles = createStyles(theme);
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList & PrayStackParamList>>();
  const { user } = useAuth();
  const { data: hasUnreadNotifications = false } = useHasUnreadNotifications();
  const { currentMood, checkDayTransition } = useMoodStore();

  const { setPlaying, setCurrentTrack } = useAmbientPlayerStore();
  const { syncWithFirebase } = usePrayerFavoritesStore();

  React.useEffect(() => {
    if (user?.uid) {
      syncWithFirebase(user.uid);
      useVibrationNotebookStore.getState().syncFromServer();
    }
  }, [user?.uid, syncWithFirebase]);

  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = React.useState(false);

  const handleRefresh = React.useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["prayers"] }),
        queryClient.invalidateQueries({ queryKey: ["prayerCategories"] }),
        queryClient.invalidateQueries({ queryKey: ["trendingPrayers"] }),
        queryClient.invalidateQueries({ queryKey: ["prayer-chain"] }),
        queryClient.invalidateQueries({ queryKey: ["notificationsHasUnread"] }),
      ]);
      if (user?.uid) {
        useVibrationNotebookStore.getState().syncFromServer();
      }
    } finally {
      setRefreshing(false);
    }
  }, [queryClient, user?.uid]);

  // Checa virada de dia e desliga áudio da Oração passada ao focar na tela
  useFocusEffect(
    React.useCallback(() => {
      checkDayTransition();
      setPlaying(false);
      setCurrentTrack(null);
    }, [checkDayTransition, setPlaying, setCurrentTrack])
  );

  function handleAIChatPress() {
    const moodContext = currentMood
      ? `Estou me sentindo ${currentMood.toLowerCase()}.`
      : "";
    navigation.navigate("EmotionalChat", {
      initialMessage: `Olá. ${moodContext} Poderia me ajudar com uma oração personalizada para o meu momento?`,
      origin: "ore",
    });
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        style={styles.safeArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
      >
        {/* Header com Atalhos */}
        <View style={[styles.header, isTablet && styles.tabletHeader]}>
          <View style={styles.headerTopRow}>
            <Text style={styles.greeting}>Ore</Text>

            <View style={styles.headerActions}>
              <TouchableOpacity
                style={styles.headerAction}
                onPress={() =>
                  navigation.navigate("AllPrayers", { initialCategory: "FAVORITES" })
                }
                activeOpacity={0.7}
              >
                <Heart size={20} color={theme.colors.primary} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.headerAction}
                onPress={() => navigation.navigate("AllPrayers", {})}
                activeOpacity={0.7}
              >
                <BookOpen size={20} color={theme.colors.primary} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.headerAction}
                onPress={() => navigation.navigate("Notifications")}
                activeOpacity={0.8}
                accessibilityLabel="Abrir Notificações"
              >
                <Bell size={20} color={theme.colors.primary} />
                {hasUnreadNotifications && <View style={styles.notificationDot} />}
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.subtitle}>Você e Deus: em sintonia para o bem.</Text>
        </View>

        {/* Conteúdo Adaptativo: Duas colunas em Tablet, Coluna Única em Smartphone */}
        {isTablet ? (
          <View style={styles.tabletRow}>
            <View style={styles.tabletLeftColumn}>
              <MoodSelector style={styles.tabletFirstCard} />
              <WelcomingHero style={styles.tabletCard} />
              <PrayerChainCard style={styles.tabletCard} />
              <AIChatCard onPress={handleAIChatPress} style={styles.tabletCard} />
            </View>
            <View style={styles.tabletRightColumn}>
              <TrendingPrayers
                defaultExpanded={true}
                style={styles.tabletTrendingContainer}
              />
            </View>
          </View>
        ) : (
          <>
            {/* Fluxo de Acolhimento Smartphone: Identificação -> Sugestão -> Assistência */}
            <MoodSelector />
            <WelcomingHero />
            <PrayerChainCard />
            <AIChatCard onPress={handleAIChatPress} />
            <TrendingPrayers />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
