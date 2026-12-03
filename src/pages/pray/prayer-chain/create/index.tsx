import React, { useRef, useState } from "react";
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
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArrowLeft, BookOpen } from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";

import { BottomSheetMessage } from "@/components/BottomSheetMessage";
import { BottomSheetMessageConfig } from "@/components/BottomSheetMessage/types";
import { Button } from "@/components/Button";
import { useAppTheme } from "@/hooks/useAppTheme";
import { useCreatePrayerRequest } from "@/hooks/queries/usePrayerChain";
import {
  PRAYER_CATEGORY_META,
  PrayerRequestCategory,
} from "@/types/prayerChain";
import { createStyles } from "../styles";

export function CreatePrayerRequestScreen() {
  const { theme } = useAppTheme();
  const styles = createStyles(theme);
  const navigation = useNavigation();
  const createMutation = useCreatePrayerRequest();

  const [category, setCategory] = useState<PrayerRequestCategory>("PAZ");
  const [content, setContent] = useState("");
  const [durationDays, setDurationDays] = useState<7 | 14>(7);
  const [isAnonymous, setIsAnonymous] = useState(false);

  const messageSheetRef = useRef<BottomSheetModal>(null);
  const [messageConfig, setMessageConfig] = useState<BottomSheetMessageConfig | null>(null);

  function showMessage(config: BottomSheetMessageConfig) {
    Keyboard.dismiss();
    setMessageConfig(config);
    setTimeout(() => messageSheetRef.current?.present(), 100);
  }

  async function handleSubmit() {
    const trimmed = content.trim();
    if (trimmed.length < 10) {
      showMessage({
        type: "warning",
        title: "Texto muito curto",
        message: "Escreva pelo menos 10 caracteres para que os irmãos entendam sua intenção.",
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
        message: "Seu pedido já está na Corrente de Preces com acolhimento da comunidade.",
        primaryButton: {
          label: "Amém",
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
          <Text style={styles.headerTitle}>Novo Pedido de Oração</Text>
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
          <View>
            <Text style={styles.fieldLabel}>Motivo da prece</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.xs }}>
              {(Object.keys(PRAYER_CATEGORY_META) as PrayerRequestCategory[]).map((key) => {
                const active = category === key;
                return (
                  <TouchableOpacity
                    key={key}
                    style={[styles.filterChip, active && styles.filterChipActive]}
                    onPress={() => setCategory(key)}
                    activeOpacity={0.75}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        active && styles.filterChipTextActive,
                      ]}
                    >
                      {PRAYER_CATEGORY_META[key].label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View>
            <Text style={styles.fieldLabel}>Seu pedido (10 a 280 caracteres)</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              placeholder="Descreva com carinho pelo que ou por quem gostaria que vibrássemos..."
              placeholderTextColor={theme.colors.muted}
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
            <View style={styles.switchTextWrap}>
              <Text style={styles.sectionTitle}>Pedir anonimamente</Text>
              <Text style={styles.requestMeta}>
                Seu nome e iniciais não serão exibidos no mural público.
              </Text>
            </View>
            <Switch
              value={isAnonymous}
              onValueChange={setIsAnonymous}
              trackColor={{
                false: theme.colors.border,
                true: `${theme.colors.primary}80`,
              }}
              thumbColor={isAnonymous ? theme.colors.primary : theme.colors.card}
            />
          </View>

          <Button
            title="Publicar na Corrente"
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
                "A prece é sempre agradável a Deus, quando ditada pelo coração, pois a intenção é tudo."
              </Text>
              <Text style={styles.quoteSource}>O Evangelho Segundo o Espiritismo</Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <BottomSheetMessage
        ref={messageSheetRef}
        config={messageConfig}
        onDismiss={() => setMessageConfig(null)}
      />
    </SafeAreaView>
  );
}
