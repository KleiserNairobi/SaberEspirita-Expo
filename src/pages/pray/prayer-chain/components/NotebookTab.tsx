import React, { useEffect, useRef, useState } from "react";
import {
  FlatList,
  Keyboard,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { BookHeart, Check, Plus, Sparkles, Trash2, Wind } from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { BottomSheetMessage } from "@/components/BottomSheetMessage";
import { BottomSheetMessageConfig } from "@/components/BottomSheetMessage/types";
import { Button } from "@/components/Button";
import { useAppTheme } from "@/hooks/useAppTheme";
import { useVibrationNotebookStore } from "@/stores/vibrationNotebookStore";
import { PrayStackParamList } from "@/routers/types";
import { createStyles } from "../styles";

function buildInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
}

export function NotebookTab() {
  const { theme } = useAppTheme();
  const styles = createStyles(theme);
  const navigation = useNavigation<NativeStackNavigationProp<PrayStackParamList>>();

  const { items, syncFromServer, addPerson, removePerson, vibratePerson } =
    useVibrationNotebookStore();

  const [personName, setPersonName] = useState("");
  const [reason, setReason] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const messageSheetRef = useRef<BottomSheetModal>(null);
  const [messageConfig, setMessageConfig] = useState<BottomSheetMessageConfig | null>(null);

  function showMessage(config: BottomSheetMessageConfig) {
    Keyboard.dismiss();
    setMessageConfig(config);
    setTimeout(() => messageSheetRef.current?.present(), 100);
  }

  useEffect(() => {
    syncFromServer();
  }, [syncFromServer]);

  const activeItems = items.filter((i) => i.isActive !== false);
  const vibratedTodayCount = activeItems.filter((i) => i.vibratedToday).length;

  async function handleAddPerson() {
    if (!personName.trim()) {
      showMessage({
        type: "warning",
        title: "Nome necessário",
        message: "Informe o nome ou iniciais da pessoa.",
        primaryButton: {
          label: "Entendi",
          onPress: () => messageSheetRef.current?.dismiss(),
        },
      });
      return;
    }
    setIsAdding(true);
    try {
      await addPerson(personName, reason);
      setPersonName("");
      setReason("");
    } finally {
      setIsAdding(false);
    }
  }

  function handleVibrateAll() {
    if (activeItems.length === 0) {
      showMessage({
        type: "info",
        title: "Caderno vazio",
        message: "Adicione pelo menos uma pessoa antes de iniciar.",
        primaryButton: {
          label: "Entendi",
          onPress: () => messageSheetRef.current?.dismiss(),
        },
      });
      return;
    }
    const previewNames = activeItems
      .slice(0, 3)
      .map((i) => i.personName)
      .join(", ");
    const remaining = activeItems.length > 3 ? ` e mais ${activeItems.length - 3}` : "";

    navigation.navigate("PrayerPrep", {
      vibrationTarget: {
        name: `${previewNames}${remaining}`,
        context: "Vibração coletiva pelo seu Caderno Privado de Preces",
        notebookIds: activeItems.map((i) => i.id),
      },
    });
  }

  function confirmRemove(id: string, name: string) {
    showMessage({
      type: "question",
      title: "Remover do caderno",
      message: `Deseja remover "${name}" da sua lista diária de vibrações?`,
      primaryButton: {
        label: "Remover",
        onPress: () => {
          messageSheetRef.current?.dismiss();
          removePerson(id);
        },
      },
      secondaryButton: {
        label: "Cancelar",
        onPress: () => messageSheetRef.current?.dismiss(),
      },
    });
  }

  const header = (
    <View style={{ gap: theme.spacing.md }}>
      <View style={styles.flatHighlightWrapper}>
        <View style={styles.flatHighlightBadge}>
          <BookHeart size={13} color={theme.colors.primary} />
          <Text style={styles.flatHighlightBadgeText}>Caderno privado</Text>
        </View>
        <View style={styles.flatHighlightCard}>
          <Text style={styles.sectionTitle}>
            Você vibrou por {vibratedTodayCount} de {activeItems.length}{" "}
            {activeItems.length === 1 ? "pessoa" : "pessoas"} hoje
          </Text>
          <Text style={styles.sectionSubtext}>
            Anotações visíveis apenas para você. Inclua entes queridos, desencarnados ou desafios.
          </Text>
          <Button
            title="Vibrar por todos agora"
            onPress={handleVibrateAll}
            disabled={activeItems.length === 0}
            icon={<Wind size={16} color={theme.colors.onPrimary} />}
            fullWidth
          />
        </View>
      </View>

      <View style={styles.formCard}>
        <Text style={styles.sectionTitle}>Adicionar ao Caderno</Text>
        <TextInput
          style={styles.textInput}
          placeholder="Nome ou iniciais (ex.: Tia Maria)"
          placeholderTextColor={theme.colors.muted}
          maxLength={80}
          value={personName}
          onChangeText={setPersonName}
        />
        <TextInput
          style={styles.textInput}
          placeholder="Motivo ou intenção (opcional)"
          placeholderTextColor={theme.colors.muted}
          maxLength={120}
          value={reason}
          onChangeText={setReason}
        />
        <Button
          title="Adicionar ao Caderno"
          variant="outline"
          loading={isAdding}
          onPress={handleAddPerson}
          icon={<Plus size={16} color={theme.colors.primary} />}
          fullWidth
        />
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={activeItems}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.notebookRow}>
            <View style={styles.initialsCircle}>
              <Text style={styles.initialsText}>{buildInitials(item.personName)}</Text>
            </View>

            <View style={styles.notebookInfo}>
              <Text style={styles.authorName}>{item.personName}</Text>
              {item.reason ? (
                <Text style={styles.requestMeta}>{item.reason}</Text>
              ) : null}
              <Text style={styles.requestMeta}>
                {item.totalVibrations === 1
                  ? "1 vibração registrada"
                  : `${item.totalVibrations} vibrações registradas`}
              </Text>
            </View>

            <View style={styles.notebookActions}>
              <TouchableOpacity
                style={[
                  styles.vibrateButton,
                  item.vibratedToday && styles.vibrateButtonDone,
                ]}
                onPress={() => vibratePerson(item.id)}
                activeOpacity={0.75}
              >
                {item.vibratedToday ? (
                  <>
                    <Check size={13} color={theme.colors.success} />
                    <Text style={styles.vibrateButtonTextDone}>Hoje</Text>
                  </>
                ) : (
                  <>
                    <Sparkles size={13} color={theme.colors.onPrimary} />
                    <Text style={styles.vibrateButtonText}>Vibrar</Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.moreButton}
                onPress={() =>
                  navigation.navigate("PrayerPrep", {
                    vibrationTarget: {
                      name: item.personName,
                      context: item.reason || "Intenção do seu Caderno Privado",
                      notebookIds: [item.id],
                    },
                  })
                }
                activeOpacity={0.7}
                accessibilityLabel="Preparar prece"
              >
                <Wind size={16} color={theme.colors.primary} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.moreButton}
                onPress={() => confirmRemove(item.id, item.personName)}
                activeOpacity={0.7}
                accessibilityLabel="Remover do caderno"
              >
                <Trash2 size={16} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <BookHeart size={32} color={theme.colors.primary} />
            <Text style={styles.emptyTitle}>Seu Caderno está vazio</Text>
            <Text style={styles.emptySubtitle}>
              Adicione nomes ou intenções acima para lembrar diariamente em suas preces.
            </Text>
          </View>
        }
      />

      <BottomSheetMessage
        ref={messageSheetRef}
        config={messageConfig}
        onDismiss={() => setMessageConfig(null)}
      />
    </View>
  );
}
