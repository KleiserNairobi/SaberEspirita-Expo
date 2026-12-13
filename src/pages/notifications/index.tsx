import { useCallback, useMemo, useRef, useState } from "react";

import { BottomSheetModal } from "@gorhom/bottom-sheet";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  ArrowLeft,
  Brain,
  CheckCircle2,
  CheckCheck,
  Flame,
  HandHeart,
  Heart,
  Lightbulb,
  Megaphone,
  MessageSquare,
  ShieldAlert,
  Sparkles,
} from "lucide-react-native";
import { ActivityIndicator, FlatList, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BottomSheetMessage } from "@/components/BottomSheetMessage";
import { BottomSheetMessageConfig } from "@/components/BottomSheetMessage/types";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from "@/hooks/queries/useNotifications";
import { useSendGratitude } from "@/hooks/queries/usePrayerChain";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { AppStackParamList } from "@/routers/types";
import { lessonApiService } from "@/services/api/lessonApiService";
import { useAuthStore } from "@/stores/authStore";
import type { NotificationItem } from "@/types/notifications";

import { createStyles } from "./styles";

type Props = NativeStackScreenProps<AppStackParamList, "Notifications">;

function formatWhen(dateInput: Date | string | null | undefined): string {
  if (!dateInput) return "";
  const date =
    typeof dateInput === "string" || typeof dateInput === "number"
      ? new Date(dateInput)
      : dateInput;

  if (isNaN(date.getTime())) return "";

  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function sanitizeNotificationText(text?: string | null): string {
  if (!text) return "";
  return text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function getTitle(item: NotificationItem): string {
  if (item.type === "admin_broadcast") {
    return sanitizeNotificationText(item.title) || "Aviso do sistema";
  }
  if (item.type === "forum_reaction_received") return "Nova reação";
  if (item.type === "prayer_milestone_reached") {
    return sanitizeNotificationText(item.title) || "Vibrações recebidas";
  }
  if (item.type === "prayer_support_received") {
    return sanitizeNotificationText(item.title) || "Apoio fraterno";
  }
  if (item.type === "prayer_gratitude_received") {
    return sanitizeNotificationText(item.title) || "Gratidão recebida";
  }
  if (item.type === "prayer_request_moderated") {
    return sanitizeNotificationText(item.title) || "Aviso da moderação";
  }
  if (item.type === "prayer_request_reported") {
    return sanitizeNotificationText(item.title) || "Denúncia no Mural";
  }
  return "Novo comentário";
}

function getReactionIcon(reactionType: string | null) {
  if (reactionType === "me_tocou") return Heart;
  if (reactionType === "aprendi_algo") return Lightbulb;
  if (reactionType === "quero_refletir") return Brain;
  if (reactionType === "gratidao") return HandHeart;
  if (reactionType === "luz") return Sparkles;
  return Sparkles;
}



function renderItemText(item: NotificationItem, styles: any) {
  if (
    item.type === "admin_broadcast" ||
    item.type === "prayer_milestone_reached" ||
    item.type === "prayer_support_received" ||
    item.type === "prayer_gratitude_received" ||
    item.type === "prayer_request_moderated" ||
    item.type === "prayer_request_reported"
  ) {
    return (
      <Text style={styles.rowSubtitle}>{sanitizeNotificationText(item.body)}</Text>
    );
  }

  const fromUser = item.fromUserName || "Alguém";
  const lessonName = item.lessonTitle;

  if (item.type === "forum_reaction_received") {
    const reactionLabel =
      item.reactionType === "me_tocou" ? "Me tocou" :
      item.reactionType === "aprendi_algo" ? "Aprendi" :
      item.reactionType === "quero_refletir" ? "Refletir" :
      item.reactionType === "gratidao" ? "Gratidão" :
      item.reactionType === "luz" ? "Luz" : "Reação";

    if (lessonName) {
      return (
        <Text style={styles.rowSubtitle}>
          <Text style={styles.boldText}>{fromUser}</Text> reagiu com <Text style={styles.boldText}>{reactionLabel}</Text> à sua reflexão na aula <Text style={styles.boldText}>{lessonName}</Text>.
        </Text>
      );
    }
    return (
      <Text style={styles.rowSubtitle}>
        <Text style={styles.boldText}>{fromUser}</Text> reagiu ao seu comentário no fórum.
      </Text>
    );
  }

  // forum_new_comment_thread
  const isAnonymous =
    !item.fromUserName ||
    fromUser.toLowerCase().includes("anônimo") ||
    fromUser.toLowerCase().includes("anonimo");

  if (isAnonymous) {
    if (lessonName) {
      return (
        <Text style={styles.rowSubtitle}>
          <Text style={styles.boldText}>Um estudante anônimo</Text> comentou na aula <Text style={styles.boldText}>{lessonName}</Text>.
        </Text>
      );
    }
    return (
      <Text style={styles.rowSubtitle}>
        <Text style={styles.boldText}>Um estudante anônimo</Text> comentou em uma aula que você participou.
      </Text>
    );
  }

  if (lessonName) {
    return (
      <Text style={styles.rowSubtitle}>
        <Text style={styles.boldText}>{fromUser}</Text> comentou na aula <Text style={styles.boldText}>{lessonName}</Text>.
      </Text>
    );
  }
  return (
    <Text style={styles.rowSubtitle}>
      <Text style={styles.boldText}>{fromUser}</Text> comentou em uma aula que você participou.
    </Text>
  );
}

export function NotificationsScreen({ navigation }: Props) {
  const { theme } = useAppTheme();
  const styles = createStyles(theme);
  const { user, isGuest } = useAuthStore();

  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const [messageConfig, setMessageConfig] = useState<BottomSheetMessageConfig | null>(null);

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useNotifications();

  const { mutateAsync: markRead } = useMarkNotificationRead();
  const { mutateAsync: markAllRead, isPending: isMarkingAll } = useMarkAllNotificationsRead();
  const { mutateAsync: sendGratitude, isPending: isSendingGratitude } = useSendGratitude();
  const [thankedIds, setThankedIds] = useState<Record<string, boolean>>({});

  const items = useMemo(() => {
    const pages = data?.pages ?? [];
    return pages.flatMap((p) => p.items);
  }, [data?.pages]);

  const handleOpenItem = useCallback(
    async (item: NotificationItem) => {
      if (isGuest) return;
      if (!user?.uid) return;

      // Marca como lida no backend imediatamente ao clicar se ainda não foi lida
      const isAlreadyRead = item.isRead ?? !!item.readAt;
      if (!isAlreadyRead) {
        await markRead(item.id).catch((err) => {
          console.warn("Erro ao marcar notificação como lida:", err);
        });
      }

      // admin_broadcast: sem destino de navegação
      if (item.type === "admin_broadcast") {
        return;
      }

      if (item.type.startsWith("prayer_")) {
        (navigation as any).navigate("Tabs", {
          screen: "PrayTab",
          params: {
            screen: "PrayerChain",
            params: {
              initialTab:
                item.type === "prayer_gratitude_received" ? "comunidade" : "minhas",
            },
          },
        });
        return;
      }

      if (!item.courseId || !item.lessonId) {
        setMessageConfig({
          type: "warning",
          title: "Notificações",
          message: "Esta notificação não possui referência para abrir.",
        });
        setTimeout(() => bottomSheetRef.current?.present(), 100);
        return;
      }

      try {
        const lesson = await lessonApiService.getLessonById(item.lessonId);
        if (!lesson) {
          setMessageConfig({
            type: "error",
            title: "Notificações",
            message: "Não foi possível abrir a aula desta notificação.",
          });
          setTimeout(() => bottomSheetRef.current?.present(), 100);
          return;
        }

        const anchorQuestion =
          lesson.forumPrompt ||
          lesson.reflectionQuestions?.[0]?.question ||
          "";
        const focusTag =
          lesson.forumFocusTag ||
          lesson.reflectionQuestions?.[0]?.focus ||
          "Autoconhecimento";

        navigation.navigate("LessonForum", {
          courseId: lesson.courseId,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          anchorQuestion,
          focusTag,
        });
      } catch (_e) {
        setMessageConfig({
          type: "error",
          title: "Notificações",
          message: "Não foi possível abrir esta notificação agora.",
        });
        setTimeout(() => bottomSheetRef.current?.present(), 100);
      }
    },
    [isGuest, markRead, navigation, user?.uid]
  );

  const handleMarkAll = useCallback(async () => {
    if (isGuest) return;
    if (!user?.uid) return;

    try {
      await markAllRead();
    } catch (_e) {
      setMessageConfig({
        type: "error",
        title: "Notificações",
        message: "Não foi possível marcar todas como lidas agora.",
      });
      setTimeout(() => bottomSheetRef.current?.present(), 100);
    }
  }, [isGuest, markAllRead, user?.uid]);

  const emptyLabel = isGuest
    ? "Crie uma conta para receber notificações."
    : "Nenhuma notificação por aqui.";

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}
      edges={["top"]}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
            accessibilityLabel="Voltar"
          >
            <ArrowLeft size={20} color={theme.colors.primary} />
          </TouchableOpacity>

          <View style={styles.headerText}>
            <Text style={styles.title}>Notificações</Text>
            <Text style={styles.subtitle}>Suas notificações e avisos</Text>
          </View>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleMarkAll}
            activeOpacity={0.7}
            disabled={isMarkingAll || isGuest}
            accessibilityLabel="Marcar todas como lidas"
          >
            {isMarkingAll ? (
              <ActivityIndicator size="small" color={theme.colors.primary} />
            ) : (
              <CheckCheck size={20} color={theme.colors.primary} />
            )}
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
          </View>
        ) : isError ? (
          <View style={styles.center}>
            <Text style={styles.emptyText}>Não foi possível carregar agora.</Text>
            {!!error && __DEV__ && (
              <Text style={[styles.emptyText, { marginTop: theme.spacing.sm }]} selectable>
                {String((error as any)?.message ?? error)}
              </Text>
            )}
            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => refetch()}
              activeOpacity={0.7}
            >
              <Text style={styles.retryText}>Tentar novamente</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            contentContainerStyle={items.length === 0 ? styles.emptyList : styles.list}
            showsVerticalScrollIndicator={false}
            refreshing={false}
            onRefresh={() => refetch()}
            ListEmptyComponent={<Text style={styles.emptyText}>{emptyLabel}</Text>}
            renderItem={({ item }) => {
              const isUnread = !(item.isRead ?? !!item.readAt);
              const IconComponent =
                item.type === "admin_broadcast"
                  ? Megaphone
                  : item.type === "forum_reaction_received"
                  ? getReactionIcon(item.reactionType)
                  : item.type === "prayer_milestone_reached"
                  ? Flame
                  : item.type === "prayer_support_received"
                  ? HandHeart
                  : item.type === "prayer_gratitude_received"
                  ? Heart
                  : item.type === "prayer_request_moderated" || item.type === "prayer_request_reported"
                  ? ShieldAlert
                  : MessageSquare;

              const canSendGratitude =
                (item.type === "prayer_milestone_reached" ||
                  item.type === "prayer_support_received") &&
                Boolean(item.prayerRequestId);
              const alreadyThanked = Boolean(thankedIds[item.id]);

              const iconColor = theme.colors.primary;

              return (
                <TouchableOpacity
                  style={[styles.row, !isUnread && styles.rowRead]}
                  onPress={() => handleOpenItem(item)}
                  activeOpacity={0.7}
                  disabled={isGuest}
                >
                  {isUnread && <View style={styles.unreadDot} />}

                  <View style={[styles.iconContainer, { backgroundColor: `${iconColor}15` }]}>
                    <IconComponent size={20} color={iconColor} strokeWidth={2.2} />
                  </View>

                  <View style={styles.contentWrap}>
                    <View style={styles.rowTop}>
                      <Text style={styles.rowTitle}>{getTitle(item)}</Text>
                      <Text style={styles.rowWhen}>{formatWhen(item.createdAt)}</Text>
                    </View>
                    {renderItemText(item, styles)}

                    {canSendGratitude && item.prayerRequestId ? (
                      <TouchableOpacity
                        style={[
                          styles.inlineGratitudeButton,
                          alreadyThanked && styles.inlineGratitudeButtonDone,
                        ]}
                        disabled={alreadyThanked || isSendingGratitude}
                        onPress={async (e) => {
                          e.stopPropagation();
                          try {
                            await sendGratitude(item.prayerRequestId!);
                            setThankedIds((prev) => ({ ...prev, [item.id]: true }));
                            if (isUnread) {
                              markRead(item.id).catch(() => {});
                            }
                            setMessageConfig({
                              type: "success",
                              title: "Gratidão enviada",
                              message: "Os irmãos que vibraram por você receberam seu agradecimento.",
                              primaryButton: {
                                label: "Assim Seja",
                                onPress: () => bottomSheetRef.current?.dismiss(),
                              },
                            });
                            setTimeout(() => bottomSheetRef.current?.present(), 100);
                          } catch (error: any) {
                            setMessageConfig({
                              type: "warning",
                              title: "Aviso",
                              message:
                                error?.response?.data?.message ||
                                "Não foi possível enviar a gratidão agora.",
                              primaryButton: {
                                label: "Entendi",
                                onPress: () => bottomSheetRef.current?.dismiss(),
                              },
                            });
                            setTimeout(() => bottomSheetRef.current?.present(), 100);
                          }
                        }}
                        activeOpacity={0.75}
                      >
                        {alreadyThanked ? (
                          <CheckCircle2 size={13} color={theme.colors.success} />
                        ) : (
                          <Heart size={13} color={theme.colors.primary} />
                        )}
                        <Text
                          style={[
                            styles.inlineGratitudeText,
                            alreadyThanked && { color: theme.colors.success },
                          ]}
                        >
                          {alreadyThanked ? "Gratidão enviada" : "Enviar gratidão"}
                        </Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </TouchableOpacity>
              );
            }}
            ListFooterComponent={
              hasNextPage ? (
                <TouchableOpacity
                  style={styles.loadMore}
                  onPress={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                >
                  {isFetchingNextPage ? (
                    <ActivityIndicator size="small" color={theme.colors.primary} />
                  ) : (
                    <Text style={styles.loadMoreText}>Ver mais</Text>
                  )}
                </TouchableOpacity>
              ) : null
            }
          />
        )}

        <BottomSheetMessage ref={bottomSheetRef} config={messageConfig} />
      </View>
    </SafeAreaView>
  );
}
