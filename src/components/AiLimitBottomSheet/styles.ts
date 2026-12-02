import { StyleSheet } from "react-native";

import { ITheme } from "@/configs/theme/types";

export const createStyles = (theme: ITheme) =>
  StyleSheet.create({
    bottomSheetBackground: {
      backgroundColor: theme.colors.background,
    },
    handleIndicator: {
      backgroundColor: theme.colors.border,
      width: 40,
    },
    container: {
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.md,
      alignItems: "center",
    },
    iconContainer: {
      width: 64,
      height: 64,
      borderRadius: theme.radius.full,
      backgroundColor: `${theme.colors.primary}12`,
      borderWidth: 1,
      borderColor: `${theme.colors.primary}40`,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: theme.spacing.md,
      elevation: 0,
    },
    title: {
      ...theme.text("xl", "bold", theme.colors.text),
      textAlign: "center",
      marginBottom: theme.spacing.xs,
    },
    description: {
      ...theme.text("md", "regular", theme.colors.textSecondary),
      textAlign: "center",
      lineHeight: 22,
      marginBottom: theme.spacing.lg,
    },
    benefitsCard: {
      width: "100%",
      backgroundColor: `${theme.colors.primary}12`,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: `${theme.colors.primary}40`,
      padding: theme.spacing.md,
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.lg,
      elevation: 0,
    },
    benefitRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    benefitText: {
      ...theme.text("sm", "medium", theme.colors.text),
      flex: 1,
    },
    actionsContainer: {
      width: "100%",
      gap: theme.spacing.sm,
    },
    primaryButton: {
      backgroundColor: theme.colors.primary,
      borderRadius: theme.radius.md,
      paddingVertical: theme.spacing.md,
      alignItems: "center",
      justifyContent: "center",
      elevation: 0,
    },
    primaryButtonText: {
      ...theme.text("md", "bold", theme.colors.onPrimary),
    },
    secondaryButton: {
      backgroundColor: theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.md,
      paddingVertical: theme.spacing.md,
      alignItems: "center",
      justifyContent: "center",
      elevation: 0,
    },
    secondaryButtonText: {
      ...theme.text("md", "semibold", theme.colors.textSecondary),
    },
  });
