import React, { useEffect, useMemo, useRef, useState } from "react";

import { ActivityIndicator, Share, Text, TouchableOpacity, View } from "react-native";

import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  Award,
  BarChart2,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  MessageCircle,
  PlayCircle,
  Sparkles,
  Star,
} from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BottomSheetMessage } from "@/components/BottomSheetMessage";
import { BottomSheetMessageConfig } from "@/components/BottomSheetMessage/types";
import { ContentSheet } from "@/components/ContentSheet";
import { HeroHeader } from "@/components/HeroHeader";
import { useCourseProgress } from "@/hooks/queries/useCourseProgress";
import { useCourse, useCourseMaterials } from "@/hooks/queries/useCourses";
import { useLessons } from "@/hooks/queries/useLessons";
import { useAppTheme } from "@/hooks/useAppTheme";
import { AppStackParamList } from "@/routers/types";
import { useAuthStore } from "@/stores/authStore";
import { APP_STORE_URL, PLAY_STORE_URL } from "@/utils/constants";
import { shareCourse } from "@/utils/sharing";
import { prefetchImages } from "@/utils/imagePrefetch";
import {
  getCourseActiveLesson,
  getLessonSlideProgress,
} from "@/utils/lessonProgressStorage";
import { getFooterVerticalPadding } from "@/utils/layout";
import { getCoursePedagogicalProfile } from "@/utils/coursePedagogy";

import { CourseMaterialsTab } from "./components/CourseMaterialsTab";
import { createStyles } from "./styles";

type NavigationProp = NativeStackNavigationProp<AppStackParamList>;

