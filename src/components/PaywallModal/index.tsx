import React, { useEffect, useMemo, useState } from "react";

import {
  ActivityIndicator,
  Modal,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { CheckCircle2, Crown, RefreshCw, X } from "lucide-react-native";
import { PACKAGE_TYPE, PurchasesPackage } from "react-native-purchases";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAppTheme } from "@/hooks/useAppTheme";
import { useResponsiveLayout } from "@/hooks/useResponsiveLayout";

import { createStyles } from "./styles";
import { PaywallContextInfo, PaywallSource } from "./types";

interface PaywallModalProps {
  visible: boolean;
  context: PaywallContextInfo | null;
  packages: PurchasesPackage[];
  isLoadingOfferings: boolean;
  isPurchasing: boolean;
  isRestoring: boolean;
  onClose: () => void;
  onOpenLegal: (screen: "Terms" | "Privacy") => void;
  onPurchase: (pkg: PurchasesPackage) => Promise<void>;
  onRestore: () => Promise<void>;
  onRetryOfferings: () => Promise<void>;
}

const BENEFITS_V1: string[] = [
  "Acesso completo às séries exclusivas e estudos guiados de Obras Complementares",
  "Conversas ilimitadas com o Guia Espiritual e o Sr. Allan + histórico na nuvem",
  "Apostilas, infográficos e roteiros visuais em alta resolução",
  "Catálogo completo de podcasts exclusivos e meditações guiadas",
  "Selo de Assinante Apoiador sustentando a divulgação espírita",
];

function getHeaderCopy(source?: PaywallSource): {
  title: string;
  subtitle: string;
} {
  switch (source) {
    case "ai_chat":
      return {
        title: "Converse sem Limites",
        subtitle:
          "Você utilizou suas 5 mensagens diárias gratuitas deste assistente. Assine o Premium para dialogar livremente e manter todo o histórico salvo.",
      };
    case "trial_completed":
      return {
        title: "Continue sua Jornada",
        subtitle:
          "Você concluiu a aula demonstrativa! Torne-se assinante para desbloquear todas as aulas, materiais de apoio e certificado desta série.",
      };
    case "course_completed":
      return {
        title: "Aprofunde seu Estudo",
        subtitle:
          "Explore nossas séries exclusivas e estudos guiados em diálogo com a Codificação Kardequiana.",
      };
    case "booklet":
    case "material":
      return {
        title: "Acervo Completo de Materiais",
        subtitle:
          "Desbloqueie apostilas, infográficos exclusivos, podcasts e estudos aprofundados para apoiar sua jornada.",
      };
    case "podcast":
    case "meditation":
      return {
        title: "Áudios e Meditações Exclusivas",
        subtitle:
          "Ouça todo o acervo de podcasts e meditações guiadas sem restrições.",
      };
    default:
      return {
        title: "Saber Espírita Premium",
        subtitle:
          "Aprofunde seus estudos espíritas com séries exclusivas, IA doutrinária ilimitada e acervo completo de áudios e materiais.",
      };
  }
}

function getPackageLabel(pkg: PurchasesPackage): string {
  switch (pkg.packageType) {
    case PACKAGE_TYPE.ANNUAL:
      return "Plano Anual";
    case PACKAGE_TYPE.MONTHLY:
      return "Plano Mensal";
    case PACKAGE_TYPE.WEEKLY:
      return "Plano Semanal";
    case PACKAGE_TYPE.SIX_MONTH:
      return "Plano Semestral";
    case PACKAGE_TYPE.THREE_MONTH:
      return "Plano Trimestral";
    case PACKAGE_TYPE.LIFETIME:
      return "Acesso Vitalício";
    default:
      return pkg.product.title || "Plano Premium";
  }
}

function getPackagePeriodSuffix(pkg: PurchasesPackage): string {
  switch (pkg.packageType) {
    case PACKAGE_TYPE.ANNUAL:
      return "/ano";
    case PACKAGE_TYPE.MONTHLY:
      return "/mês";
    case PACKAGE_TYPE.WEEKLY:
      return "/semana";
    case PACKAGE_TYPE.SIX_MONTH:
      return "/semestre";
    case PACKAGE_TYPE.THREE_MONTH:
      return "/trimestre";
    default:
      return "";
  }
}

