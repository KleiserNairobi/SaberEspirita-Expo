import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Info } from "lucide-react-native";

import { useAppTheme } from "@/hooks/useAppTheme";

interface ChatLimitIndicatorProps {
  remainingToday: number;
  dailyLimit?: number;
  isUnlimited?: boolean;
  requiresAuth?: boolean;
}

export function ChatLimitIndicator({
  remainingToday,
  dailyLimit = 5,
  isUnlimited = false,
  requiresAuth = false,
}: ChatLimitIndicatorProps) {
  const { theme } = useAppTheme();

  let label: string;
  if (requiresAuth) {
    label = `Entre ou crie sua conta gratuita para ter ${dailyLimit} mensagens/dia`;
  } else if (isUnlimited) {
    label = "Mensagens ilimitadas";
  } else if (remainingToday <= 0) {
    label = `Limite diário atingido (0 de ${dailyLimit} restantes hoje)`;
  } else if (remainingToday === 1) {
    label = `1 de ${dailyLimit} mensagens restantes hoje`;
  } else {
    label = `${remainingToday} de ${dailyLimit} mensagens restantes hoje`;
  }

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: theme.spacing.md,
          paddingBottom: theme.spacing.xs,
          gap: theme.spacing.xs,
        },
      ]}
    >
      <Info size={16} color={theme.colors.textSecondary} />
      <Text
        style={{
          ...theme.text("xs", "regular", theme.colors.textSecondary),
        }}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
  },
});
