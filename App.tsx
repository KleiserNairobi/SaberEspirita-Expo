import React, { useCallback, useEffect, useState } from "react";

import { InteractionManager, StyleSheet, View } from "react-native";

import { Allura_400Regular } from "@expo-google-fonts/allura";
import {
  Barlow_400Regular,
  Barlow_400Regular_Italic,
  Barlow_500Medium,
  Barlow_600SemiBold,
  Barlow_700Bold,
} from "@expo-google-fonts/barlow";
import {
  BarlowCondensed_300Light,
  BarlowCondensed_400Regular,
  BarlowCondensed_500Medium,
  BarlowCondensed_600SemiBold,
  BarlowCondensed_700Bold,
} from "@expo-google-fonts/barlow-condensed";
import { Baskervville_400Regular_Italic } from "@expo-google-fonts/baskervville";
import {
  Oswald_300Light,
  Oswald_400Regular,
  Oswald_500Medium,
  Oswald_600SemiBold,
  Oswald_700Bold,
} from "@expo-google-fonts/oswald";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { HotUpdater } from "@hot-updater/react-native";
import { QueryClient } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { registerRootComponent } from "expo";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import TrackPlayer from "react-native-track-player";

import { AnimatedSplashScreen } from "./src/components/AnimatedSplashScreen";
import { UpdateModal } from "./src/components/UpdateModal";
import { SubscriptionProvider } from "./src/contexts/SubscriptionContext";
import { useAppTheme } from "./src/hooks/useAppTheme";
import { useUpdateModal } from "./src/hooks/useUpdateModal";
import { useUserActivity } from "./src/hooks/useUserActivity";
import { useVersionControl } from "./src/hooks/useVersionControl";
import { RootNavigator } from "./src/routers/RootNavigator";
import {
  playbackService,
  setupTrackPlayer,
} from "./src/services/audio/trackPlayerService";
import { queryPersister } from "./src/services/query/queryPersister";
import { useAuthStore } from "./src/stores/authStore";

// Prevenir que o splash screen seja ocultado automaticamente
SplashScreen.preventAutoHideAsync();

// React Query Cache Buster (usado para rastreamento de compatibilidade de cache em deploys OTA)
const cacheConfig = { buster: "2026-12-02-v2.0.25-rc.1" };

// Criar QueryClient fora do componente para evitar recriação
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 1000 * 60 * 5, // 5 minutos (padrão)
      gcTime: 1000 * 60 * 60 * 24, // 24 horas (padrão para garbage collection)
    },
  },
});

function useCheckUpdate(appIsReady: boolean) {
  const { versionData, loading, checkVersion } = useVersionControl();
  const { modalVisible, modalConfig, showModal, hideModal } = useUpdateModal();
  const [hasChecked, setHasChecked] = useState(false);

  useEffect(() => {
    // Só executa a verificação quando o app estiver pronto e ainda não tiver verificado
    if (appIsReady && !hasChecked && !loading && versionData) {
      const versionCheck = checkVersion();

      if (versionCheck.needUpdate) {
        showModal({
          critical: versionCheck.critical,
          maintenance: versionCheck.maintenance,
          message: versionCheck.message,
          updateUrl: versionCheck.updateUrl,
        });
      }

      setHasChecked(true);
    }
  }, [appIsReady, hasChecked, loading, versionData, checkVersion, showModal]);

  return {
    modalVisible,
    modalConfig,
    hideModal,
  };
}

function App() {
  const [showAnimatedSplash, setShowAnimatedSplash] = useState(true);
  const handleSplashFinish = useCallback(() => {
    setShowAnimatedSplash(false);
  }, []);

  const [fontsLoaded] = useFonts({
    Allura_400Regular,
    Baskervville_400Regular_Italic,
    Barlow_400Regular,
    Barlow_400Regular_Italic,
    Barlow_500Medium,
    Barlow_600SemiBold,
    Barlow_700Bold,
    BarlowCondensed_300Light,
    BarlowCondensed_400Regular,
    BarlowCondensed_500Medium,
    BarlowCondensed_600SemiBold,
    BarlowCondensed_700Bold,
    Oswald_300Light,
    Oswald_400Regular,
    Oswald_500Medium,
    Oswald_600SemiBold,
    Oswald_700Bold,
  });

  const authInitialized = useAuthStore((state) => state.initialized);
  const initializeAuth = useAuthStore((state) => state.initializeAuth);

  // Inicializa a sessão auth (PostgreSQL/MMKV) logo no primeiro instante
  useEffect(() => {
    const unsubscribe = initializeAuth();
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [initializeAuth]);

  // App está 100% pronto quando fontes estão carregadas e a sessão está inicializada
  const appIsReady = Boolean(fontsLoaded && authInitialized);

  const { modalVisible, modalConfig, hideModal } = useCheckUpdate(appIsReady);

  useEffect(() => {
    async function hideNativeSplash() {
      try {
        if (fontsLoaded) {
          // Oculta a splash nativa assim que as fontes carregam,
          // permitindo que a AnimatedSplashScreen assuma sem cortes
          await SplashScreen.hideAsync();
        }
      } catch (e: unknown) {
        console.warn("[Splash] Falha ao dispensar splash nativa:", e);
      }
    }
    hideNativeSplash();
  }, [fontsLoaded]);

  // Inicializações silenciosas em background após o app estar pronto e interativo
  useEffect(() => {
    if (appIsReady) {
      const task = InteractionManager.runAfterInteractions(() => {
        // Pré-aquecimento do player de áudio em background sem travar UI
        setupTrackPlayer().catch((err) => {
          console.warn("[Audio] Aquecimento de áudio em background:", err);
        });
      });

      return () => task.cancel();
    }
  }, [appIsReady]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View style={styles.appContainer}>
      <AppContent />
      <UpdateModal
        visible={modalVisible}
        critical={modalConfig.critical}
        maintenance={modalConfig.maintenance}
        message={modalConfig.message}
        updateUrl={modalConfig.updateUrl}
        onClose={hideModal}
      />
      {showAnimatedSplash && (
        <AnimatedSplashScreen
          isReady={appIsReady}
          onFinish={handleSplashFinish}
        />
      )}
    </View>
  );
}

function AppContent() {
  const { resolvedThemeType, theme } = useAppTheme();

  // Ativa monitoramento de atividade do usuário
  useUserActivity();

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <SafeAreaProvider>
        <BottomSheetModalProvider>
          <PersistQueryClientProvider
            client={queryClient}
            persistOptions={{
              persister: queryPersister,
              buster: cacheConfig.buster,
              maxAge: 1000 * 60 * 60 * 24 * 7,
            }}
          >
            <StatusBar
              style={resolvedThemeType === "dark" ? "light" : "dark"}
              translucent={true}
              backgroundColor="transparent"
            />
            <SubscriptionProvider>
              <RootNavigator />
            </SubscriptionProvider>
          </PersistQueryClientProvider>
        </BottomSheetModalProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  appContainer: {
    flex: 1,
  },
});

if (__DEV__) {
  require("./ReactotronConfig");
}

// Registra o serviço de áudio background na Thread Nativa do App
TrackPlayer.registerPlaybackService(() => playbackService);

// Registra o componente raiz com Expo
const WrappedApp = HotUpdater.wrap({
  baseURL:
    "https://saber-espirita-hot-updater-worker.kleiser-nairobi.workers.dev/api/check-update",
  updateStrategy: "fingerprint",
})(App);

registerRootComponent(WrappedApp);

export default WrappedApp;
