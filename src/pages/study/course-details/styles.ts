import { StyleSheet } from "react-native";

import { ITheme } from "@/configs/theme/types";

export const createStyles = (theme: ITheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },

    // SCROLL CONTENT (REMOVIDO DO CONTAINER EXTERNO)
    scrollContent: {
      paddingBottom: 120,
    },


    metadataRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      flexWrap: "wrap",
      gap: 6,
      marginBottom: theme.spacing.md,
    },
    metadataItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    metadataText: {
      ...theme.text("xs", "regular", theme.colors.muted),
      fontSize: 11,
    },
    metadataSeparator: {
      ...theme.text("xs", "regular", theme.colors.muted),
      fontSize: 11,
    },

    // PROGRESS (SEM CARD)
    progressCard: {
      marginBottom: theme.spacing.md,
    },
    progressHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: theme.spacing.sm,
    },
    progressLabel: {
      ...theme.text("xs", "semibold", theme.colors.textSecondary),
      letterSpacing: 0.5,
    },
    progressValue: {
      ...theme.text("lg", "bold", theme.colors.primary),
    },
    progressBarBg: {
      width: "100%",
      height: 8,
      backgroundColor: theme.colors.border,
      borderRadius: theme.radius.xs,
      overflow: "hidden",
      marginBottom: theme.spacing.xs,
    },
    progressBarFill: {
      height: "100%",
      backgroundColor: theme.colors.primary,
      borderRadius: theme.radius.xs,
    },
    progressFooter: {
      ...theme.text("sm", "regular", theme.colors.textSecondary),
    },

    // STATS LIST (2 COLUNAS)
    statsList: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.lg,
      marginTop: theme.spacing.md,
    },
    statItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
      width: "48%", // 2 colunas
    },
    statText: {
      ...theme.text("sm", "regular", theme.colors.textSecondary),
      flex: 1,
    },
    iconCircle: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: `${theme.colors.primary}15`,
      alignItems: "center",
      justifyContent: "center",
    },

    // STATS GRID
    statsGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.md,
    },
    statCard: {
      flex: 1,
      minWidth: "30%", // 3 colunas em telas maiores
      backgroundColor: theme.colors.card,
      borderRadius: theme.radius.lg, // Mais arredondado
      padding: theme.spacing.lg, // Mais padding
      alignItems: "center",
      gap: theme.spacing.xs,
      // Removida borda marcada
      // Adicionada sombra sutil
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },
    certificateCard: {
      backgroundColor: `${theme.colors.warning}08`, // Mais sutil (8% opacidade)
      // Sem borda
    },
    statValue: {
      ...theme.text("xl", "bold"), // Maior
      color: theme.colors.text,
    },
    statLabel: {
      ...theme.text("xs", "regular", theme.colors.textSecondary),
    },

    // SECTION
    section: {
      // marginVertical: theme.spacing.sm,
    },
    sectionTitle: {
      ...theme.text("lg", "semibold"),
      color: theme.colors.text,
      marginBottom: theme.spacing.xs,
    },
    descriptionText: {
      ...theme.text("md", "regular", theme.colors.textSecondary),
      textAlign: "justify",
      lineHeight: 24,
    },
    methodologySection: {
      marginVertical: theme.spacing.md,
    },
    methodologyTitle: {
      ...theme.text("lg", "semibold"),
      color: theme.colors.text,
      marginBottom: theme.spacing.xs,
    },
    methodologyText: {
      ...theme.text("md", "regular", theme.colors.textSecondary),
      textAlign: "justify",
      lineHeight: 24,
    },
    methodologyLink: {
      ...theme.text("md", "medium", "#6B7A5F"),
      textDecorationLine: "underline",
    },

    // LEARNING OBJECTIVES
    objectivesList: {
      gap: theme.spacing.xs,
    },
    objectiveItem: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: theme.spacing.sm,
    },
    objectiveIcon: {
      marginTop: 3,
    },
    objectiveText: {
      ...theme.text("md", "regular", theme.colors.textSecondary),
      flex: 1,
      lineHeight: 20,
    },

    // PREREQUISITES CARD (100% FLAT)
    prerequisitesCard: {
      backgroundColor: `${theme.colors.primary}12`,
      borderRadius: theme.radius.sm,
      borderWidth: 1,
      borderColor: `${theme.colors.primary}40`,
      padding: theme.spacing.md,
      gap: theme.spacing.xs,
    },
    prerequisitesHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    prerequisitesTitle: {
      ...theme.text("md", "semibold", theme.colors.text),
    },
    prerequisitesList: {
      gap: theme.spacing.xs,
      marginTop: theme.spacing.xs,
    },
    prerequisiteItem: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: theme.spacing.xs,
      marginLeft: theme.spacing.xs,
    },
    prerequisiteBullet: {
      ...theme.text("sm", "bold", theme.colors.primary),
    },
    prerequisiteText: {
      ...theme.text("sm", "regular", theme.colors.textSecondary),
      flex: 1,
    },
    // REQUIREMENTS CARD
    requirementsCard: {
      backgroundColor: `${theme.colors.warning}0a`,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: `${theme.colors.warning}35`,
      padding: theme.spacing.md,
      marginBottom: theme.spacing.md,
      marginTop: theme.spacing.sm,
    },
    noCertificateCard: {
      backgroundColor: `${theme.colors.textSecondary}08`,
      borderColor: `${theme.colors.border}`,
    },
    requirementsHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.xs,
    },
    requirementsTitle: {
      ...theme.text("md", "semibold"),
      color: theme.colors.text,
    },
    requirementsList: {
      gap: 4,
      marginTop: 2,
    },
    requirementItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
      marginLeft: theme.spacing.xs,
    },
    requirementBullet: {
      ...theme.text("sm", "bold", theme.colors.warning),
    },
    requirementText: {
      ...theme.text("sm", "regular", theme.colors.textSecondary),
      flex: 1,
    },
    noCertificateText: {
      ...theme.text("sm", "regular", theme.colors.textSecondary),
      lineHeight: 20,
      marginTop: 2,
    },

    // FOOTER
    footer: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: theme.colors.background,
      paddingHorizontal: theme.spacing.md,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
    },
    footerButtons: {
      flexDirection: "row",
      gap: theme.spacing.sm,
    },
    flexButton: {
      flex: 1,
    },
    primaryButton: {
      backgroundColor: theme.colors.primary,
      borderRadius: theme.radius.md,
      paddingVertical: theme.spacing.md,
      alignItems: "center",
      justifyContent: "center",
    },
    primaryButtonText: {
      ...theme.text("md", "bold"),
      color: theme.colors.background,
    },
    disabledButton: {
      backgroundColor: `${theme.colors.muted}40`,
      borderRadius: theme.radius.md,
      paddingVertical: theme.spacing.md,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    disabledButtonText: {
      ...theme.text("md", "bold", theme.colors.textSecondary),
    },
    secondaryButton: {
      backgroundColor: "transparent",
      borderRadius: theme.radius.md,
      paddingVertical: theme.spacing.md,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: theme.colors.primary,
    },
    secondaryButtonText: {
      ...theme.text("md", "bold", theme.colors.primary),
    },

    // ABAS (TABS)
    tabContainer: {
      flexDirection: "row",
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      marginBottom: theme.spacing.md,
      marginTop: theme.spacing.xs,
      gap: theme.spacing.md,
    },
    tabButton: {
      paddingVertical: theme.spacing.sm,
      borderBottomWidth: 2,
      borderBottomColor: "transparent",
    },
    activeTabButton: {
      borderBottomColor: theme.colors.primary,
    },
    tabText: {
      ...theme.text("md", "medium", theme.colors.textSecondary),
    },
    activeTabText: {
      color: theme.colors.primary,
      fontWeight: "bold",
    },
  });
