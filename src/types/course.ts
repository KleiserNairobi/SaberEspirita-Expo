import { IGlossaryTerm } from "./glossary";

export interface ICourse {
  id: string;
  title: string;
  description: string;
  order: number;
  learningObjectives?: string[];
  prerequisites?: string[];
  workloadMinutes: number;
  difficultyLevel: CourseDifficultyLevel;
  author: string;
  lessonCount: number;
  imageUrl?: string | number;
  categoryId?: string;
  releaseYear?: number;
  featured?: boolean;
  isPremium?: boolean;
  status: CourseStatus;
  allowNewEnrollments?: boolean;
  certification: {
    enabled: boolean;
    minimumGrade: number;
    requiredLessonsPercent: number;
    requiredExercisesPercent: number;
  };
  rating?: number;
  averageRating?: number;
  ratingCount?: number;
  hasForum?: boolean;
  stats?: {
    exerciseCount: number;
    totalDurationMinutes: number;
    enrolledStudents?: number;
    completionRate?: number;
  };
  pedagogicalProfile?: PedagogicalProfileType | string;
}

export type PedagogicalProfileType =
  | "introductory"
  | "reflective"
  | "mixed"
  | "formative"
  | "advanced";

export type SpecialElementType =
  | "source_in_focus"
  | "dialogue_with_codification"
  | "comparative_study"
  | "essential_distinction"
  | "what_the_work_does_not_say"
  | "practical_application"
  | "guided_reflection";

export interface ISpecialElement {
  type: SpecialElementType;
  content: string;
}

export interface IPremiumSlideReferences {
  obraPrincipal?: string;
  codificacao?: string;
  complementar?: string;
  biblica?: string;
}

export interface IPremiumSlide extends Omit<ISlide, "references"> {
  slideNumber?: number;
  learningGoal?: string;
  emotion?: string;
  commonMisunderstanding?: string;
  microStory?: string;
  specialElement?: ISpecialElement;
  references?: IPremiumSlideReferences;
}

export interface IMainWorkInfo {
  title: string;
  author: string;
  psychography?: string;
}

export interface ICognitiveIntensity {
  level: "introdutório" | "intermediário" | "avançado";
  description?: string;
}

export interface ILesson {
  id: string;
  courseId: string;
  moduleId?: string;
  title: string;
  description?: string;
  order: number;
  isPremium?: boolean;
  slides: (ISlide | IPremiumSlide)[];
  durationMinutes: number;
  source?: string;
  chapter?: string;
  forumEnabled?: boolean;
  forumPrompt?: string | null;
  forumFocusTag?: string | null;
  status: LessonStatus;
  videoUrl?: string;
  audioUrl?: string;
  supplementaryMaterials?: ISupplementaryMaterial[];
  reflectionQuestions?: IReflectionQuestion[];
  glossary?: IGlossaryTerm[];
}

export interface IPremiumLesson extends ILesson {
  subtitle?: string;
  mainWork?: IMainWorkInfo;
  theme?: string;
  objective?: string;
  cognitiveIntensity?: ICognitiveIntensity;
  premiumDifferential?: string;
  narrativeStrategy?: string;
  slides: IPremiumSlide[];
}

export interface ISlideImage {
  url: string;
  caption?: string;
  alt?: string;
  aspectRatio?: number;
}

export interface ISlide {
  slideType?: SlideType;
  title: string;
  content: string;
  image?: ISlideImage;
  imagePrompt?: string;
  highlights?: { title: string; content: string }[];
  references?: {
    kardeciana?: string;
    biblica?: string;
  };
  glossary?: IGlossaryTerm[];
}

export interface IReflectionQuestion {
  question: string;
  focus: "Autoconhecimento" | "Aplicação prática" | "Transformação moral";
}

export interface IUserCourseProgress {
  userId: string;
  courseId: string;

  // Progresso de Aulas
  lastLessonId?: string;
  completedLessons: string[];
  // lessonsCompletionPercent: number; // REMOVED (Calculated on frontend)

  // ✅ NOVO - Exercícios Pendentes (REMOVIDO: Agora calculado dinamicamente)
  // pendingExercises: string[];

