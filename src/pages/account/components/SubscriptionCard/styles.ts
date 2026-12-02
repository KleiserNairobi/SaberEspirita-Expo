import { StyleSheet } from "react-native";

import { ITheme } from "@/configs/theme/types";

export const createStyles = (theme: ITheme) =>
  StyleSheet.create({
    card: {
      width: "100%",
      backgroundColor: `${theme.colors.primary}12`,
      borderWidth: 1,
      borderColor: `${theme.colors.primary}40`,
      borderRadius: theme.radius.md,
      padding: theme.spacing.md,
      marginBottom: theme.spacing.lg,
      gap: theme.spacing.sm,
      elevation: 0,
    },
    cardPremium: {
      backgroundColor: `${theme.colors.warning}12`,
      borderColor: `${theme.colors.warning}40`,
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    iconBox: {
      width: 36,
      height: 36,
      borderRadius: theme.radius.sm,
      backgroundColor: theme.colors.background,
      borderWidth: 1,
      borderColor: theme.colors.border,
      alignItems: "center",
      justifyContent: "center",
      elevation: 0,
    },
    headerTextWrapper: {
      flex: 1,
      gap: 2,
    },
    titleRow: {
      flexDirection: "row",
      alignItems: "center",
      flexWrap: "wrap",
      gap: theme.spacing.xs,
    },
    title: {
      ...theme.text("md", "bold", theme.colors.text),
    },
    badge: {
      backgroundColor: `${theme.colors.warning}18`,
      borderWidth: 1,
      borderColor: `${theme.colors.warning}40`,
      borderRadius: theme.radius.full,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 2,
      elevation: 0,
    },
    badgeText: {
      ...theme.text("xs", "bold", theme.colors.warning),
    },
    subtitle: {
      ...theme.text("xs", "medium", theme.colors.textSecondary),
    },
    description: {
      ...theme.text("sm", "regular", theme.colors.textSecondary),
      lineHeight: 20,
    },
    neutralWebBox: {
      backgroundColor: theme.colors.background,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.sm,
      padding: theme.spacing.sm,
      elevation: 0,
    },
    neutralWebText: {
      ...theme.text("xs", "medium", theme.colors.textSecondary),
    },
    actionsRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      gap: theme.spacing.sm,
      marginTop: theme.spacing.xs,
    },
    primaryButton: {
      flexGrow: 1,
      backgroundColor: theme.colors.primary,
      borderRadius: theme.radius.sm,
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
      alignItems: "center",
      justifyContent: "center",
      elevation: 0,
    },
    primaryButtonText: {
      ...theme.text("sm", "bold", theme.colors.onPrimary),
    },
    secondaryButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: theme.spacing.xs,
      backgroundColor: theme.colors.background,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.sm,
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
      elevation: 0,
    },
    secondaryButtonText: {
      ...theme.text("sm", "semibold", theme.colors.primary),
    },
    restoreLink: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
      paddingVertical: theme.spacing.xs,
    },
    restoreLinkText: {
      ...theme.text("xs", "semibold", theme.colors.primary),
    },
  });
