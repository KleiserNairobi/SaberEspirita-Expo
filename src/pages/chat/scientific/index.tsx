import React, { useCallback, useEffect, useRef } from "react";

import { FlatList, KeyboardAvoidingView, Platform, Text, View } from "react-native";

import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQueryClient } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { BookOpen } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AiLimitBottomSheet } from "@/components/AiLimitBottomSheet";
import { BottomSheetMessage } from "@/components/BottomSheetMessage";
import { BottomSheetMessageConfig } from "@/components/BottomSheetMessage/types";
import { ChatLimitIndicator } from "@/components/ChatLimitIndicator";
import { ChatHistoryBottomSheet } from "@/components/chat/ChatHistoryBottomSheet";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { useChatLimits, useIncrementChatUsage } from "@/hooks/queries/useChatLimits";
import { useAppTheme } from "@/hooks/useAppTheme";
import { mapSavedMessagesToUiMessages } from "@/hooks/useChatHistory";
import { useDeepSeekChat } from "@/hooks/useDeepSeekChat";
import { AppStackParamList } from "@/routers/types";
import { statsApiService } from "@/services/api/statsApiService";
import { useAuth, useIsPremium } from "@/stores/authStore";
import { ChatConversationDetail, ChatType, Message } from "@/types/chat";

import { ChatHeader } from "../components/ChatHeader";
import { ChatInput } from "../components/ChatInput";
import { MessageBubble } from "../components/MessageBubble";
import { TypingIndicator } from "../components/TypingIndicator";
import { createStyles } from "../components/styles";

type RouteParams = RouteProp<AppStackParamList, "ScientificChat">;