  // ✅ NOVO - Progresso de Exercícios
  exerciseResults: IExerciseResult[];
  // exercisesCompletionPercent: number; // REMOVED (Calculated on frontend)

  // ✅ NOVO - Nota Final
  finalGrade?: number;

  // ✅ NOVO - Certificação
  certificateEligible: boolean;
  certificateIssued: boolean;
  certificateIssuedAt?: Date;
  certificateUrl?: string;

  // Timestamps
  startedAt: Date;
  lastAccessedAt: Date;
  completedAt?: Date;

  // Campos Desnormalizados (Prevenção de N+1)
  courseTitle?: string;
  courseLessonCount?: number;
  lastLessonTitle?: string;
  lastLessonOrder?: number;
}

export type CourseDifficultyLevel = "Iniciante" | "Intermediário" | "Avançado";

export type CourseStatus = "PUBLISHED" | "COMING_SOON" | "DRAFT" | "LEGACY";

export type LessonStatus = "PUBLISHED" | "COMING_SOON" | "DRAFT";

export type SlideType = string;

export interface ICourseCategory {
  id: string;
  name: string;
  description?: string;
  iconName?: string;
}

// ✅ NOVO - Exercícios
export interface IExercise {
  id: string;
  courseId: string;
  lessonId?: string;
  moduleId?: string;
  title: string;
  description?: string;
  order: number;
  type: ExerciseType;
  weight: number;
  passingGrade: number;
  maxAttempts?: number;
  timeLimit?: number;
  status: ExerciseStatus;
  quizId?: string;
  essayQuestions?: IEssayQuestion[];
  createdAt: Date;
  updatedAt: Date;
}

export type ExerciseType = "QUIZ" | "TRUE_FALSE" | "ESSAY" | "MIXED";

export type ExerciseStatus = "PUBLISHED" | "COMING_SOON" | "DRAFT";

export interface IEssayQuestion {
  id: string;
  question: string;
  expectedAnswer?: string;
  maxWords?: number;
  minWords?: number;
}

export interface IExerciseResult {
  exerciseId: string;
  attempts: IExerciseAttempt[];
  bestScore: number;
  passed: boolean;
  completedAt?: Date;
}

export interface IExerciseAttempt {
  attemptNumber: number;
  score: number;
  answers: unknown[];
  startedAt: Date;
  completedAt: Date;
  timeSpent: number;
}

export interface ISubmitExerciseAnswer {
  questionId?: string;
  essayAnswer?: string;
  selectedOptionIds?: string[];
  selectedTrueFalse?: Record<string, boolean>;
}

export interface ISubmitExercisePayload {
  score: number;
  answersJson?: string;
  timeSpentSeconds?: number;
  answers?: ISubmitExerciseAnswer[];
}

export interface IExerciseSubmissionResult {
  attemptId?: string;
  exerciseId: string;
  score: number;
  passed: boolean;
  attemptNumber: number;
  feedback?: string;
  answersSummary?: unknown;
  submittedAt: string;
}

// ✅ NOVO - Material Complementar
export interface ISupplementaryMaterial {
  id: string;
  title: string;
  description?: string;
  type: MaterialType;
  url?: string;
  fileUrl?: string;
  content?: string;
  order: number;
}

export type MaterialType = "PDF" | "LINK" | "TEXT" | "VIDEO" | "AUDIO" | "REFERENCE";

// ✅ NOVO - Certificados
export interface ICertificate {
  id: string;
  userId: string;
  courseId: string;
  studentName: string;
  studentEmail: string;
  studentDocument?: string;
  courseTitle: string;
  courseAuthor: string;
  courseWorkloadMinutes: number;
  finalGrade: number;
  lessonsCompleted: number;
  exercisesCompleted: number;
  certificateNumber: string;
  issuedAt: Date;
  pdfUrl: string;
  validationCode: string;
  validationUrl: string;
}

// ✅ NOVO - Materiais Complementares do Curso (Apostilas, Podcasts, Reflexões, Meditações)
export type { IBooklet } from "./booklet";

export interface ICourseMaterialsResponse {
  booklets: import("./booklet").IBooklet[];
  podcasts: import("./podcast").IPodcast[];
  reflections: import("./reflection").IReflection[];
  meditations: import("./meditate").IMeditation[];
}

