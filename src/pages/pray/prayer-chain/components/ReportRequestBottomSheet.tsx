import React, { forwardRef, useMemo, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetTextInput,
} from "@gorhom/bottom-sheet";
import { AlertTriangle } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/Button";
import { useAppTheme } from "@/hooks/useAppTheme";
import { PrayerRequestItem } from "@/types/prayerChain";
import { createStyles } from "../styles";

interface ReportRequestBottomSheetProps {
  request: PrayerRequestItem | null;
  isSubmitting: boolean;
  onSubmitReport: (
    request: PrayerRequestItem,
    reason: string,
    details?: string
  ) => Promise<void>;
}

const REPORT_REASONS = [
  "Conteúdo ofensivo ou desrespeitoso",
  "Spam, links ou divulgação comercial",
  "Pedido de ajuda financeira / Pix",
  "Outro motivo incompatível",
];

export const ReportRequestBottomSheet = forwardRef<
  BottomSheetModal,
  ReportRequestBottomSheetProps
>(function ReportRequestBottomSheet({ request, isSubmitting, onSubmitReport }, ref) {
  const { theme } = useAppTheme();
  const insets = useSafeAreaInsets();
  const styles = createStyles(theme);
  const snapPoints = useMemo(() => ["75%"], []);

  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [details, setDetails] = useState("");

  async function handleConfirm() {
    if (!request || !selectedReason) return;
    await onSubmitReport(request, selectedReason, details.trim() || undefined);
    setSelectedReason(null);
    setDetails("");
  }

  return (
    <BottomSheetModal
      ref={ref}
      snapPoints={snapPoints}
      enableDynamicSizing={false}
      onDismiss={() => {
        setSelectedReason(null);
        setDetails("");
      }}
      backgroundStyle={{ backgroundColor: theme.colors.background }}
      handleIndicatorStyle={{ backgroundColor: theme.colors.muted }}
      backdropComponent={(props) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
          opacity={0.5}
        />
      )}
    >
      <BottomSheetScrollView
        contentContainerStyle={[
          styles.sheetContent,
          { paddingBottom: Math.max(insets.bottom, theme.spacing.lg) + theme.spacing.md },
        ]}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: theme.spacing.sm }}>
          <AlertTriangle size={20} color={theme.colors.warning} />
          <Text style={styles.sheetTitle}>Denunciar pedido</Text>
        </View>

        <Text style={styles.sheetSubtitle}>
          Este pedido será ocultado para você imediatamente e enviado à moderação para cuidado com a comunidade.
        </Text>

        <View style={{ gap: theme.spacing.xs }}>
          {REPORT_REASONS.map((reason) => {
            const active = selectedReason === reason;
            return (
              <TouchableOpacity
                key={reason}
                style={[styles.sheetOptionRow, active && styles.sheetOptionRowSelected]}
                onPress={() => setSelectedReason(reason)}
                activeOpacity={0.75}
              >
                <Text style={styles.sheetOptionText}>{reason}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <BottomSheetTextInput
          style={[styles.textInput, styles.textArea]}
          placeholder="Observações adicionais (opcional)"
          placeholderTextColor={theme.colors.muted}
          multiline
          maxLength={300}
          value={details}
          onChangeText={setDetails}
        />

        <Button
          title="Enviar denúncia e ocultar"
          variant="danger"
          disabled={!selectedReason || isSubmitting}
          loading={isSubmitting}
          onPress={handleConfirm}
          fullWidth
        />
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
});
