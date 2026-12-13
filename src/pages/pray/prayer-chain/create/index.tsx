import React, { useCallback, useMemo, useRef, useState } from "react";

import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import { useNavigation } from "@react-navigation/native";
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  EyeOff,
  Feather,
  HandHeart,
  Heart,
  HeartPulse,
  LucideIcon,
  Ribbon,
  Sunrise,
  Users,
  X,
} from "lucide-react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { BottomSheetMessage } from "@/components/BottomSheetMessage";
import { BottomSheetMessageConfig } from "@/components/BottomSheetMessage/types";
import { Button } from "@/components/Button";
import { useCreatePrayerRequest } from "@/hooks/queries/usePrayerChain";
import { useAppTheme } from "@/hooks/useAppTheme";
import { PRAYER_CATEGORY_META, PrayerRequestCategory } from "@/types/prayerChain";

import { createStyles } from "../styles";

const CATEGORY_OPTIONS: Array<{
  key: PrayerRequestCategory;
  icon: LucideIcon;
  subtitle: string;
}> = [
  {
    key: "SAUDE",
    icon: HeartPulse,
    subtitle: "Restabelecimento físico, emocional ou espiritual",
  },
  {
    key: "FAMILIA",
    icon: Users,
    subtitle: "Harmonia no lar, reconciliação e entes queridos",
  },
  {
    key: "PAZ",
    icon: Feather,
    subtitle: "Serenidade, equilíbrio e clareza nos pensamentos",
  },
  {
    key: "LUTO",
    icon: Ribbon,
    subtitle: "Consolo pela saudade e luz aos desencarnados",
  },
  {
    key: "ANIMO",
    icon: Sunrise,
    subtitle: "Coragem, esperança e renovação das forças",
  },
  {
    key: "GRATIDAO",
    icon: HandHeart,
    subtitle: "Agradecimento pelas bênçãos e aprendizados",
  },
];

