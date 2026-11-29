import React, { useEffect, useState } from "react";

import { ActivityIndicator, Share, Text, TouchableOpacity, View } from "react-native";

import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  Clock,
  Headphones,
  Lock,
  Pause,
  Play,
  SkipBack,
  SkipForward,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import TrackPlayer, {
  RepeatMode,
  State,
  usePlaybackState,
  useProgress,
} from "react-native-track-player";

import { ContentSheet } from "@/components/ContentSheet";
import { HeroHeader } from "@/components/HeroHeader";
import { usePodcast } from "@/hooks/queries/usePodcasts";
import { useAppTheme } from "@/hooks/useAppTheme";
import { AppStackParamList } from "@/routers/types";
import { statsApiService } from "@/services/api/statsApiService";
import { getCachedAudioUri } from "@/services/audio/audioCacheService";
import { ensureTrackPlayerReady } from "@/services/audio/trackPlayerService";
import { useAuth, useIsPremium } from "@/stores/authStore";
import { usePodcastPlayerStore } from "@/stores/podcastPlayerStore";
import { sharePodcast } from "@/utils/sharing";

import { createStyles } from "./styles";

type NavigationProp = NativeStackNavigationProp<AppStackParamList>;

export function PodcastPlayerScreen() {
  const { theme } = useAppTheme();
  const styles = createStyles(theme);
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp<AppStackParamList, "PodcastPlayer">>();
  const { id } = route.params;
  const { user } = useAuth();
  const hasLogged = React.useRef(false);

  // --- ESTADO GLOBAL: podcast em memória (vindo da listagem) ---
  // Evita re-fetch do Firestore quando os dados já estão disponíveis.
  const cachedPodcast = usePodcastPlayerStore((s) => s.currentPodcast);

  // Só aciona o fetch se não temos o objeto em memória OU se o id não bate
  const shouldFetch = !cachedPodcast || cachedPodcast.id !== id;
  const { data: fetchedPodcast, isLoading } = usePodcast(shouldFetch ? id : "");

  // Resolve a fonte do podcast: store (instantâneo) > fetch (fallback)
  const podcast = shouldFetch ? fetchedPodcast : cachedPodcast;
  const isPremiumUser = useIsPremium();
  const isLocked = Boolean(podcast?.isPremium) && !isPremiumUser;

  // --- CACHE LOCAL DE ÁUDIO (FileSystem) ---
  const [localAudioUri, setLocalAudioUri] = useState<string | null>(null);

  useEffect(() => {
    async function fetchLocalAudio() {
      if (isLocked) return;
      if (podcast?.audioUrl) {
        try {
          const uri = await getCachedAudioUri(podcast.audioUrl);
          setLocalAudioUri(uri);
        } catch (error) {
          console.error("[PodcastPlayer] Falha ao obter URI de áudio em cache:", error);
          setLocalAudioUri(podcast.audioUrl); // fallback para URL remota
        }
      }
    }
    fetchLocalAudio();
  }, [podcast?.audioUrl, isLocked]);

  // --- ESTADO DO TRACK PLAYER ---
  const { position, duration } = useProgress(500);
  const [isPlaying, setPlaying] = useState(false);

  // Preserva a última duração conhecida para evitar loading após fim do áudio.
  const lastKnownDuration = React.useRef<number>(0);
  React.useEffect(() => {
    if (duration > 0) lastKnownDuration.current = duration;
  }, [duration]);

  // isReady: true quando temos duração (atual ou cacheada) ou o player já toca
  const isReady = duration > 0 || lastKnownDuration.current > 0 || isPlaying;

  const playbackState = usePlaybackState();

  // Ref para evitar loop: resetar apenas uma vez por reprodução
  const hasResetOnEnd = React.useRef(false);

  // --- DETECÇÃO DE FIM VIA useProgress (cross-platform garantido) ---
  // É a única fonte verdadeiramente confiável em iOS e Android.
  // State.Ended e PlaybackQueueEnded são inconsistentes no Android (ExoPlayer).
  useEffect(() => {
    const effectiveDuration = duration > 0 ? duration : lastKnownDuration.current;
    if (
      effectiveDuration > 0 &&
      position > 0 &&
      position >= effectiveDuration - 0.8 && // margem de 800ms antes do fim exato
      !hasResetOnEnd.current
    ) {
      hasResetOnEnd.current = true;
      setPlaying(false);
      TrackPlayer.pause()
        .catch(() => {})
        .finally(() => {
          TrackPlayer.seekTo(0).catch(() => {});
        });
    } else if (position > 0 && position < effectiveDuration - 1) {
      hasResetOnEnd.current = false;
    }
  }, [position, duration]);

  // Sincroniza Play/Pause e estados externos (hardware, notificação)
  useEffect(() => {
    if (playbackState.state === State.Playing && !isPlaying && !hasResetOnEnd.current) {
      setPlaying(true);
    } else if (
      (playbackState.state === State.Paused || playbackState.state === State.Stopped) &&
      isPlaying
    ) {
      setPlaying(false);
    }
  }, [playbackState.state]);

  // --- SETUP E CARREGAMENTO DO ÁUDIO ---
  useEffect(() => {
    let isActive = true;

    async function setupAndLoad() {
      if (isLocked) return;
      if (localAudioUri && podcast) {
        try {
          await ensureTrackPlayerReady();
          // Reset completo para garantir que o áudio inicie sempre do zero
          await TrackPlayer.reset();

          if (!isActive) return;
          // Aguarda 200ms para maior estabilidade no iOS
          await new Promise((resolve) => setTimeout(resolve, 200));
          if (!isActive) return;

          await TrackPlayer.add({
            id: podcast.id,
            url: localAudioUri,
            title: podcast.title,
            artist: podcast.author,
            artwork: podcast.imageUrl,
          });

          if (!isActive) return;
          await TrackPlayer.setVolume(1.0);
          if (!isActive) return;
          await TrackPlayer.setRepeatMode(RepeatMode.Off);
          if (!isActive) return;

          await TrackPlayer.play();
          setPlaying(true);
        } catch (err) {
          console.error(
            "[PodcastPlayer] Erro crítico ao carregar/iniciar o player:",
            err
          );
        }
      }
    }

    setupAndLoad();

    return () => {
      isActive = false;
      setPlaying(false);
      TrackPlayer.reset().catch(() => {});
    };
  }, [localAudioUri, podcast?.id, isLocked]);

  // --- LOG DE USO (analytics) ---
  useEffect(() => {
    if (isPlaying && podcast && !hasLogged.current) {
      statsApiService.logEvent({
        eventName: "podcast_play",
        category: "podcast",
        label: podcast.title,
        id: podcast.id,
        podcastId: podcast.id,
        title: podcast.title,
      });
      hasLogged.current = true;
    }
  }, [isPlaying, podcast, user]);

  // --- HANDLERS ---
  function handleGoBack() {
    navigation.goBack();
  }

  async function handleShare() {
    if (!podcast) return;
    try {
      await sharePodcast(podcast);
    } catch (error) {
      console.error("Erro ao compartilhar podcast:", error);
    }
  }

  const togglePlayPause = async () => {
    await ensureTrackPlayerReady();
    if (isPlaying) {
      await TrackPlayer.pause();
      setPlaying(false);
    } else {
      await TrackPlayer.play();
      setPlaying(true);
    }
  };

  async function handleSeekForward() {
    if (!isReady) return;
    const effectiveDuration = duration > 0 ? duration : lastKnownDuration.current;
    const newTime = position + 15;
    await TrackPlayer.seekTo(Math.min(newTime, Math.max(0, effectiveDuration - 1.5)));
  }

  async function handleSeekBackward() {
    if (!isReady) return;
    const newTime = position - 15;
    await TrackPlayer.seekTo(Math.max(0, newTime));
  }

  function formatTime(seconds: number) {
    if (isNaN(seconds) || seconds < 0) return "0:00";
    const totalSeconds = Math.floor(seconds);
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }

  // --- ESTADOS DE CARREGAMENTO E BLOQUEIO ---
  if ((isLoading && shouldFetch) || !podcast) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (isLocked) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.loadingContainer}>
          <Lock size={40} color={theme.colors.warning} />
          <Text
            style={[
              styles.sectionTitle,
              { marginTop: theme.spacing.md, textAlign: "center" },
            ]}
          >
            Episódio exclusivo Premium
          </Text>
          <Text
            style={[
              styles.descriptionText,
              {
                textAlign: "center",
                paddingHorizontal: theme.spacing.lg,
                marginBottom: theme.spacing.lg,
              },
            ]}
          >
            Este podcast faz parte do acervo exclusivo para assinantes Premium.
          </Text>
          <TouchableOpacity
            onPress={handleGoBack}
            activeOpacity={0.8}
            style={{
              backgroundColor: theme.colors.primary,
              paddingHorizontal: theme.spacing.lg,
              paddingVertical: theme.spacing.sm,
              borderRadius: theme.radius.sm,
            }}
          >
            <Text style={{ ...theme.text("sm", "bold", theme.colors.onPrimary) }}>
              Voltar
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const effectiveDuration = duration > 0 ? duration : lastKnownDuration.current;

  return (
    <View style={styles.safeArea}>
      <HeroHeader
        imageUrl={podcast.imageUrl}
        title={podcast.title}
        subtitle={podcast.author}
        onBack={handleGoBack}
        onShare={handleShare}
      />

      <ContentSheet contentContainerStyle={styles.contentSheetScroll}>
        {/* Descrição */}
        <View style={styles.descriptionSection}>
          <Text style={styles.sectionTitle}>Sobre este Episódio</Text>

          {/* Metadados leves */}
          <View style={styles.metadataRow}>
            <View style={styles.metadataItem}>
              <Clock size={12} color={theme.colors.muted} />
              <Text style={styles.metadataText}>{formatTime(effectiveDuration)}</Text>
            </View>
            <Text style={styles.metadataSeparator}>•</Text>
            <View style={styles.metadataItem}>
              <Headphones size={12} color={theme.colors.muted} />
              <Text style={styles.metadataText}>Podcast</Text>
            </View>
          </View>

          <Text style={styles.descriptionText}>
            {podcast.description || "Sem descrição disponível."}
          </Text>
        </View>

        {/* Player de Áudio */}
        <View style={styles.playerContainer}>
          {/* Barra de Progresso Real */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBarBackground}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${duration > 0 ? (position / duration) * 100 : 0}%`,
                  },
                ]}
              />
            </View>
            <View style={styles.timeRow}>
              <Text style={styles.timeText}>{formatTime(position)}</Text>
              <Text style={styles.timeText}>{formatTime(effectiveDuration)}</Text>
            </View>
          </View>

          {/* Controles de Áudio */}
          <View style={styles.controlsContainer}>
            <TouchableOpacity
              style={styles.secondaryControl}
              onPress={handleSeekBackward}
              activeOpacity={0.7}
            >
              <SkipBack size={24} color={theme.colors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.playButton}
              onPress={togglePlayPause}
              activeOpacity={0.8}
              disabled={isLoading}
            >
              {isPlaying ? (
                <Pause
                  size={26}
                  color={theme.colors.background}
                  fill={theme.colors.background}
                />
              ) : !isReady ? (
                <ActivityIndicator size="small" color={theme.colors.background} />
              ) : (
                <Play
                  size={26}
                  color={theme.colors.background}
                  fill={theme.colors.background}
                />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryControl}
              onPress={handleSeekForward}
              activeOpacity={0.7}
            >
              <SkipForward size={24} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>
      </ContentSheet>
    </View>
  );
}

export default PodcastPlayerScreen;
