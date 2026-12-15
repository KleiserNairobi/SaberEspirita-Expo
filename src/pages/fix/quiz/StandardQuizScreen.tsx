import React, { useRef, useState } from "react";

import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQueryClient } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { ArrowLeft, BookOpen, Leaf } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BottomSheetMessage } from "@/components/BottomSheetMessage";
import { BottomSheetMessageConfig } from "@/components/BottomSheetMessage/types";
import { Button } from "@/components/Button";
import { QuizUI } from "@/components/QuizUI";
import { ITheme } from "@/configs/theme/types";
import { QUIZ_KEYS, useQuiz } from "@/hooks/queries/useQuiz";
import { useAppTheme } from "@/hooks/useAppTheme";
import { FixStackParamList } from "@/routers/types";
import { quizApiService } from "@/services/api/quizApiService";
import { statsApiService } from "@/services/api/statsApiService";
import { useAuthStore } from "@/stores/authStore";
import { IQuizAnswer } from "@/types/quiz";

type StandardQuizRouteProp = RouteProp<FixStackParamList, "StandardQuiz">;
type StandardQuizNavigationProp = NativeStackNavigationProp<
  FixStackParamList,
  "StandardQuiz"
>;

export function StandardQuizScreen() {
  const route = useRoute<StandardQuizRouteProp>();
  const navigation = useNavigation<StandardQuizNavigationProp>();
  const queryClient = useQueryClient();
  const { theme } = useAppTheme();
  const styles = createStyles(theme);

  const { subcategoryId, categoryId, categoryName, subcategoryName, subtitle } =
    route.params;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [messageConfig, setMessageConfig] = useState<BottomSheetMessageConfig | null>(
    null
  );
  const guestSheetRef = useRef<BottomSheetModal>(null);

  const { data: quiz, isLoading } = useQuiz(subcategoryId || "", true);

  async function handleFinish(answers: IQuizAnswer[]) {
    if (!quiz || isSubmitting) return;

    if (useAuthStore.getState().isGuest) {
      statsApiService.logEvent({
        eventName: "quiz_attempt",
        category: "quiz",
        label: subcategoryName || quiz.id,
      });
      setMessageConfig({
        type: "info",
        title: "Modo Visitante",
        message:
          "Seu progresso não será salvo pois você está navegando como visitante. Crie uma conta para registrar suas conquistas!",
        primaryButton: {
          label: "Criar Conta",
          onPress: () => {
            guestSheetRef.current?.dismiss();
            // @ts-ignore
            navigation.navigate("Tabs", { screen: "AccountTab" });
          },
        },
        secondaryButton: {
          label: "Sair sem salvar",
          onPress: () => {
            guestSheetRef.current?.dismiss();
            navigation.goBack();
          },
        },
      });
      setTimeout(() => guestSheetRef.current?.present(), 100);
      return;
    }

    try {
      setIsSubmitting(true);
      const correctAnswers = answers.filter(
        (a) => a.selectedAnswerIndex === a.correctAnswerIndex
      ).length;
      const totalQuestions = quiz.questions.length;
      const percentage = Math.floor((correctAnswers / totalQuestions) * 100);

      let level: "Ótimo" | "Bom" | "Regular" | "Fraco" = "Fraco";
      if (percentage >= 90) level = "Ótimo";
      else if (percentage >= 70) level = "Bom";
      else if (percentage >= 50) level = "Regular";

      const { user } = useAuthStore.getState();
      const resolvedCategoryId = categoryId || quiz.idCategory;
      const resolvedSubcategoryId = subcategoryId || quiz.idSubcategory;
      const resolvedQuizId = quiz.id || resolvedSubcategoryId;

      if (user?.uid && resolvedCategoryId && resolvedSubcategoryId && resolvedQuizId) {
        await quizApiService.submitQuiz(resolvedQuizId, {
          categoryId: resolvedCategoryId,
          subcategoryId: resolvedSubcategoryId,
          quizType: "general",
          answers: answers.map((a, index) => ({
            questionIndex: index,
            selectedIndex: a.selectedAnswerIndex,
          })),
        });

        queryClient.invalidateQueries({ queryKey: QUIZ_KEYS.history() });
        queryClient.invalidateQueries({ queryKey: QUIZ_KEYS.userProgress(user.uid) });
        queryClient.invalidateQueries({ queryKey: QUIZ_KEYS.detailedStats(user.uid) });
        queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
        queryClient.invalidateQueries({ queryKey: ["userScore", user.uid] });
      }

      navigation.navigate("QuizResult", {
        categoryId,
        categoryName: categoryName || "Quiz",
        subcategoryName: subcategoryName || "Geral",
        subtitle,
        correctAnswers,
        totalQuestions,
        percentage,
        level,
        userAnswers: answers,
        quizId: quiz.id, // ← NOVO
      });
    } catch (error) {
      console.error("Erro ao salvar progresso:", error);
      navigation.navigate("QuizResult", {
        categoryId,
        categoryName: categoryName || "Erro",
        subcategoryName: subcategoryName || "Erro",
        correctAnswers: 0,
        totalQuestions: quiz.questions.length,
        percentage: 0,
        level: "Fraco",
        userAnswers: answers,
        quizId: quiz.id, // ← NOVO
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleStop() {
    navigation.goBack();
  }

  const hasQuestions = Boolean(quiz?.questions && quiz.questions.length > 0);

  if (!isLoading && (!quiz || !hasQuestions)) {
    const errorColor = theme.colors.error;
    const bgIconColor = errorColor + "15";

    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.colors.background }]}
      >
        <StatusBar style={theme.isDark ? "light" : "dark"} />
        <View style={styles.errorContainer}>
          <View style={styles.card}>
            <Leaf size={140} color={theme.colors.primary} style={styles.bgLeaf} />

            <View style={[styles.iconWrapper, { backgroundColor: bgIconColor }]}>
              <BookOpen size={36} color={errorColor} />
            </View>

            <Text style={styles.title}>Quiz não encontrado</Text>

            <Text style={styles.description}>
              Não foi possível carregar as questões deste quiz. Por favor, retorne à tela
              anterior e tente novamente.
            </Text>

            <Button
              title="Voltar"
              onPress={handleStop}
              variant="primary"
              fullWidth
              icon={<ArrowLeft size={18} color={theme.colors.onPrimary} style={styles.backIcon} />}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (isLoading || !quiz || !hasQuestions) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.colors.background }]}
      >
        <StatusBar style={theme.isDark ? "light" : "dark"} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Carregando quiz...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const displayTitle = categoryName || quiz.categoryName || "Quiz";
  const displayBarTitle =
    quiz.subcategoryName && quiz.subcategoryName !== subcategoryId
      ? quiz.subcategoryName
      : subcategoryName && subcategoryName !== subcategoryId
      ? subcategoryName
      : quiz.subcategoryName || subcategoryName || "Perguntas";
  const displaySubtitle = subtitle || quiz.subcategorySubtitle;

  return (
    <>
      <QuizUI
        title={displayTitle}
        barTitle={displayBarTitle}
        subtitle={displaySubtitle}
        questions={quiz.questions}
        showStopButton={true}
        isSubmitting={isSubmitting}
        quizId={quiz.id}
        onFinish={handleFinish}
        onStop={handleStop}
      />
      <BottomSheetMessage ref={guestSheetRef} config={messageConfig} />
    </>
  );
}

