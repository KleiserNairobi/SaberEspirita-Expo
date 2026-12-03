import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { Check, Flame, MoreVertical, Sparkles } from "lucide-react-native";

import { useAppTheme } from "@/hooks/useAppTheme";
import {
  PRAYER_CATEGORY_META,
  PRAYER_SUPPORT_OPTIONS,
  PrayerRequestItem,
} from "@/types/prayerChain";
import { createStyles } from "../styles";

interface PrayerRequestCardProps {
  item: PrayerRequestItem;
  onPressVibrate: (item: PrayerRequestItem) => void;
  onPressMore: (item: PrayerRequestItem) => void;
}

function formatRelativeDate(iso: string): string {
  const created = new Date(iso);
  const diffMs = Date.now() - created.getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `há ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `há ${hours}h`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "há 1 dia" : `há ${days} dias`;
}

export function PrayerRequestCard({
  item,
  onPressVibrate,
  onPressMore,
}: PrayerRequestCardProps) {
  const { theme } = useAppTheme();
  const styles = createStyles(theme);

  const catMeta = PRAYER_CATEGORY_META[item.category] ?? {
    label: item.category,
    colorKey: "primary" as const,
  };
  const catColor = theme.colors[catMeta.colorKey];

  const supportEntries = Object.entries(item.supportCounts || {}).filter(
    ([, count]) => count > 0
  );

  return (
    <View style={styles.requestCard}>
      <View style={styles.requestHeader}>
        <View style={styles.authorRow}>
          <View
            style={[
              styles.initialsCircle,
              item.isAnonymous && styles.initialsCircleAnon,
            ]}
          >
            {item.isAnonymous || !item.authorInitials ? (
              <Sparkles size={16} color={theme.colors.reflection} />
            ) : (
              <Text style={styles.initialsText}>{item.authorInitials}</Text>
            )}
          </View>

          <View style={styles.authorMeta}>
            <Text style={styles.authorName} numberOfLines={1}>
              {item.authorDisplayName}
              {item.isMine ? " (Você)" : ""}
            </Text>
            <Text style={styles.requestMeta}>
              {formatRelativeDate(item.createdAt)} • expira em{" "}
              {item.daysRemaining === 1 ? "1 dia" : `${item.daysRemaining} dias`}
            </Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <View
            style={[
              styles.categoryBadge,
              {
                backgroundColor: `${catColor}15`,
                borderColor: `${catColor}45`,
              },
            ]}
          >
            <Text style={[styles.categoryBadgeText, { color: catColor }]}>
              {catMeta.label}
            </Text>
          </View>

          {!item.isMine && (
            <TouchableOpacity
              style={styles.moreButton}
              onPress={() => onPressMore(item)}
              activeOpacity={0.7}
              accessibilityLabel="Opções do pedido"
            >
              <MoreVertical size={18} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <Text style={styles.requestContent}>{item.content}</Text>

      {item.systemWelcome && (
        <View style={styles.welcomeNote}>
          <Sparkles size={13} color={theme.colors.primary} />
          <Text style={styles.welcomeNoteText}>
            Acolhimento inicial da Comunidade Saber Espírita ativo
          </Text>
        </View>
      )}

      {supportEntries.length > 0 && (
        <View style={styles.supportChipsRow}>
          {supportEntries.map(([key, count]) => {
            const opt = PRAYER_SUPPORT_OPTIONS.find((o) => o.type === key);
            return (
              <View key={key} style={styles.supportChip}>
                <Text style={styles.supportChipText}>
                  {opt ? `${opt.emoji} ${opt.label}` : key} • {count}
                </Text>
              </View>
            );
          })}
        </View>
      )}

      <View style={styles.requestFooter}>
        <View style={styles.intercessionCountRow}>
          <Flame size={15} color={theme.colors.warning} />
          <Text style={styles.intercessionCountText}>
            {item.intercessionsCount === 1
              ? "1 vibração"
              : `${item.intercessionsCount} vibrações`}
          </Text>
        </View>

        {item.isMine ? (
          <View style={[styles.vibrateButton, styles.vibrateButtonDisabled]}>
            <Text style={styles.vibrateButtonTextDisabled}>Seu pedido</Text>
          </View>
        ) : item.hasVibrated ? (
          <TouchableOpacity
            style={[styles.vibrateButton, styles.vibrateButtonDone]}
            onPress={() => onPressVibrate(item)}
            activeOpacity={0.8}
          >
            <Check size={14} color={theme.colors.success} />
            <Text style={styles.vibrateButtonTextDone}>Você vibrou</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.vibrateButton}
            onPress={() => onPressVibrate(item)}
            activeOpacity={0.8}
          >
            <Sparkles size={14} color={theme.colors.onPrimary} />
            <Text style={styles.vibrateButtonText}>Vibrar</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