export function ScientificChatScreen() {
  const { user, isGuest } = useAuth();
  const isPremium = useIsPremium();
  const { openPaywall } = useSubscription();
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { theme } = useAppTheme();
  const styles = createStyles(theme);
  const flatListRef = useRef<FlatList>(null);
  const route = useRoute<RouteParams>();
  const queryClient = useQueryClient();

  const { initialMessage, origin, lessonId } = route.params || {};

  const {
    messages,
    isLoading,
    error,
    conversationId,
    sendMessage,
    clearChat,
    loadConversationSession,
  } = useDeepSeekChat(ChatType.SCIENTIFIC);

  const bottomSheetModalRef = React.useRef<BottomSheetModal>(null);
  const aiLimitSheetRef = React.useRef<BottomSheetModal>(null);
  const historyModalRef = React.useRef<BottomSheetModal>(null);
  const [bottomSheetConfig, setBottomSheetConfig] =
    React.useState<BottomSheetMessageConfig | null>(null);

  const handleSelectConversation = useCallback(
    (detail: ChatConversationDetail) => {
      const uiMessages = mapSavedMessagesToUiMessages(detail);
      loadConversationSession?.(detail.id, uiMessages);
    },
    [loadConversationSession]
  );

  const { data: limits } = useChatLimits("scientific");
  const incrementUsage = useIncrementChatUsage();

  // Memoizado para evitar closure desatualizada no useEffect do initialMessage
  const handleSendMessage = useCallback(
    async (text: string) => {
      if (!text.trim()) return;

      // 1. Exigir conta gratuita para visitantes (sem disparar 403 no backend)
      if (isGuest || !user) {
        setBottomSheetConfig({
          type: "info",
          title: "Conta gratuita necessária",
          message:
            "Crie sua conta gratuita para conversar com o Sr. Allan e ter 5 mensagens diárias por assistente.",
          primaryButton: {
            label: "Criar conta / Entrar",
            onPress: () => {
              bottomSheetModalRef.current?.dismiss();
              navigation.navigate("Tabs", { screen: "AccountTab" } as any);
            },
          },
          secondaryButton: {
            label: "Agora não",
            onPress: () => bottomSheetModalRef.current?.dismiss(),
          },
        });
        bottomSheetModalRef.current?.present();
        return;
      }

      // 2. Verificar limites antes de enviar (usuários Free)
      if (!isPremium && limits && !limits.canSend) {
        aiLimitSheetRef.current?.present();
        return;
      }

      // 3. Incrementar ANTES de enviar para evitar race condition de envio duplo
      incrementUsage.mutate("scientific", {
        onError: (err) => {
          console.error("[ChatLimits] Falha ao incrementar uso científico:", err);
        },
      });

      // 4. Enviar mensagem
      await sendMessage(text);

      // 5. Invalida cache de limites para atualizar os contadores de mensagem restante na UI
      queryClient.invalidateQueries({ queryKey: ["chatLimits"] });

      // 6. Log Analytics
      statsApiService.logEvent({
        eventName: "scientific_chat_message",
        category: "chat",
        label: origin || "direct",
        value: text.length,
        metadata: lessonId ? { lessonId } : undefined,
      });
    },
    [
      limits,
      sendMessage,
      incrementUsage,
      queryClient,
      user,
      isGuest,
      isPremium,
      navigation,
      origin,
      lessonId,
    ]
  );

  // Ref de controle para garantir que a mensagem inicial seja enviada exatamente uma vez
  const initialMessageSent = useRef(false);

  useEffect(() => {
    if (initialMessage && !initialMessageSent.current) {
      initialMessageSent.current = true;
      handleSendMessage(initialMessage);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-scroll para última mensagem
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  function renderMessage({ item }: { item: Message }) {
    return <MessageBubble message={item} shareTitle="Esclarecimento Doutrinário" />;
  }

  function renderEmpty() {
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIconContainer}>
          <BookOpen size={48} color={theme.colors.primary} strokeWidth={1.5} />
        </View>
        <Text style={styles.emptyTitle}>Bem-vindo, estudante</Text>
        <Text style={styles.emptyText}>
          Estou aqui para esclarecer suas dúvidas doutrinárias sobre o Espiritismo. Como
          posso ajudá-lo?
        </Text>
      </View>
    );
  }

  function renderFooter() {
    if (!isLoading) return null;

    const lastMessage = messages[messages.length - 1];
    const shouldShowTyping =
      !lastMessage || lastMessage.isUser || lastMessage.text === "";

    if (!shouldShowTyping) return null;

    return (
      <View
        style={[
          styles.container,
          {
            flexDirection: "row",
            marginVertical: 8,
            marginHorizontal: 16,
            alignItems: "flex-start",
          },
        ]}
      >
        {/* Avatar do Sr. Allan */}
        <View style={styles.typingAvatar}>
          <BookOpen size={18} color={theme.colors.primary} strokeWidth={2} />
        </View>

        {/* Balão com indicador de digitação */}
        <View style={styles.typingBubble}>
          <TypingIndicator />
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style={theme.isDark ? "light" : "dark"} />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        {/* Header */}
        <ChatHeader
          title="Pergunte ao Sr. Allan"
          subtitle="Esclarecimentos doutrinários"
          onOpenHistory={isPremium ? () => historyModalRef.current?.present() : undefined}
          onClear={messages.length > 0 ? clearChat : undefined}
        />

        {/* Indicador de Limites */}
        <View
          style={{ paddingHorizontal: theme.spacing.md, paddingBottom: theme.spacing.sm }}
        >
          <ChatLimitIndicator
            remainingToday={limits?.remainingToday ?? 0}
            dailyLimit={limits?.dailyLimit ?? 5}
            isUnlimited={isPremium || Boolean(limits?.isUnlimited)}
            requiresAuth={isGuest || !user}
          />
        </View>

        {/* Lista de mensagens */}
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messageList}
          ListEmptyComponent={renderEmpty}
          ListFooterComponent={renderFooter}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
        />

        {/* Mensagem de erro */}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Input */}
        <ChatInput
          onSend={handleSendMessage}
          disabled={isLoading}
          placeholder="Faça sua pergunta..."
        />

        {/* Modal de Conta / Mensagens */}
        <BottomSheetMessage ref={bottomSheetModalRef} config={bottomSheetConfig} />

        {/* Sheet de Limite Diário de IA com convite ao Premium */}
        <AiLimitBottomSheet
          ref={aiLimitSheetRef}
          assistantName="o Sr. Allan"
          reason={limits?.reason}
          onUpgradePress={() => openPaywall({ source: "ai_chat" })}
        />

        {/* Gaveta de Histórico de Conversas (Exclusivo Premium/Admin) */}
        {isPremium && (
          <ChatHistoryBottomSheet
            ref={historyModalRef}
            chatType="scientific"
            currentConversationId={conversationId}
            onSelectConversation={handleSelectConversation}
            onNewChat={clearChat}
          />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
