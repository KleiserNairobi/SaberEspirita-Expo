import React, { forwardRef } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { BookOpen, Check, ChevronRight, Sparkles } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/Button";
import { useAppTheme } from "@/hooks/useAppTheme";
import {
  PRAYER_SUPPORT_OPTIONS,
  PrayerRequestItem,
  PrayerSupportType,
} from "@/types/prayerChain";
import { createStyles } from "../styles";
import { SupportReactionIcon } from "./SupportReactionIcon";

interface VibrateActionBottomSheetProps {
  request: PrayerRequestItem | null;
  isVibrating: boolean;
  isSendingSupport: boolean;
  onChoosePrayer: (request: PrayerRequestItem) => void;
  onQuickVibrate: (request: PrayerRequestItem) => void;
  onSendSupport: (request: PrayerRequestItem, reactionType: PrayerSupportType) => void;
}

export const VibrateActionBottomSheet = forwardRef<
  BottomSheetModal,
  VibrateActionBottomSheetProps
>(function VibrateActionBottomSheet(
  {
    request,
    isVibrating,
    isSendingSupport,
    onChoosePrayer,
    onQuickVibrate,
    onSendSupport,
  },
  ref
) {
  const { theme } = useAppTheme();
  const insets = useSafeAreaInsets();
  const styles = createStyles(theme);

  return (
    <BottomSheetModal
      ref={ref}
      enableDynamicSizing={true}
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
      <BottomSheetView
        style={[
          styles.sheetContent,
          { paddingBottom: Math.max(insets.bottom, theme.spacing.lg) + theme.spacing.md },
        ]}
      >
        {request ? (
          <>
            <Text style={styles.sheetTitle}>
              Apoiar {request.authorDisplayName}
            </Text>
            <Text style={styles.sheetSubtitle} numberOfLines={3}>
              "{request.content}"
            </Text>

            <Button
              title={
                request.hasVibrated
                  ? "Vibração rápida registrada"
                  : "Registrar vibração rápida"
              }
              variant={request.hasVibrated ? "outline" : "primary"}
              disabled={request.hasVibrated || isVibrating}
              loading={isVibrating}
              onPress={() => onQuickVibrate(request)}
              style={request.hasVibrated ? styles.completedActionBtn : undefined}
              textStyle={
                request.hasVibrated ? styles.completedActionBtnText : undefined
              }
              icon={
                request.hasVibrated ? (
                  <Check size={18} color={theme.colors.textSecondary} />
                ) : (
                  <Sparkles size={18} color={theme.colors.onPrimary} />
                )
              }
              fullWidth
            />

            <Button
              title="Escolher prece do acervo"
              variant="outline"
              onPress={() => onChoosePrayer(request)}
              icon={<BookOpen size={18} color={theme.colors.text} />}
              fullWidth
            />

            <View style={{ marginTop: theme.spacing.xs }}>
              <Text style={styles.fieldLabel}>
                Enviar palavra fraterna (1 por dia)
              </Text>
              <View style={styles.supportOptionsList}>
                {PRAYER_SUPPORT_OPTIONS.map((opt, index) => {
                  const selected = request.todaySupportReaction === opt.type;
                  const alreadySentToday = Boolean(request.todaySupportReaction);
                  const isLockedOther = alreadySentToday && !selected;
                  const isLast = index === PRAYER_SUPPORT_OPTIONS.length - 1;

                  return (
                    <TouchableOpacity
                      key={opt.type}
                      style={[
                        styles.supportOptionRow,
                        isLast && styles.supportOptionRowLast,
                      ]}
                      disabled={alreadySentToday || isSendingSupport}
                      onPress={() => onSendSupport(request, opt.type)}
                      activeOpacity={0.7}
                    >
                      <View
                        style={[
                          styles.supportOptionIconCircle,
                          selected && styles.supportOptionIconCircleSelected,
                          isLockedOther && styles.supportOptionIconCircleDisabled,
                        ]}
                      >
                        <SupportReactionIcon
                          type={opt.type}
                          size={16}
                          color={
                            selected
                              ? theme.colors.success
                              : isLockedOther
                                ? theme.colors.muted
                                : theme.colors.primary
                          }
                        />
                      </View>
                      <Text
                        style={[
                          styles.supportOptionText,
                          selected && styles.supportOptionTextSelected,
                          isLockedOther && styles.supportOptionTextDisabled,
                        ]}
                      >
                        {opt.label}
                      </Text>
                      {selected ? (
                        <Check size={18} color={theme.colors.success} />
                      ) : !alreadySentToday ? (
                        <ChevronRight size={18} color={theme.colors.textSecondary} />
                      ) : null}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </>
        ) : null}
      </BottomSheetView>
    </BottomSheetModal>
  );
});