export function CreatePrayerRequestScreen() {
  const { theme } = useAppTheme();
  const styles = createStyles(theme);
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const createMutation = useCreatePrayerRequest();

  const [category, setCategory] = useState<PrayerRequestCategory | null>(null);
  const [content, setContent] = useState("");
  const [durationDays, setDurationDays] = useState<7 | 14>(7);
  const [isAnonymous, setIsAnonymous] = useState(false);

  const categorySheetRef = useRef<BottomSheetModal>(null);
  const categorySnapPoints = useMemo(() => ["75%"], []);
  const messageSheetRef = useRef<BottomSheetModal>(null);
  const [messageConfig, setMessageConfig] = useState<BottomSheetMessageConfig | null>(
    null
  );

  const selectedCategoryOption = category
    ? CATEGORY_OPTIONS.find((opt) => opt.key === category) ?? null
    : null;
  const SelectedCategoryIcon = selectedCategoryOption?.icon ?? Heart;

  const renderCategoryBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.5}
        pressBehavior="close"
      />
    ),
    []
  );

  function handleOpenCategorySheet() {
    Keyboard.dismiss();
    categorySheetRef.current?.present();
  }

  function handleSelectCategory(key: PrayerRequestCategory) {
    setCategory(key);
    categorySheetRef.current?.dismiss();
  }

  function showMessage(config: BottomSheetMessageConfig) {
    Keyboard.dismiss();
    setMessageConfig(config);
    setTimeout(() => messageSheetRef.current?.present(), 100);
  }

  async function handleSubmit() {
    if (!category) {
      showMessage({
        type: "warning",
        title: "Motivo necessário",
        message: "Escolha o motivo da prece antes de publicar no mural.",
        primaryButton: {
          label: "Escolher motivo",
          onPress: () => {
            messageSheetRef.current?.dismiss();
            setTimeout(() => categorySheetRef.current?.present(), 200);
          },
        },
      });
      return;
    }

    const trimmed = content.trim();
    if (trimmed.length === 0) {
      showMessage({
        type: "warning",
        title: "Escreva seu pedido",
        message: "Descreva pelo que ou por quem gostaria que orássemos antes de publicar no mural.",
        primaryButton: {
          label: "Entendi",
          onPress: () => messageSheetRef.current?.dismiss(),
        },
      });
      return;
    }

    if (trimmed.length < 10) {
      showMessage({
        type: "warning",
        title: "Texto muito curto",
        message:
          "Escreva pelo menos 10 caracteres para que os irmãos entendam sua intenção.",
        primaryButton: {
          label: "Entendi",
          onPress: () => messageSheetRef.current?.dismiss(),
        },
      });
      return;
    }

    try {
      await createMutation.mutateAsync({
        category,
        content: trimmed,
        durationDays,
        isAnonymous,
      });
      showMessage({
        type: "success",
        title: "Pedido publicado",
        message: "Seu pedido já está publicado no Mural de Preces.",
        primaryButton: {
          label: "Assim Seja",
          onPress: () => {
            messageSheetRef.current?.dismiss();
            navigation.goBack();
          },
        },
      });
    } catch (error: any) {
      const msg =
        error?.response?.data?.message ||
        "Não foi possível publicar seu pedido neste momento.";
      showMessage({
        type: "error",
        title: "Não foi possível publicar",
        message: msg,
        primaryButton: {
          label: "Entendi",
          onPress: () => messageSheetRef.current?.dismiss(),
        },
      });
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
          accessibilityLabel="Voltar"
        >
          <ArrowLeft size={20} color={theme.colors.primary} />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>Novo Pedido de Prece</Text>
          <Text style={styles.headerSubtitle}>Compartilhe com serenidade e fé</Text>
        </View>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.createContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity
            style={styles.selectorCard}
            onPress={handleOpenCategorySheet}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={`Motivo da prece: ${category ? PRAYER_CATEGORY_META[category].label : "Escolha o motivo da prece"}`}
          >
            <View style={styles.selectorLeft}>
              <View style={styles.selectorIconCircle}>
                <SelectedCategoryIcon size={20} color={theme.colors.primary} />
              </View>
              <View style={styles.selectorTextWrap}>
                <Text style={styles.selectorTitle}>Motivo da prece</Text>
                <Text style={styles.selectorValue}>
                  {category
                    ? PRAYER_CATEGORY_META[category].label
                    : "Escolha o motivo da prece"}
                </Text>
              </View>
            </View>

            <View style={styles.selectorActionPill}>
              <Text style={styles.selectorActionText}>
                {category ? "Alterar" : "Selecionar"}
              </Text>
              <ChevronDown size={14} color={theme.colors.textSecondary} />
            </View>
          </TouchableOpacity>

          <View>
            <Text style={styles.fieldLabel}>Seu pedido (10 a 280 caracteres)</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              placeholder="Descreva com carinho pelo que ou por quem gostaria que orássemos..."
              placeholderTextColor={theme.colors.textSecondary}
              multiline
              maxLength={280}
              value={content}
              onChangeText={setContent}
            />
            <Text style={styles.charCounter}>{content.length}/280</Text>
          </View>

          <View>
            <Text style={styles.fieldLabel}>Duração no mural</Text>
            <View style={styles.durationRow}>
              <TouchableOpacity
                style={[
                  styles.durationOption,
                  durationDays === 7 && styles.durationOptionActive,
                ]}
                onPress={() => setDurationDays(7)}
                activeOpacity={0.75}
              >
                <Text style={styles.durationText}>7 dias (padrão)</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.durationOption,
                  durationDays === 14 && styles.durationOptionActive,
                ]}
                onPress={() => setDurationDays(14)}
                activeOpacity={0.75}
              >
                <Text style={styles.durationText}>14 dias</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.switchRow}>
            <View style={styles.switchLeft}>
              <View style={styles.switchIconCircle}>
                <EyeOff size={18} color={theme.colors.primary} />
              </View>
              <View style={styles.switchTextWrap}>
                <Text style={styles.switchTitle}>Pedir anonimamente</Text>
                <Text style={styles.switchDescription}>
                  Seu nome e iniciais não serão exibidos no mural público.
                </Text>
              </View>
            </View>
            <View style={styles.switchControlWrap}>
              <Switch
                value={isAnonymous}
                onValueChange={setIsAnonymous}
                trackColor={{
                  false: theme.colors.muted,
                  true: theme.colors.primary,
                }}
                thumbColor={theme.colors.onSecondary}
                ios_backgroundColor={theme.colors.muted}
                style={{ margin: 0 }}
              />
            </View>
          </View>

          <Button
            title="Publicar no Mural"
            loading={createMutation.isPending}
            onPress={handleSubmit}
            fullWidth
          />

          <View style={styles.quoteWrapper}>
            <View style={styles.quoteBadge}>
              <BookOpen size={13} color={theme.colors.reflection} />
              <Text style={styles.quoteBadgeText}>O Evangelho • Cap. XXVII</Text>
            </View>
            <View style={styles.quoteCard}>
              <Text style={styles.quoteText}>
                "A prece é sempre agradável a Deus, quando ditada pelo coração, pois a
                intenção é tudo."
              </Text>
              <Text style={styles.quoteSource}>O Evangelho Segundo o Espiritismo</Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <BottomSheetModal
        ref={categorySheetRef}
        snapPoints={categorySnapPoints}
        enableDynamicSizing={false}
        topInset={insets.top}
        enablePanDownToClose={true}
        backdropComponent={renderCategoryBackdrop}
        backgroundStyle={styles.bottomSheetBackground}
        handleIndicatorStyle={styles.bottomSheetHandle}
      >
        <View style={styles.categorySheetHeader}>
          <View style={styles.categorySheetHeaderText}>
            <Text style={styles.categorySheetTitle}>Motivo da prece</Text>
            <Text style={styles.categorySheetSubtitle}>
              Escolha a intenção principal do seu pedido
            </Text>
          </View>
          <TouchableOpacity
            style={styles.categorySheetClose}
            onPress={() => categorySheetRef.current?.dismiss()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityLabel="Fechar"
            accessibilityRole="button"
          >
            <X size={20} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <BottomSheetScrollView
          contentContainerStyle={[
            styles.categorySheetList,
            { paddingBottom: theme.spacing.lg + insets.bottom },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {CATEGORY_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isSelected = category === option.key;
            return (
              <TouchableOpacity
                key={option.key}
                style={[
                  styles.categoryOptionCard,
                  isSelected && styles.categoryOptionCardSelected,
                ]}
                onPress={() => handleSelectCategory(option.key)}
                activeOpacity={0.75}
              >
                <View
                  style={[
                    styles.categoryOptionIconCircle,
                    isSelected && styles.categoryOptionIconCircleSelected,
                  ]}
                >
                  <Icon
                    size={20}
                    color={isSelected ? theme.colors.onPrimary : theme.colors.primary}
                  />
                </View>
                <View style={styles.categoryOptionTextWrap}>
                  <Text
                    style={[
                      styles.categoryOptionLabel,
                      isSelected && styles.categoryOptionLabelSelected,
                    ]}
                  >
                    {PRAYER_CATEGORY_META[option.key].label}
                  </Text>
                  <Text style={styles.categoryOptionSubtitle}>{option.subtitle}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </BottomSheetScrollView>
      </BottomSheetModal>

      <BottomSheetMessage
        ref={messageSheetRef}
        config={messageConfig}
        onDismiss={() => setMessageConfig(null)}
      />
    </SafeAreaView>
  );
}
