import React, { useRef, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArrowLeft, Plus } from "lucide-react-native";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { BottomSheetMessage } from "@/components/BottomSheetMessage";
import { BottomSheetMessageConfig } from "@/components/BottomSheetMessage/types";
import { useAppTheme } from "@/hooks/useAppTheme";
import { useAuthStore } from "@/stores/authStore";
import { PrayStackParamList } from "@/routers/types";
import { CommunityTab } from "./components/CommunityTab";
import { NotebookTab } from "./components/NotebookTab";
import { MyPrayersTab } from "./components/MyPrayersTab";
import { createStyles } from "./styles";

type TabKey = "comunidade" | "caderno" | "minhas";

const TABS: Array<{ key: TabKey; label: string }> = [
  { key: "comunidade", label: "Comunidade" },
  { key: "caderno", label: "Meu Caderno" },
  { key: "minhas", label: "Minhas Preces" },
];

export function PrayerChainScreen() {
  const { theme } = useAppTheme();
  const styles = createStyles(theme);
  const navigation = useNavigation<NativeStackNavigationProp<PrayStackParamList>>();
  const route = useRoute<RouteProp<PrayStackParamList, "PrayerChain">>();
  const user = useAuthStore((s) => s.user);

  const [activeTab, setActiveTab] = useState<TabKey>(
    route.params?.initialTab ?? "comunidade"
  );
  const messageSheetRef = useRef<BottomSheetModal>(null);
  const [messageConfig, setMessageConfig] = useState<BottomSheetMessageConfig | null>(null);

  function handlePressCreate() {
    if (!user) {
      setMessageConfig({
        type: "info",
        title: "Acesse sua conta",
        message: "Para publicar um pedido na Corrente de Preces, entre na sua conta na aba Conta.",
        primaryButton: {
          label: "Entendi",
          onPress: () => messageSheetRef.current?.dismiss(),
        },
      });
      setTimeout(() => messageSheetRef.current?.present(), 100);
      return;
    }
    navigation.navigate("CreatePrayerRequest");
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
          accessibilityLabel="Voltar"
        >
          <ArrowLeft size={20} color={theme.colors.primary} />
        </TouchableOpacity>

        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>Corrente de Preces</Text>
          <Text style={styles.headerSubtitle}>Prece, caridade e sintonia</Text>
        </View>

        <TouchableOpacity
          style={styles.newButton}
          onPress={handlePressCreate}
          activeOpacity={0.8}
        >
          <Plus size={14} color={theme.colors.onPrimary} />
          <Text style={styles.newButtonText}>Pedir</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabBar}>
        {TABS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tabItem, active && styles.tabItemActive]}
              onPress={() => setActiveTab(tab.key)}
              activeOpacity={0.75}
            >
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {activeTab === "comunidade" && <CommunityTab />}
      {activeTab === "caderno" && <NotebookTab />}
      {activeTab === "minhas" && <MyPrayersTab />}

      <BottomSheetMessage
        ref={messageSheetRef}
        config={messageConfig}
        onDismiss={() => setMessageConfig(null)}
      />
    </SafeAreaView>
  );
}
