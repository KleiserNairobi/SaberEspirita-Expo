import { StyleSheet } from "react-native";

import { ITheme } from "@/configs/theme/types";

export const createStyles = (theme: ITheme) =>
  StyleSheet.create({
    container: {
      width: "100%",
      backgroundColor: `${theme.colors.primary}12`,
      borderWidth: 1,
      borderColor: `${theme.colors.primary}40`,
      borderRadius: theme.radius.md,
      padding: theme.spacing.md,
      gap: theme.spacing.sm,
      elevation: 0,
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    iconContainer: {
      width: 34,
      height: 34,
      borderRadius: theme.radius.sm,
      backgroundColor: theme.colors.background,
      borderWidth: 1,
      borderColor: `${theme.colors.warning}40`,
      alignItems: "center",
      justifyContent: "center",
      elevation: 0,
    },
    title: {
      ...theme.text("md", "bold", theme.colors.text),
      flex: 1,
    },
    description: {
      ...theme.text("sm", "regular", theme.colors.textSecondary),
      lineHeight: 20,
    },
    ctaButton: {
      alignSelf: "flex-start",
      backgroundColor: theme.colors.primary,
      borderRadius: theme.radius.sm,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      elevation: 0,
    },
    ctaButtonText: {
      ...theme.text("sm", "bold", theme.colors.onPrimary),
    },
  });