export function CourseDetailsScreen() {
  const { theme } = useAppTheme();
  const insets = useSafeAreaInsets();
  const styles = createStyles(theme);
  const route = useRoute<any>();
  const navigation = useNavigation<NavigationProp>();
  const { courseId } = route.params || {};

  // React Query Fetch
  const { data: course, isLoading: isLoadingCourse } = useCourse(courseId);
  const { data: progress, isLoading: isLoadingProgress } = useCourseProgress(courseId);
  const { data: materials, isLoading: isLoadingMaterials } = useCourseMaterials(courseId);

  const totalMaterials =
    (materials?.booklets?.length || 0) +
    (materials?.podcasts?.length || 0) +
    (materials?.reflections?.length || 0) +
    (materials?.meditations?.length || 0);

  // Prefetch automático e deduplicado da capa do curso ao carregar os detalhes
  React.useEffect(() => {
    if (course?.imageUrl) {
      prefetchImages([course.imageUrl]);
    }
  }, [course?.imageUrl]);

  // Queries para a aba de currículo
  const { data: lessons = [], isLoading: isLoadingLessons } = useLessons(courseId);

  const { user } = useAuthStore();
  const activeLocal = getCourseActiveLesson(user?.uid, courseId);
  const isEnrolled =
    Boolean(progress) ||
    Boolean(activeLocal) ||
    Boolean(progress?.startedAt) ||
    Boolean((progress as any)?.enrolledAt);

  const [activeTab, setActiveTab] = useState<"about" | "lessons" | "materials">("about");

  async function handleShare() {
    if (!course) return;
    try {
      await shareCourse(course);
    } catch (error) {
      console.error("Erro ao compartilhar curso:", error);
    }
  }

  // Modal de Metodologia
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const [messageConfig, setMessageConfig] = useState<BottomSheetMessageConfig | null>(
    null
  );

  function handleOpenMethodology() {
    setMessageConfig({
      type: "info",
      title: "Entenda nossa pedagogia",
      textAlign: "left",
      message:
        "Nossas séries espirituais foram desenvolvidas com uma metodologia própria, pensada para transformar o estudo em uma experiência reflexiva, ativa e acolhedora.\n\n" +
        "Como cada curso atende a um público e a um momento diferente da jornada — desde o primeiro contato até estudos temáticos mais aprofundados —, cada série possui sua própria proposta pedagógica:\n\n" +
        "• Formatos sob medida: Recursos como materiais complementares, atividades de fixação, emissão de certificado ou fórum reflexivo variam conforme os objetivos da série, permitindo que cada tema seja vivenciado com a leveza ou a densidade adequada.\n\n" +
        "• Pausas reflexivas (...): Textos que terminam em reticências são intencionais. Funcionam como convites para respirar, interiorizar o conteúdo e conectá-lo à sua própria vida no ritmo de cada slide.\n\n" +
        "• Jornada no seu ritmo: As aulas seguem uma progressão pensada para que você descubra os ensinamentos com serenidade e liberdade de consciência.\n\n" +
        "Aqui, você não apenas lê:\nvocê reflete, compreende e transforma.",
      primaryButton: {
        label: "FECHAR",
        onPress: () => {
          bottomSheetRef.current?.dismiss();
        },
      },
    });
    bottomSheetRef.current?.present();
  }

  const isComingSoon = course?.status === "COMING_SOON";
  const isLegacy = course?.status === "LEGACY" || course?.allowNewEnrollments === false;

  useEffect(() => {
    if (course && !isEnrolled && isLegacy) {
      setMessageConfig({
        type: "warning",
        title: "Edição Encerrada",
        message:
          "Esta edição foi encerrada e substituída por uma versão revisada. Recomendamos iniciar a nova jornada de estudos.",
        primaryButton: {
          label: "IR PARA NOVA EDIÇÃO",
          onPress: () => {
            bottomSheetRef.current?.dismiss();
            navigation.replace("CourseDetails", { courseId: "COURSE-00008" });
          },
        },
        secondaryButton: {
          label: "FECHAR",
          onPress: () => {
            bottomSheetRef.current?.dismiss();
          },
        },
      });
      setTimeout(() => {
        bottomSheetRef.current?.present();
      }, 500);
    }
  }, [course, isEnrolled, navigation]);

  // Loading unificado: aguarda curso, progresso e lições
  const loading = isLoadingCourse || isLoadingProgress || isLoadingLessons;

  // Calcular progresso real
  const completedCount = progress?.completedLessons?.length || 0;
  const totalLessons = course?.lessonCount || 0;

  const slideProg = activeLocal?.lessonId
    ? getLessonSlideProgress(user?.uid, activeLocal.lessonId)
    : null;
  const currentFraction =
    slideProg && slideProg.totalSlides > 0 && slideProg.slideIndex > 0
      ? (slideProg.slideIndex + 1) / slideProg.totalSlides
      : 0;

  let userProgress = 0;
  if (totalLessons > 0) {
    userProgress = Math.min(
      Math.round(((completedCount + currentFraction) / totalLessons) * 100),
      100
    );
  } else if ((progress as any)?.progressPercentage !== undefined) {
    userProgress = (progress as any).progressPercentage;
  }
  if (userProgress === 0 && (Boolean(slideProg?.slideIndex) || completedCount > 0)) {
    userProgress = 1;
  }

  // Dados de certificação, exercícios e fórum
  const hasCertification = course?.certification?.enabled || false;
  const exerciseCount =
    course?.stats?.exerciseCount ?? (course as any)?.exerciseCount ?? 0;
  const hasForum = Boolean(
    course?.hasForum || lessons.some((l) => Boolean(l.forumEnabled))
  );

  const pedagogicalProfile = useMemo(
    () => getCoursePedagogicalProfile(course),
    [course]
  );
  const pedagogicalSupportText = pedagogicalProfile.supportText;

  // Formatação de duração (igual ao CourseCard)
  const workloadMinutes = course?.workloadMinutes || 0;
  const hours = Math.floor(workloadMinutes / 60);
  const minutes = workloadMinutes % 60;
  const durationText = hours > 0 ? `${hours}h ${minutes}min` : `${minutes} min`;

  function handleGoBack() {
    navigation.goBack();
  }

  function handleStartCourse() {
    if (isComingSoon) return;
    navigation.navigate("CourseCurriculum", { courseId, autoEnroll: true });
  }

  if (loading) {
    return (
      <View
        style={[styles.container, { justifyContent: "center", alignItems: "center" }]}
      >
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (!course) {
    return (
      <View
        style={[styles.container, { justifyContent: "center", alignItems: "center" }]}
      >
        <Text style={{ color: theme.colors.text }}>Série espiritual não encontrada.</Text>
        <TouchableOpacity onPress={handleGoBack} style={{ marginTop: 20 }}>
          <Text style={{ color: theme.colors.primary }}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const numericRating = Number(course.averageRating ?? course.rating ?? 0);
  const hasValidRating = Number.isFinite(numericRating) && numericRating > 0;

  return (
    <View style={styles.container}>
      <HeroHeader
        imageUrl={course.imageUrl}
        title={course.title}
        onBack={handleGoBack}
        onShare={handleShare}
      />

      <ContentSheet>
        {/* Metadados da Série */}
        <View style={styles.metadataRow}>
          {/* Aulas */}
          <View style={styles.metadataItem}>
            <BookOpen size={12} color={theme.colors.muted} />
            <Text style={styles.metadataText}>{course.lessonCount} aulas</Text>
          </View>

          <Text style={styles.metadataSeparator}>•</Text>

          {/* Duração */}
          <View style={styles.metadataItem}>
            <Clock size={12} color={theme.colors.muted} />
            <Text style={styles.metadataText}>{durationText}</Text>
          </View>

          <Text style={styles.metadataSeparator}>•</Text>

          {/* Nível */}
          <View style={styles.metadataItem}>
            <BarChart2 size={12} color={theme.colors.muted} />
            <Text style={styles.metadataText}>
              {course.difficultyLevel || "Iniciante"}
            </Text>
          </View>

          <Text style={styles.metadataSeparator}>•</Text>

          {/* Perfil Pedagógico */}
          <View style={styles.metadataItem}>
            <Sparkles size={12} color={theme.colors.muted} />
            <Text style={styles.metadataText}>
              {pedagogicalProfile.label}
            </Text>
          </View>

          {/* Média de Avaliação (se houver) */}
          {hasValidRating && (
            <>
              <Text style={styles.metadataSeparator}>•</Text>
              <View style={styles.metadataItem}>
                <Star size={12} color={theme.colors.muted} fill={theme.colors.muted} />
                <Text style={styles.metadataText}>
                  {numericRating.toFixed(1)}/5
                </Text>
              </View>
            </>
          )}
        </View>

        {/* SELETOR DE ABAS (SOBRE, AULAS E MATERIAIS) */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === "about" && styles.activeTabButton]}
            onPress={() => setActiveTab("about")}
          >
            <Text style={[styles.tabText, activeTab === "about" && styles.activeTabText]}>
              Sobre
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === "lessons" && styles.activeTabButton]}
            onPress={() => setActiveTab("lessons")}
          >
            <Text
              style={[styles.tabText, activeTab === "lessons" && styles.activeTabText]}
            >
              Aulas ({course.lessonCount || 0})
            </Text>
          </TouchableOpacity>
          {totalMaterials > 0 && (
            <TouchableOpacity
              style={[
                styles.tabButton,
                activeTab === "materials" && styles.activeTabButton,
              ]}
              onPress={() => setActiveTab("materials")}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === "materials" && styles.activeTabText,
                ]}
              >
                Materiais ({totalMaterials})
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* ABA SOBRE */}
        {activeTab === "about" && (
          <View style={{ gap: theme.spacing.md }}>
            {/* DESCRIPTION */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Sobre a Série</Text>
              <Text style={styles.descriptionText}>
                {course.description || "Sem descrição disponível."}
              </Text>
            </View>

            {/* PREREQUISITES */}
            {course.prerequisites && course.prerequisites.length > 0 && (
              <View style={styles.prerequisitesCard}>
                <View style={styles.prerequisitesHeader}>
                  <BookMarked size={18} color={theme.colors.primary} />
                  <Text style={styles.prerequisitesTitle}>Antes de começar</Text>
                </View>
                <View style={styles.prerequisitesList}>
                  {course.prerequisites.map((item, index) => (
                    <View key={index} style={styles.prerequisiteItem}>
                      <Text style={styles.prerequisiteBullet}>•</Text>
                      <Text style={styles.prerequisiteText}>{item}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* LEARNING OBJECTIVES */}
            {course.learningObjectives && course.learningObjectives.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Objetivos da Série</Text>
                <View style={styles.objectivesList}>
                  {course.learningObjectives.map((objective, index) => (
                    <View key={index} style={styles.objectiveItem}>
                      <View style={styles.objectiveIcon}>
                        <CheckCircle2 size={18} color={theme.colors.primary} />
                      </View>
                      <Text style={styles.objectiveText}>{objective}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* METHODOLOGY CALLOUT */}
            <View style={styles.methodologySection}>
              <Text style={styles.methodologyTitle}>Como vamos estudar</Text>
              <Text style={styles.methodologyText}>
                {pedagogicalSupportText}{" "}
                <Text style={styles.methodologyLink} onPress={handleOpenMethodology}>
                  Saiba mais
                </Text>
              </Text>
            </View>

            {/* STATS LIST (2 COLUNAS) */}
            <View style={styles.statsList}>
              {/* Aulas */}
              <View style={styles.statItem}>
                <View style={styles.iconCircle}>
                  <BookOpen size={16} color={theme.colors.primary} />
                </View>
                <Text style={styles.statText}>{course.lessonCount || 0} Aulas</Text>
              </View>

              {/* Duração */}
              <View style={styles.statItem}>
                <View style={styles.iconCircle}>
                  <Clock size={16} color={theme.colors.primary} />
                </View>
                <Text style={styles.statText}>{durationText}</Text>
              </View>

              {/* Nível */}
              <View style={styles.statItem}>
                <View style={styles.iconCircle}>
                  <BarChart2 size={16} color={theme.colors.primary} />
                </View>
                <Text style={styles.statText}>
                  {course.difficultyLevel || "Iniciante"}
                </Text>
              </View>

              {/* Exercícios / Perfil Pedagógico */}
              <View style={styles.statItem}>
                <View style={styles.iconCircle}>
                  {exerciseCount > 0 ? (
                    <FileText size={16} color={theme.colors.primary} />
                  ) : (
                    <Sparkles size={16} color={theme.colors.primary} />
                  )}
                </View>
                <Text style={styles.statText}>
                  {exerciseCount > 0
                    ? `${exerciseCount} Exercícios`
                    : "Estudo reflexivo"}
                </Text>
              </View>

              {/* Fórum */}
              <View style={styles.statItem}>
                <View style={styles.iconCircle}>
                  <MessageCircle size={16} color={theme.colors.primary} />
                </View>
                <Text style={styles.statText}>
                  {hasForum ? "Fórum ativo" : "Sem fórum"}
                </Text>
              </View>

              {/* Avaliação */}
              <View style={styles.statItem}>
                <View style={styles.iconCircle}>
                  <Star
                    size={16}
                    color={theme.colors.primary}
                    fill={hasValidRating ? theme.colors.primary : "none"}
                  />
                </View>
                <Text style={styles.statText}>
                  {hasValidRating
                    ? `${numericRating.toFixed(1)}/5`
                    : "Seja o primeiro"}
                </Text>
              </View>
            </View>

            {/* REQUISITOS PARA CERTIFICADO */}
            {hasCertification ? (
              <View style={styles.requirementsCard}>
                <View style={styles.requirementsHeader}>
                  <Award size={20} color={theme.colors.warning} />
                  <Text style={styles.requirementsTitle}>Emite Certificado</Text>
                </View>
                <View style={styles.requirementsList}>
                  <View style={styles.requirementItem}>
                    <Text style={styles.requirementBullet}>•</Text>
                    <Text style={styles.requirementText}>
                      {course.certification?.requiredLessonsPercent ?? 100}% das aulas
                      concluídas
                    </Text>
                  </View>
                  <View style={styles.requirementItem}>
                    <Text style={styles.requirementBullet}>•</Text>
                    <Text style={styles.requirementText}>
                      {course.certification?.requiredExercisesPercent ?? 100}% dos
                      exercícios com nota ≥ {course.certification?.minimumGrade ?? 70}%
                    </Text>
                  </View>
                </View>
              </View>
            ) : (
              <View style={[styles.requirementsCard, styles.noCertificateCard]}>
                <View style={styles.requirementsHeader}>
                  <Sparkles size={20} color={theme.colors.primary} />
                  <Text
                    style={[
                      styles.requirementsTitle,
                      { color: theme.colors.text },
                    ]}
                  >
                    {pedagogicalProfile.kind === "reflective"
                      ? "Estudo Livre & Reflexivo"
                      : "Sem Certificação Formal"}
                  </Text>
                </View>
                <Text style={styles.noCertificateText}>
                  {pedagogicalProfile.kind === "reflective"
                    ? "Esta série prioriza a escuta sensível e o acolhimento, sem avaliações ou exigência de certificado formal."
                    : "Esta série é focada no estudo contínuo e na fixação de conhecimento, sem emissão de certificado formal."}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* ABA AULAS (CARDÁPIO DE LEITURA) */}
        {activeTab === "lessons" && (
          <View style={styles.objectivesList}>
            {lessons.map((lesson, index) => (
              <View key={`${lesson.id}_${index}`} style={styles.objectiveItem}>
                <View style={styles.objectiveIcon}>
                  <PlayCircle size={18} color={theme.colors.primary} />
                </View>
                <Text style={styles.objectiveText}>
                  {index + 1}. {lesson.title} ({lesson.durationMinutes} min)
                </Text>
              </View>
            ))}
            {lessons.length === 0 && (
              <Text
                style={{
                  textAlign: "center",
                  color: theme.colors.textSecondary,
                  marginTop: 40,
                }}
              >
                Nenhuma aula encontrada.
              </Text>
            )}
          </View>
        )}

        {/* ABA MATERIAIS */}
        {activeTab === "materials" && (
          <CourseMaterialsTab courseId={courseId} interactive={false} />
        )}
      </ContentSheet>

      {/* FIXED FOOTER */}
      <View
        style={[
          styles.footer,
          getFooterVerticalPadding(insets, theme.spacing.md),
        ]}
      >
        {isComingSoon ? (
          <View style={styles.disabledButton}>
            <Text style={styles.disabledButtonText}>EM BREVE</Text>
          </View>
        ) : isEnrolled ? (
          <TouchableOpacity style={styles.primaryButton} onPress={handleStartCourse}>
            <Text style={styles.primaryButtonText}>
              {userProgress === 100 ? "VER CURRÍCULO" : "CONTINUAR SÉRIE"}
            </Text>
          </TouchableOpacity>
        ) : isLegacy ? (
          <View style={styles.footerButtons}>
            <TouchableOpacity
              style={[styles.primaryButton, styles.flexButton]}
              onPress={() =>
                navigation.replace("CourseDetails", { courseId: "COURSE-00008" })
              }
            >
              <Text style={styles.primaryButtonText}>IR PARA NOVA EDIÇÃO</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={styles.primaryButton} onPress={handleStartCourse}>
            <Text style={styles.primaryButtonText}>INICIAR SÉRIE</Text>
          </TouchableOpacity>
        )}
      </View>

      <BottomSheetMessage ref={bottomSheetRef} config={messageConfig} />
    </View>
  );
}
