import { StyleSheet } from "react-native";
import { ITheme } from "@/configs/theme/types";

export const createStyles = (theme: ITheme) =>
  StyleSheet.create({
    wrapper: {
      marginHorizontal: theme.spacing.md + theme.spacing.xs,
      marginTop: theme.spacing.xs,
      marginBottom: theme.spacing.md + theme.spacing.xs,
      position: "relative",
    },
    card: {
      backgroundColor: `${theme.colors.primary}12`,
      borderWidth: 1,
      borderColor: `${theme.colors.primary}40`,
      borderRadius: theme.radius.sm,
      padding: theme.spacing.md,
      paddingTop: theme.spacing.lg,
    },
    floatingBadge: {
      position: "absolute",
      top: -12,
      left: 14,
      zIndex: 2,
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
      backgroundColor: theme.colors.background,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 2,
      borderRadius: theme.radius.xs,
      borderWidth: 1,
      borderColor: `${theme.colors.primary}40`,
    },
    floatingBadgeText: {
      ...theme.text("xs", "semibold", theme.colors.primary),
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.xs,
    },
    title: {
      ...theme.text("lg", "semibold", theme.colors.text),
      flex: 1,
    },
    subtitle: {
      ...theme.text("sm", "regular", theme.colors.textSecondary),
      lineHeight: 20,
      marginBottom: theme.spacing.md,
    },
    metricsRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.md,
    },
    metricPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
      backgroundColor: theme.colors.background,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.full,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
    },
    metricText: {
      ...theme.text("xs", "medium", theme.colors.text),
    },
    ctaRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingTop: theme.spacing.sm,
      borderTopWidth: 1,
      borderTopColor: `${theme.colors.primary}25`,
    },
    ctaText: {
      ...theme.text("sm", "semibold", theme.colors.primary),
    },
  });
