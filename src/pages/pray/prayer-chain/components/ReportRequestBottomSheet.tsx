import React, { forwardRef, useMemo, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetTextInput,
} from "@gorhom/bottom-sheet";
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
  const snapPoints = useMemo(() => ["85%"], []);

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
      backgroundStyle={styles.bottomSheetBackground}
      handleIndicatorStyle={styles.bottomSheetHandle}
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
        <Text style={styles.sheetTitleCentered}>Denunciar pedido</Text>

        <View style={styles.sheetWarningBox}>
          <Text style={styles.sheetWarningText}>
            Este pedido será ocultado para você imediatamente e enviado à moderação para cuidado com a comunidade.
          </Text>
        </View>

        <Text style={styles.fieldLabel}>Qual o motivo da denúncia?</Text>

        <View style={{ gap: theme.spacing.sm }}>
          {REPORT_REASONS.map((reason) => {
            const active = selectedReason === reason;
            return (
              <TouchableOpacity
                key={reason}
                style={[styles.sheetOptionRow, active && styles.sheetOptionRowSelected]}
                onPress={() => setSelectedReason(reason)}
                activeOpacity={0.75}
              >
                <Text
                  style={[
                    styles.sheetOptionText,
                    active && styles.sheetOptionTextSelected,
                  ]}
                >
                  {reason}
                </Text>
                <View
                  style={[
                    styles.radioCircle,
                    active && styles.radioCircleSelected,
                  ]}
                >
                  {active ? <View style={styles.radioDot} /> : null}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <BottomSheetTextInput
          style={[
            styles.textInput,
            styles.textArea,
            { backgroundColor: theme.colors.card },
          ]}
          placeholder="Observações adicionais (opcional)"
          placeholderTextColor={theme.colors.textSecondary}
          multiline
          maxLength={300}
          value={details}
          onChangeText={setDetails}
        />

        <View style={{ gap: theme.spacing.sm }}>
          <Button
            title="Enviar denúncia e ocultar"
            variant="danger"
            disabled={!selectedReason || isSubmitting}
            loading={isSubmitting}
            onPress={handleConfirm}
            fullWidth
          />
          <Button
            title="Cancelar"
            variant="outline"
            disabled={isSubmitting}
            onPress={() => {
              if (ref && typeof ref !== "function") {
                ref.current?.dismiss();
              }
            }}
            fullWidth
          />
        </View>
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
});
