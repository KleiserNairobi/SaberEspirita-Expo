import { StyleSheet } from "react-native";

import { ITheme } from "@/configs/theme/types";

export const createStyles = (theme: ITheme) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    topBar: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "flex-end",
      paddingHorizontal: theme.spacing.md,
      paddingTop: theme.spacing.sm,
      paddingBottom: theme.spacing.xs,
    },
    closeButton: {
      width: 40,
      height: 40,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.border,
      alignItems: "center",
      justifyContent: "center",
      elevation: 0,
    },
    scrollContent: {
      paddingHorizontal: theme.spacing.md,
      paddingBottom: theme.spacing.xl,
      alignItems: "center",
    },
    innerContainer: {
      width: "100%",
    },
    heroContainer: {
      alignItems: "center",
      marginBottom: theme.spacing.lg,
    },
    crownBadge: {
      width: 64,
      height: 64,
      borderRadius: theme.radius.full,
      backgroundColor: `${theme.colors.warning}12`,
      borderWidth: 1,
      borderColor: `${theme.colors.warning}40`,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: theme.spacing.md,
      elevation: 0,
    },
    title: {
      ...theme.text("xxl", "bold", theme.colors.text),
      textAlign: "center",
      marginBottom: theme.spacing.xs,
    },
    contextItemName: {
      ...theme.text("sm", "semibold", theme.colors.primary),
      textAlign: "center",
      marginBottom: theme.spacing.xs,
    },
    subtitle: {
      ...theme.text("md", "regular", theme.colors.textSecondary),
      textAlign: "center",
      lineHeight: 22,
    },
    benefitsCard: {
      backgroundColor: `${theme.colors.primary}12`,
      borderWidth: 1,
      borderColor: `${theme.colors.primary}40`,
      borderRadius: theme.radius.md,
      padding: theme.spacing.md,
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.md,
      elevation: 0,
    },
    benefitRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: theme.spacing.sm,
    },
    benefitIconWrapper: {
      marginTop: 2,
    },
    benefitText: {
      ...theme.text("sm", "medium", theme.colors.text),
      flex: 1,
      lineHeight: 20,
    },
    doctrineNote: {
      backgroundColor: theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.sm,
      padding: theme.spacing.sm,
      marginBottom: theme.spacing.lg,
      elevation: 0,
    },
    doctrineNoteText: {
      ...theme.text("xs", "medium", theme.colors.textSecondary),
      textAlign: "center",
      lineHeight: 18,
    },
    packagesSection: {
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.lg,
    },
    sectionLabel: {
      ...theme.text("sm", "semibold", theme.colors.textSecondary),
      marginBottom: theme.spacing.xs,
    },
    packageCard: {
      backgroundColor: theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.md,
      padding: theme.spacing.md,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: theme.spacing.sm,
      elevation: 0,
    },
    packageCardSelected: {
      backgroundColor: `${theme.colors.primary}12`,
      borderColor: theme.colors.primary,
    },
    packageLeft: {
      flex: 1,
      gap: theme.spacing.xs,
    },
    packageTitleRow: {
      flexDirection: "row",
      alignItems: "center",
      flexWrap: "wrap",
      gap: theme.spacing.xs,
    },
    packageTitle: {
      ...theme.text("md", "bold", theme.colors.text),
    },
    savingsBadge: {
      backgroundColor: `${theme.colors.warning}18`,
      borderWidth: 1,
      borderColor: `${theme.colors.warning}40`,
      borderRadius: theme.radius.full,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 2,
      elevation: 0,
    },
    savingsBadgeText: {
      ...theme.text("xs", "bold", theme.colors.warning),
    },
    packageSubtitle: {
      ...theme.text("xs", "regular", theme.colors.textSecondary),
    },
    packageRight: {
      alignItems: "flex-end",
    },
    packagePrice: {
      ...theme.text("lg", "bold", theme.colors.text),
    },
    packagePeriod: {
      ...theme.text("xs", "regular", theme.colors.textSecondary),
    },
    stateCard: {
      backgroundColor: theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.md,
      padding: theme.spacing.lg,
      alignItems: "center",
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.lg,
      elevation: 0,
    },
    stateText: {
      ...theme.text("sm", "regular", theme.colors.textSecondary),
      textAlign: "center",
      lineHeight: 20,
    },
    retryButton: {
      backgroundColor: `${theme.colors.primary}12`,
      borderWidth: 1,
      borderColor: `${theme.colors.primary}40`,
      borderRadius: theme.radius.sm,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      marginTop: theme.spacing.xs,
      elevation: 0,
    },
    retryButtonText: {
      ...theme.text("sm", "semibold", theme.colors.primary),
    },
    ctaButton: {
      backgroundColor: theme.colors.primary,
      borderRadius: theme.radius.md,
      paddingVertical: theme.spacing.md,
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "row",
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.sm,
      elevation: 0,
    },
    ctaButtonDisabled: {
      opacity: 0.6,
    },
    ctaButtonText: {
      ...theme.text("md", "bold", theme.colors.onPrimary),
    },
    legalNotice: {
      ...theme.text("xs", "regular", theme.colors.muted),
      textAlign: "center",
      lineHeight: 17,
      marginBottom: theme.spacing.md,
    },
    footerActions: {
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "center",
      gap: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    footerLinkButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
    },
    footerLinkText: {
      ...theme.text("xs", "semibold", theme.colors.primary),
    },
    footerDivider: {
      ...theme.text("xs", "regular", theme.colors.muted),
    },
  });