const createStyles = (theme: ITheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    loadingText: {
      ...theme.text("md", "medium", theme.colors.textSecondary),
      marginTop: theme.spacing.md,
    },
    errorContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      padding: theme.spacing.lg,
    },
    card: {
      width: "100%",
      maxWidth: 340,
      backgroundColor: theme.colors.card,
      borderRadius: theme.radius.lg,
      padding: theme.spacing.xl,
      alignItems: "center",
      position: "relative",
      overflow: "hidden",
      borderWidth: 1,
      borderColor: theme.colors.border,
      elevation: 0,
    },
    iconWrapper: {
      width: 72,
      height: 72,
      borderRadius: theme.radius.full,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: theme.spacing.lg,
    },
    backIcon: {
      marginRight: theme.spacing.sm,
    },
    title: {
      ...theme.text("xl", "bold", theme.colors.text),
      textAlign: "center",
      marginBottom: theme.spacing.sm,
    },
    description: {
      ...theme.text("sm", "regular", theme.colors.textSecondary),
      textAlign: "center",
      marginBottom: theme.spacing.xl,
      lineHeight: 20,
    },
    bgLeaf: {
      position: "absolute",
      bottom: -30,
      right: -30,
      opacity: theme.isDark ? 0.03 : 0.06,
      transform: [{ rotate: "45deg" }],
    },
  });
