import React, { forwardRef, useMemo } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import { Check, Sparkles, Wind } from "lucide-react-native";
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
  onEnterPrayerPrep: (request: PrayerRequestItem) => void;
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
    onEnterPrayerPrep,
    onQuickVibrate,
    onSendSupport,
  },
  ref
) {
  const { theme } = useAppTheme();
  const insets = useSafeAreaInsets();
  const styles = createStyles(theme);
  const snapPoints = useMemo(() => ["65%"], []);

  return (
    <BottomSheetModal
      ref={ref}
      snapPoints={snapPoints}
      enableDynamicSizing={false}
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
        {request ? (
          <>
            <Text style={styles.sheetTitle}>
              Vibrar por {request.authorDisplayName}
            </Text>
            <Text style={styles.sheetSubtitle} numberOfLines={3}>
              "{request.content}"
            </Text>

            <Button
              title="Entrar em prece e vibrar"
              onPress={() => onEnterPrayerPrep(request)}
              icon={<Wind size={18} color={theme.colors.onPrimary} />}
              fullWidth
            />

            <Button
              title={
                request.hasVibrated
                  ? "Vibração registrada"
                  : "Enviar apenas vibração rápida"
              }
              variant="outline"
              disabled={request.hasVibrated || isVibrating}
              loading={isVibrating}
              onPress={() => onQuickVibrate(request)}
              icon={
                request.hasVibrated ? (
                  <Check size={16} color={theme.colors.primary} />
                ) : (
                  <Sparkles size={16} color={theme.colors.primary} />
                )
              }
              fullWidth
            />

            <View style={{ marginTop: theme.spacing.xs }}>
              <Text style={styles.fieldLabel}>
                Enviar palavra fraterna (1 por dia)
              </Text>
              <View style={styles.supportOptionsGrid}>
                {PRAYER_SUPPORT_OPTIONS.map((opt) => {
                  const selected = request.todaySupportReaction === opt.type;
                  const alreadySentToday = Boolean(request.todaySupportReaction);
                  return (
                    <TouchableOpacity
                      key={opt.type}
                      style={[
                        styles.supportOptionBtn,
                        selected && styles.supportOptionBtnSelected,
                      ]}
                      disabled={alreadySentToday || isSendingSupport}
                      onPress={() => onSendSupport(request, opt.type)}
                      activeOpacity={0.75}
                    >
                      <SupportReactionIcon
                        type={opt.type}
                        size={14}
                        color={theme.colors.primary}
                      />
                      <Text style={styles.supportOptionText}>{opt.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </>
        ) : null}
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
});
