import React from "react";
import { StyleProp, Text, TouchableOpacity, View, ViewStyle } from "react-native";
import { ArrowRight, BookHeart, Flame, Users } from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { useAppTheme } from "@/hooks/useAppTheme";
import { usePrayerChainSummary } from "@/hooks/queries/usePrayerChain";
import { useVibrationNotebookStore } from "@/stores/vibrationNotebookStore";
import { PrayStackParamList } from "@/routers/types";
import { createStyles } from "./styles";

interface PrayerChainCardProps {
  style?: StyleProp<ViewStyle>;
}

export function PrayerChainCard({ style }: PrayerChainCardProps) {
  const { theme } = useAppTheme();
  const styles = createStyles(theme);
  const navigation = useNavigation<NativeStackNavigationProp<PrayStackParamList>>();

  const { data: summary } = usePrayerChainSummary();
  const notebookItems = useVibrationNotebookStore((s) => s.items);

  const waitingCount = summary?.waitingRequestsCount ?? 0;
  const activeNotebookCount = notebookItems.filter((i) => i.isActive !== false).length;

  return (
    <TouchableOpacity
      style={[styles.wrapper, style]}
      onPress={() => navigation.navigate("PrayerChain", { initialTab: "comunidade" })}
      activeOpacity={0.8}
    >
      <View style={styles.floatingBadge}>
        <Users size={14} color={theme.colors.primary} />
        <Text style={styles.floatingBadgeText}>Comunidade</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Corrente de Preces</Text>
        </View>

        <Text style={styles.subtitle}>
          Peça orações, vibre por irmãos da comunidade e mantenha seu caderno privado de preces.
        </Text>

        <View style={styles.metricsRow}>
          <View style={styles.metricPill}>
            <Flame size={13} color={theme.colors.warning} />
            <Text style={styles.metricText}>
              {waitingCount > 0
                ? `${waitingCount} aguardando preces`
                : "Mural aberto para vibrações"}
            </Text>
          </View>

          <View style={styles.metricPill}>
            <BookHeart size={13} color={theme.colors.primary} />
            <Text style={styles.metricText}>
              {activeNotebookCount === 1
                ? "1 no seu caderno"
                : `${activeNotebookCount} no seu caderno`}
            </Text>
          </View>
        </View>

        <View style={styles.ctaRow}>
          <Text style={styles.ctaText}>Entrar na Corrente de Preces</Text>
          <ArrowRight size={16} color={theme.colors.primary} />
        </View>
      </View>
    </TouchableOpacity>
  );
}
