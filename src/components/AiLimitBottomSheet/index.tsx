import React, { forwardRef } from "react";

import { Text, TouchableOpacity, View } from "react-native";

import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { CheckCircle2, Sparkles } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAppTheme } from "@/hooks/useAppTheme";

import { createStyles } from "./styles";

interface AiLimitBottomSheetProps {
  assistantName: string;
  reason?: string;
  onUpgradePress: () => void;
  onClose?: () => void;
}

const AI_PREMIUM_BENEFITS = [
  "Conversas ilimitadas com o Guia Espiritual e o Sr. Allan",
  "Histórico completo de conversas salvo e sincronizado na nuvem",
  "Acesso a todas as séries exclusivas, apostilas, podcasts e meditações",
];

export const AiLimitBottomSheet = forwardRef<
  BottomSheetModal,
  AiLimitBottomSheetProps
>(({ assistantName, reason, onUpgradePress, onClose }, ref) => {
  const { theme } = useAppTheme();
  const insets = useSafeAreaInsets();
  const styles = createStyles(theme);

  function dismissSheet() {
    if (ref && typeof ref !== "function" && ref.current) {
      ref.current.dismiss();
    }
    onClose?.();
  }

  function handleUpgrade() {
    if (ref && typeof ref !== "function" && ref.current) {
      ref.current.dismiss();
    }
    onUpgradePress();
  }

  function renderBackdrop(props: any) {
    return (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.5}
      />
    );
  }

  return (
    <BottomSheetModal
      ref={ref}
      enableDynamicSizing
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      backgroundStyle={styles.bottomSheetBackground}
      handleIndicatorStyle={styles.handleIndicator}
    >
      <BottomSheetView
        style={[
          styles.container,
          { paddingBottom: theme.spacing.lg + insets.bottom },
        ]}
      >
        <View style={styles.iconContainer}>
          <Sparkles size={28} color={theme.colors.primary} />
        </View>

        <Text style={styles.title}>Limite diário atingido</Text>

        <Text style={styles.description}>
          {reason ||
            `Você utilizou as 5 mensagens gratuitas de hoje com ${assistantName}. Seu saldo diário renova automaticamente amanhã.`}
        </Text>

        <View style={styles.benefitsCard}>
          {AI_PREMIUM_BENEFITS.map((item, idx) => (
            <View key={`ai_benefit_${idx}`} style={styles.benefitRow}>
              <CheckCircle2 size={18} color={theme.colors.primary} />
              <Text style={styles.benefitText}>{item}</Text>
            </View>
          ))}
        </View>

        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleUpgrade}
            activeOpacity={0.8}
          >
            <Text style={styles.primaryButtonText}>Conhecer o Premium</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={dismissSheet}
            activeOpacity={0.75}
          >
            <Text style={styles.secondaryButtonText}>Voltar amanhã</Text>
          </TouchableOpacity>
        </View>
      </BottomSheetView>
    </BottomSheetModal>
  );
});
