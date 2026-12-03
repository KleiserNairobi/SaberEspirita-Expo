// Tipos para navegação type-safe
import { IDailyWisdom } from "@/types/dailyWisdom";

export type RootStackParamList = {
  Auth: undefined;
  Welcome: undefined;
  App: undefined;
  Banned: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  VerifyEmail: { email: string };
  ForgotPassword: { email?: string };
};

export type AppStackParamList = {
  Tabs: undefined;
  FAQ: undefined;
  Privacy: undefined;
  Terms: undefined;
  Notifications: undefined;
  EmotionalChat: { initialMessage?: string; origin?: "medite" | "ore" } | undefined;
  ScientificChat:
    | {
        initialMessage?: string;
        origin?: "direct" | "lesson" | "glossary";
        lessonId?: string;
      }
    | undefined;
  Glossary: undefined;
  CoursesCatalog: undefined;
  CourseDetails: { courseId: string };
  CourseCurriculum: { courseId: string; autoEnroll?: boolean };
  LessonPlayer: { courseId: string; lessonId: string };
  LessonForum: {
    courseId: string;
    lessonId: string;
    lessonTitle: string;
    anchorQuestion?: string;
    focusTag?: string;
  };
  CourseCertificate: { courseId: string };
  CourseQuiz: {
    categoryId?: string;
    categoryName?: string;
    subcategoryName?: string;
    subtitle?: string;
    courseId: string;
    lessonId: string;
    lessonTitle: string;
    quizId: string;
    exerciseId?: string;
  };
  QuizResult: {
    categoryId?: string;
    categoryName?: string;
    subcategoryName?: string;
    subtitle?: string;
    correctAnswers: number;
    totalQuestions: number;
    percentage: number;
    level: string;
    userAnswers: any[];
    courseId?: string;
    lessonId?: string;
    exerciseId?: string;
  };
  QuizReview: {
    categoryId: string;
    categoryName: string;
    subcategoryName: string;
    subtitle?: string;
    totalQuestions: number;
    percentage: number;
    level: string;
    userAnswers: any[];
    courseId?: string; // Opcional: usado quando é exercício de curso
  };
  Performance: undefined;
  AllPodcasts: undefined;
  PodcastPlayer: { id: string };
  BookletViewer: {
    id: string;
    fileUrl?: string;
    title?: string;
    canShare?: boolean;
    subtitle?: string;
  };
  Reflection: { id: string };
  DailyWisdom: { id?: string; moment?: string; wisdom?: IDailyWisdom; openMomentSelector?: boolean } | undefined;
  MeditationPlayer: { id: string };
};

export type GlossaryStackParamList = {
  AllTerms: undefined;
  TermDetail: { id: string };
};

export type TabParamList = {
  StudyTab: { initialCategory?: string } | undefined;
  FixTab: undefined;
  MeditateTab: undefined;
  PrayTab: undefined;
  AccountTab: undefined;
};

export type PrayStackParamList = {
  PrayHome: undefined;
  AllPrayers: { initialCategory?: string };
  PrayerPrep: {
    id?: string;
    vibrationTarget?: {
      name: string;
      context?: string;
      category?: string;
      requestId?: string;
      notebookIds?: string[];
    };
  };
  Prayer: {
    id: string;
    vibrationTarget?: {
      name: string;
      context?: string;
      category?: string;
      requestId?: string;
      notebookIds?: string[];
    };
  };
  PrayerChain: { initialTab?: "comunidade" | "caderno" | "minhas" } | undefined;
  CreatePrayerRequest: undefined;
  EmotionalChat: { initialMessage?: string; origin?: "medite" | "ore" } | undefined;
};

export type MeditateStackParamList = {
  MeditateHome: undefined;
  DailyWisdom: { id?: string; moment?: string; wisdom?: IDailyWisdom; openMomentSelector?: boolean } | undefined;
  AllReflections: { id?: string };
  Reflection: { id: string };
  AllMeditations: undefined;
  MeditationPlayer: { id: string };
  EmotionalChat: { initialMessage?: string; origin?: "medite" | "ore" } | undefined;
};

export type FixStackParamList = {
  FixHome: undefined;
  Subcategories: {
    categoryId: string;
    categoryName: string;
  };
  Leaderboard: undefined;
  Performance: undefined;
  CourseQuiz: {
    categoryId?: string;
    categoryName?: string;
    subcategoryName?: string;
    subtitle?: string;
    courseId: string;
    lessonId: string;
    lessonTitle: string;
    quizId: string;
    exerciseId?: string;
  };
  DailyQuizHome: undefined;
  DailyQuiz: undefined;
  StandardQuiz: {
    subcategoryId: string;
    categoryId: string;
    categoryName: string;
    subcategoryName: string;
    subtitle?: string;
  };
  QuizResult: {
    categoryId?: string;
    categoryName?: string;
    subcategoryName?: string;
    subtitle?: string;
    correctAnswers: number;
    totalQuestions: number;
    percentage: number;
    level: string;
    userAnswers: any[];
    courseId?: string;
    lessonId?: string;
    exerciseId?: string;
    quizId?: string; // ← NOVO
  };
  QuizReview: {
    categoryId: string;
    categoryName: string;
    subcategoryName: string;
    subtitle?: string;
    totalQuestions: number;
    percentage: number;
    level: string;
    userAnswers: any[];
    courseId?: string; // Opcional: usado quando é exercício de curso
    quizId?: string; // ← NOVO
  };
  TruthOrFalseHome: undefined;
  TruthOrFalseQuestion: undefined;
  TruthOrFalseResult: {
    userAnswer: boolean;
    isCorrect: boolean;
    questionId: string;
    origin?: "home" | "history";
  };
  TruthOrFalseHistory: undefined;
};

// Tipos auxiliares para navegação
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