export function PaywallModal({
  visible,
  context,
  packages,
  isLoadingOfferings,
  isPurchasing,
  isRestoring,
  onClose,
  onOpenLegal,
  onPurchase,
  onRestore,
  onRetryOfferings,
}: PaywallModalProps) {
  const { theme } = useAppTheme();
  const styles = createStyles(theme);
  const { maxReadingWidth } = useResponsiveLayout();

  const sortedPackages = useMemo(() => {
    const rank = (type: PACKAGE_TYPE) => {
      if (type === PACKAGE_TYPE.ANNUAL) return 0;
      if (type === PACKAGE_TYPE.MONTHLY) return 1;
      return 2;
    };
    return [...packages].sort((a, b) => rank(a.packageType) - rank(b.packageType));
  }, [packages]);

  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    if (sortedPackages.length > 0) {
      const stillExists = sortedPackages.some((p) => p.identifier === selectedId);
      if (!stillExists) {
        const preferred =
          sortedPackages.find((p) => p.packageType === PACKAGE_TYPE.ANNUAL) ??
          sortedPackages[0];
        setSelectedId(preferred.identifier);
      }
    }
  }, [visible, sortedPackages, selectedId]);

  const selectedPackage = useMemo(() => {
    return (
      sortedPackages.find((p) => p.identifier === selectedId) ?? sortedPackages[0] ?? null
    );
  }, [sortedPackages, selectedId]);

  const annualSavingsPercent = useMemo(() => {
    const monthly = sortedPackages.find((p) => p.packageType === PACKAGE_TYPE.MONTHLY);
    const annual = sortedPackages.find((p) => p.packageType === PACKAGE_TYPE.ANNUAL);
    if (!monthly || !annual) return null;
    const monthlyYearTotal = monthly.product.price * 12;
    if (monthlyYearTotal <= 0 || annual.product.price >= monthlyYearTotal) return null;
    const pct = Math.round(
      ((monthlyYearTotal - annual.product.price) / monthlyYearTotal) * 100
    );
    return pct >= 5 ? pct : null;
  }, [sortedPackages]);

  const headerCopy = getHeaderCopy(context?.source);
  const isBusy = isPurchasing || isRestoring;

  function handleNavigateLegal(screen: "Terms" | "Privacy") {
    onOpenLegal(screen);
  }

  const storeName = Platform.OS === "ios" ? "App Store" : "Google Play";

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={isBusy ? undefined : onClose}
    >
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
            disabled={isBusy}
            activeOpacity={0.7}
            accessibilityLabel="Fechar"
          >
            <X size={20} color={theme.colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.innerContainer, { maxWidth: maxReadingWidth }]}>
            <View style={styles.heroContainer}>
              <View style={styles.crownBadge}>
                <Crown size={30} color={theme.colors.warning} />
              </View>
              <Text style={styles.title}>{headerCopy.title}</Text>
              {context?.itemName ? (
                <Text style={styles.contextItemName} numberOfLines={2}>
                  {context.itemName}
                </Text>
              ) : null}
              <Text style={styles.subtitle}>{headerCopy.subtitle}</Text>
            </View>

            <View style={styles.benefitsCard}>
              {BENEFITS_V1.map((benefit, index) => (
                <View key={`paywall_benefit_${index}`} style={styles.benefitRow}>
                  <View style={styles.benefitIconWrapper}>
                    <CheckCircle2 size={18} color={theme.colors.primary} />
                  </View>
                  <Text style={styles.benefitText}>{benefit}</Text>
                </View>
              ))}
            </View>

            <View style={styles.doctrineNote}>
              <Text style={styles.doctrineNoteText}>
                Toda a Codificação Kardequiana, quizzes gerais, reflexões e preces
                permanecem 100% gratuitos para sempre.
              </Text>
            </View>

            {isLoadingOfferings ? (
              <View style={styles.stateCard}>
                <ActivityIndicator size="small" color={theme.colors.primary} />
                <Text style={styles.stateText}>
                  Carregando planos disponíveis na {storeName}...
                </Text>
              </View>
            ) : sortedPackages.length === 0 ? (
              <View style={styles.stateCard}>
                <Text style={styles.stateText}>
                  Os planos da {storeName} não estão disponíveis no momento. Verifique sua
                  conexão ou tente novamente em instantes.
                </Text>
                <TouchableOpacity
                  style={styles.retryButton}
                  onPress={onRetryOfferings}
                  activeOpacity={0.7}
                >
                  <Text style={styles.retryButtonText}>Tentar novamente</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.packagesSection}>
                <Text style={styles.sectionLabel}>Escolha seu plano</Text>
                {sortedPackages.map((pkg) => {
                  const isSelected = selectedPackage?.identifier === pkg.identifier;
                  const isAnnual = pkg.packageType === PACKAGE_TYPE.ANNUAL;
                  const monthlyEquivalent =
                    isAnnual && pkg.product.price > 0
                      ? `${pkg.product.currencyCode || ""} ${(pkg.product.price / 12).toFixed(2).replace(".", ",")}/mês`
                      : null;

                  return (
                    <TouchableOpacity
                      key={pkg.identifier}
                      style={[
                        styles.packageCard,
                        isSelected && styles.packageCardSelected,
                      ]}
                      onPress={() => setSelectedId(pkg.identifier)}
                      disabled={isBusy}
                      activeOpacity={0.75}
                    >
                      <View style={styles.packageLeft}>
                        <View style={styles.packageTitleRow}>
                          <Text style={styles.packageTitle}>
                            {getPackageLabel(pkg)}
                          </Text>
                          {isAnnual && annualSavingsPercent ? (
                            <View style={styles.savingsBadge}>
                              <Text style={styles.savingsBadgeText}>
                                Economize {annualSavingsPercent}%
                              </Text>
                            </View>
                          ) : null}
                        </View>
                        <Text style={styles.packageSubtitle} numberOfLines={2}>
                          {monthlyEquivalent
                            ? `Equivale a cerca de ${monthlyEquivalent}`
                            : pkg.product.description || "Acesso integral ao plano Premium"}
                        </Text>
                      </View>

                      <View style={styles.packageRight}>
                        <Text style={styles.packagePrice}>{pkg.product.priceString}</Text>
                        <Text style={styles.packagePeriod}>
                          {getPackagePeriodSuffix(pkg)}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            <TouchableOpacity
              style={[
                styles.ctaButton,
                (!selectedPackage || isBusy) && styles.ctaButtonDisabled,
              ]}
              onPress={() => {
                if (selectedPackage) {
                  void onPurchase(selectedPackage);
                }
              }}
              disabled={!selectedPackage || isBusy}
              activeOpacity={0.8}
            >
              {isPurchasing ? (
                <ActivityIndicator size="small" color={theme.colors.onPrimary} />
              ) : (
                <Text style={styles.ctaButtonText}>
                  {selectedPackage ? "Assinar agora" : "Planos indisponíveis"}
                </Text>
              )}
            </TouchableOpacity>

            <Text style={styles.legalNotice}>
              O pagamento será cobrado na sua conta {storeName} após a confirmação. A
              assinatura é renovada automaticamente, salvo se cancelada com pelo menos 24
              horas de antecedência nas configurações da sua conta {storeName}.
            </Text>

            <View style={styles.footerActions}>
              <TouchableOpacity
                onPress={() => void onRestore()}
                disabled={isBusy}
                activeOpacity={0.7}
                style={styles.footerLinkButton}
              >
                {isRestoring ? (
                  <ActivityIndicator size="small" color={theme.colors.primary} />
                ) : (
                  <RefreshCw size={13} color={theme.colors.primary} />
                )}
                <Text style={styles.footerLinkText}>Restaurar Compras</Text>
              </TouchableOpacity>

              <Text style={styles.footerDivider}>•</Text>

              <TouchableOpacity
                onPress={() => handleNavigateLegal("Terms")}
                disabled={isBusy}
                activeOpacity={0.7}
              >
                <Text style={styles.footerLinkText}>Termos de Uso</Text>
              </TouchableOpacity>

              <Text style={styles.footerDivider}>•</Text>

              <TouchableOpacity
                onPress={() => handleNavigateLegal("Privacy")}
                disabled={isBusy}
                activeOpacity={0.7}
              >
                <Text style={styles.footerLinkText}>Privacidade</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
