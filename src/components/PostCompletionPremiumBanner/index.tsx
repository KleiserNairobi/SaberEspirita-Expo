import React from "react";

import { StyleProp, Text, TouchableOpacity, View, ViewStyle } from "react-native";

import { Crown } from "lucide-react-native";

import { useSubscription } from "@/contexts/SubscriptionContext";
import { useAppTheme } from "@/hooks/useAppTheme";
import { useAuthStore, useIsPremium } from "@/stores/authStore";

import { createStyles } from "./styles";

interface PostCompletionPremiumBannerProps {
  courseTitle?: string;
  style?: StyleProp<ViewStyle>;
}

export function PostCompletionPremiumBanner({
  courseTitle,
  style,
}: PostCompletionPremiumBannerProps) {
  const { theme } = useAppTheme();
  const styles = createStyles(theme);
  const isPremium = useIsPremium();
  const isGuest = useAuthStore((state) => state.isGuest);
  const user = useAuthStore((state) => state.user);
  const { openPaywall } = useSubscription();

  if (isPremium || isGuest || !user) {
    return null;
  }

  return (
    <View style={[styles.container, style]}>
      <View style={styles.headerRow}>
        <View style={styles.iconContainer}>
          <Crown size={18} color={theme.colors.warning} />
        </View>
        <Text style={styles.title}>Continue sua jornada de estudo</Text>
      </View>

      <Text style={styles.description}>
        Parabéns por concluir esta série! Que tal aprofundar sua jornada com nossas
        séries exclusivas, podcasts e IA ilimitada?
      </Text>

      <TouchableOpacity
        style={styles.ctaButton}
        onPress={() =>
          openPaywall({
            source: "course_completed",
            itemName: courseTitle,
          })
        }
        activeOpacity={0.8}
      >
        <Text style={styles.ctaButtonText}>Explorar Premium</Text>
      </TouchableOpacity>
    </View>
  );
}
