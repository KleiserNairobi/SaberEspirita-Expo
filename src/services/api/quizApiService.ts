import {
  ICategory,
  IQuestionReportPayload,
  IQuiz,
  IQuizHistory,
  IQuizSubmitPayload,
  IQuizSubmitResult,
  ISubcategory,
  IUserDetailedStats,
} from "@/types/quiz";

import apiClient from "./apiClient";
import * as Storage from "@/utils/Storage";
import { useAuthStore } from "@/stores/authStore";

let pendingHistoryPromise: Promise<IQuizHistory[]> | null = null;
let pendingDailyStatsPromise: Promise<any> | null = null;

const LESSON_QUIZ_ID_PREFIXES = [
  "QUIZ-INIC-",
  "QUIZ-EVAN-",
  "QUIZ-LEIS-",
  "QUIZ-MC-",
  "QUIZ-CI-",
  "QUIZ-CULTO-",
  "QUIZ-TP-",
  "QUIZ-EE-",
  "QUIZ-OC-",
  "QUIZ-PI-",
  "QUIZ-ME-",
  "QUIZ-MF-",
  "QUIZ-PE-",
  "QUIZ-CE-",
  "QUIZ-CP-",
  "QUIZ-LE-",
  "QUIZ-NL-",
  "QUIZ-EDM-",
  "EXERCISE-",
];

export function inferQuizHistoryType(
  item: Partial<IQuizHistory>
): "GENERAL" | "LESSON" | "DAILY" {
  const typeUpper = item.quizType?.trim().toUpperCase();
  if (typeUpper === "LESSON" || typeUpper === "DAILY" || typeUpper === "GENERAL") {
    return typeUpper;
  }

  const catUpper = item.categoryId?.trim().toUpperCase() || "";
  const subUpper = item.subcategoryId?.trim().toUpperCase() || "";
  const quizUpper = item.quizId?.trim().toUpperCase() || "";

  if (catUpper === "DAILY" || subUpper.startsWith("DAILY") || quizUpper.startsWith("DAILY")) {
    return "DAILY";
  }

  if (
    catUpper === "COURSE" ||
    quizUpper.includes("-AULA-") ||
    LESSON_QUIZ_ID_PREFIXES.some((prefix) => quizUpper.startsWith(prefix))
  ) {
    return "LESSON";
  }

  return "GENERAL";
}

function parseSingleAlternative(item: any): string {
  if (item === null || item === undefined) return "";
  if (typeof item === "string") return item.trim();
  if (typeof item === "number" || typeof item === "boolean") return String(item);
  if (typeof item === "object") {
    const text =
      item.text ??
      item.label ??
      item.option ??
      item.content ??
      item.title ??
      item.value ??
      item.description ??
      item.statement ??
      item.resposta;

    if (text !== undefined && text !== null) {
      return parseSingleAlternative(text);
    }

    const vals = Object.values(item).filter((v) => typeof v === "string");
    if (vals.length > 0) return String(vals[0]).trim();
  }
  return String(item).trim();
}

function parseAlternatives(raw: any): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.map(parseSingleAlternative).filter((s) => s.length > 0);
  }
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
      try {
        const parsed = JSON.parse(trimmed);
        return parseAlternatives(parsed);
      } catch {
        // Fallthrough
      }
    }
    if (trimmed.includes(";") || trimmed.includes(",")) {
      const sep = trimmed.includes(";") ? ";" : ",";
      return trimmed
        .split(sep)
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
    }
    return [trimmed];
  }
  if (typeof raw === "object" && raw !== null) {
    const values = Object.values(raw);
    if (values.length > 0) {
      return values.map(parseSingleAlternative).filter((s) => s.length > 0);
    }
  }
  return [];
}

export function extractQuestionAlternatives(q: any): string[] {
  if (!q) return [];
  if (typeof q === "string") {
    try {
      const parsed = JSON.parse(q);
      return extractQuestionAlternatives(parsed);
    } catch {
      return [];
    }
  }

  const candidates = [
    q.alternativesJson,
    q.alternatives_json,
    q.alternatives,
    q.options,
    q.choices,
    q.answers,
    q.alternativas,
    q.respostas,
    q.items,
    q.optionList,
    q.alternativeList,
    q.options_list,
    q.alternatives_list,
    q.answer_options,
    q.question_options,
    q.data?.alternativesJson,
    q.data?.alternatives,
    q.data?.options,
    q.payload?.alternativesJson,
    q.payload?.alternatives,
    q.payload?.options,
    q.attributes?.alternativesJson,
    q.attributes?.alternatives,
    q.attributes?.options,
  ];

  for (const candidate of candidates) {
    const result = parseAlternatives(candidate);
    if (result.length > 0) {
      return result;
    }
  }

  return [];
}

export function normalizeQuestion(q: any): any {
  if (!q) {
    return {
      title: "",
      alternatives: [],
      correct: 0,
      explanation: "",
    };
  }

  const alternatives = extractQuestionAlternatives(q);

  const correct =
    typeof q?.correct === "number"
      ? q.correct
      : typeof q?.correctIndex === "number"
      ? q.correctIndex
      : typeof q?.correctAnswerIndex === "number"
      ? q.correctAnswerIndex
      : typeof q?.correct_index === "number"
      ? q.correct_index
      : typeof q?.answerIndex === "number"
      ? q.answerIndex
      : 0;

  return {
    ...q,
    title: q?.title || q?.question || q?.questionText || q?.prompt || "",
    alternatives,
    correct,
    explanation: q?.explanation || "",
  };
}

export function normalizeQuiz(raw: any): IQuiz | null {
  if (!raw) return null;

  // Se raw for embrulhado em data ou quiz
  const target = raw.data || raw.quiz || raw;

  const rawQuestions = Array.isArray(target)
    ? target
    : Array.isArray(target.questions)
    ? target.questions
    : Array.isArray(target.items)
    ? target.items
    : Array.isArray(target.exercicios)
    ? target.exercicios
    : Array.isArray(target.questionsList)
    ? target.questionsList
    : [];

  return {
    ...target,
    idCategory: target.idCategory || target.categoryId || "",
    idSubcategory: target.idSubcategory || target.subcategoryId || "",
    categoryName: target.categoryName || target.category_name || "",
    subcategoryName: target.subcategoryName || target.subcategory_name || target.name || "",
    subcategorySubtitle: target.subcategorySubtitle || target.subcategory_subtitle || target.description || target.subtitle || "",
    questions: rawQuestions.map(normalizeQuestion),
  };
}

export const quizApiService = {
  /**
   * Obtém todas as categorias de quizzes.
   */
  async getCategories(): Promise<ICategory[]> {
    try {
      const response = await apiClient.get<any>("/quizzes/categories");
      const data = response.data;
      if (!data) return [];
      const rawList = Array.isArray(data)
        ? data
        : Array.isArray(data.categories)
        ? data.categories
        : Array.isArray(data.content)
        ? data.content
        : Array.isArray(data.items)
        ? data.items
        : Array.isArray(data.data)
        ? data.data
        : [];

      return rawList
        .filter((cat: any) => {
          const catIdUpper = String(cat.id || cat.categoryId || "").toUpperCase();
          return catIdUpper !== "DAILY" && catIdUpper !== "COURSE";
        })
        .map((cat: any) => {
          const questionCount =
            cat.questionCount ?? cat.totalQuestions ?? cat.question_count ?? cat.questions_count ?? 0;
          const subcategoryCount =
            (cat.subcategoryCount ??
              cat.subcategoriesCount ??
              cat.totalSubcategories ??
              cat.subcategories_count ??
              cat.total_subcategories ??
              (Array.isArray(cat.subcategories) ? cat.subcategories.length : 0)) ||
            (questionCount > 0 ? Math.max(1, Math.round(questionCount / 15)) : 10);

          return {
            ...cat,
            id: String(cat.id || cat.categoryId || ""),
            name: cat.name || cat.title || "",
            questionCount,
            subcategoryCount,
            icon: cat.icon || "",
          };
        });
    } catch (error) {
      console.warn("quizApiService: Erro ao buscar categorias:", error);
      throw error;
    }
  },

  /**
   * Obtém subcategorias de uma categoria específica.
   */
  async getSubcategories(categoryId: string): Promise<ISubcategory[]> {
    if (!categoryId) return [];
    try {
      const response = await apiClient.get<any>(
        `/quizzes/categories/${categoryId}/subcategories`
      );
      const data = response.data;
      if (!data) return [];
      const list = Array.isArray(data)
        ? data
        : Array.isArray(data.subcategories)
        ? data.subcategories
        : Array.isArray(data.content)
        ? data.content
        : Array.isArray(data.items)
        ? data.items
        : Array.isArray(data.data)
        ? data.data
        : [];
      return list.filter((sub: any) => {
        const qCount = sub.questionCount ?? sub.question_count ?? 0;
        return qCount > 0 && sub.description !== "Subcategoria de Quizzes";
      });
    } catch (error) {
      console.warn(`quizApiService: Erro ao buscar subcategorias (${categoryId}):`, error);
      throw error;
    }
  },

  /**
   * Obtém todos os quizzes de uma categoria.
   */
  async getQuizzesByCategory(categoryId: string): Promise<IQuiz[]> {
    if (!categoryId) return [];
    try {
      const response = await apiClient.get<any>(`/quizzes/category/${categoryId}`);
      const data = response.data;
      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.quizzes)
        ? data.quizzes
        : Array.isArray(data?.content)
        ? data.content
        : Array.isArray(data?.data)
        ? data.data
        : [];
      return list.map((q: any) => normalizeQuiz(q)!).filter(Boolean);
    } catch (error) {
      console.warn(`quizApiService: Erro ao buscar quizzes da categoria (${categoryId}):`, error);
      throw error;
    }
  },

  /**
   * Obtém um quiz específico por quizId ou subcategoryId.
   */
  async getQuizById(quizId: string): Promise<IQuiz | null> {
    if (!quizId) return null;
    try {
      const response = await apiClient.get<any>(`/quizzes/${quizId}`);
      if (response.data) return normalizeQuiz(response.data);
    } catch (error) {
      console.warn(`quizApiService: Erro ao buscar quiz via /quizzes/${quizId}, tentando fallback...`);
    }

    try {
      const fallbackResponse = await apiClient.get<any>(`/quizzes/subcategory/${quizId}`);
      if (fallbackResponse.data) return normalizeQuiz(fallbackResponse.data);
    } catch (error) {
      console.warn(`quizApiService: Falha no fallback de quiz ${quizId}:`, error);
    }

    return null;
  },

  /**
   * Obtém o quiz diário para o dia atual.
   */
  async getDailyQuiz(): Promise<IQuiz | null> {
    try {
      const response = await apiClient.get<any>("/quizzes/daily");
      if (response.data) return normalizeQuiz(response.data);
    } catch (error) {
      console.warn("quizApiService: Erro ao buscar quiz diário:", error);
    }
    return null;
  },

  /**
   * Retorna a chave do MMKV para histórico local (pendências offline) isolada por usuário.
   */
  getHistoryStorageKey(userId?: string): string {
    const uid = userId || useAuthStore.getState().user?.uid || "guest";
    return `quiz_local_history_${uid}`;
  },

  /**
   * Retorna a chave do MMKV para cache do histórico remoto já confirmado no backend.
   */
  getRemoteHistoryCacheKey(userId?: string): string {
    const uid = userId || useAuthStore.getState().user?.uid || "guest";
    return `quiz_remote_history_cache_${uid}`;
  },

  /**
   * Obtém estatísticas dedicadas do Desafio Diário via API REST.
   * Deduplica requisições simultâneas em voo para economizar chamadas de rede.
   */
  async getDailyChallengeStats(): Promise<{
    isCompletedToday: boolean;
    currentStreak: number;
    longestStreak: number;
    totalChallenges: number;
    bestAccuracy: number;
  }> {
    if (pendingDailyStatsPromise) {
      return pendingDailyStatsPromise;
    }

    pendingDailyStatsPromise = (async () => {
      let stats = {
        isCompletedToday: false,
        currentStreak: 0,
        longestStreak: 0,
        totalChallenges: 0,
        bestAccuracy: 0,
      };

      let remoteSucceeded = false;

      try {
        const response = await apiClient.get<any>("/quizzes/daily/stats");
        const data = response.data || {};
        stats = {
          isCompletedToday: Boolean(data.isCompletedToday || data.completedToday),
          currentStreak: Number(data.currentStreak || 0),
          longestStreak: Number(data.longestStreak || 0),
          totalChallenges: Number(data.totalChallenges || 0),
          bestAccuracy: Number(data.bestAccuracy || 0),
        };
        remoteSucceeded = true;
      } catch (error) {
        console.warn("quizApiService: Erro ao buscar estatísticas do desafio diário remoto:", error);
      }

      // Se a chamada remota falhou (offline), recorrer ao histórico do MMKV local como fallback
      if (!remoteSucceeded) {
        try {
          const key = this.getHistoryStorageKey();
          const localHistory = Storage.load<IQuizHistory[]>(key) || [];
          const dailyLocal = localHistory.filter(
            (h) =>
              h.completed &&
              (h.categoryId === "DAILY" ||
                h.subcategoryId?.toUpperCase().startsWith("DAILY"))
          );

          if (dailyLocal.length > 0) {
            const todayStr = new Date()
              .toLocaleString("sv-SE", { timeZone: "America/Sao_Paulo" })
              .split(" ")[0];

            const isLocalCompletedToday = dailyLocal.some((h) => {
              if (h.subcategoryId === `DAILY_${todayStr}`) return true;
              if (h.completedAt) {
                const d = new Date(h.completedAt)
                  .toLocaleString("sv-SE", { timeZone: "America/Sao_Paulo" })
                  .split(" ")[0];
                return d === todayStr;
              }
              return false;
            });

            if (isLocalCompletedToday) {
              stats.isCompletedToday = true;
            }
          }
        } catch (e) {
          console.warn("quizApiService: Erro ao ler desafio diário local:", e);
        }
      }

      return stats;
    })();

    pendingDailyStatsPromise.finally(() => {
      setTimeout(() => {
        pendingDailyStatsPromise = null;
      }, 300);
    });

    return pendingDailyStatsPromise;
  },

  /**
   * Submete as respostas de um quiz para processamento e atualização de pontuação.
   */
  async submitQuiz(
    quizId: string,
    payload: IQuizSubmitPayload
  ): Promise<IQuizSubmitResult> {
    let result: IQuizSubmitResult;
    let submittedToServer = false;

    try {
      const response = await apiClient.post<IQuizSubmitResult>(
        `/quizzes/${quizId}/submit`,
        payload
      );
      if (response.data) {
        result = response.data;
        submittedToServer = true;
      } else {
        throw new Error("Sem dados na resposta de submitQuiz");
      }
    } catch (error) {
      console.warn(`quizApiService: Erro ao submeter quiz ${quizId}, gerando resultado local:`, error);
      const totalQuestions = payload.answers?.length || 0;
      const answeredCount =
        payload.answers?.filter(
          (a) =>
            a.selectedIndex !== null &&
            a.selectedIndex !== undefined &&
            a.selectedIndex >= 0
        ).length || 0;
      const percentage =
        totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

      result = {
        quizId,
        score: percentage,
        totalQuestions,
        correctAnswers: answeredCount,
        percentage,
        earnedPoints: 0,
        level:
          percentage >= 90
            ? "Ótimo"
            : percentage >= 70
            ? "Bom"
            : percentage >= 50
            ? "Regular"
            : "Fraco",
        completedAt: new Date().toISOString(),
      };
    } finally {
      pendingHistoryPromise = null;
    }

    // Atualizar caches MMKV locais isolados pelo usuário atual (nunca toca em auth-storage)
    try {
      const uid = useAuthStore.getState().user?.uid || "guest";
      const resolvedType = inferQuizHistoryType({
        quizType: payload.quizType,
        categoryId: payload.categoryId,
        subcategoryId: payload.subcategoryId,
        quizId,
      });

      const serverHistory = (result as any)?.history as IQuizHistory | undefined;
      const newHistoryItem: IQuizHistory = serverHistory
        ? {
            ...serverHistory,
            quizType: serverHistory.quizType || resolvedType,
          }
        : {
            id: result.historyId || `${resolvedType}_${quizId}_${Date.now()}`,
            userId: uid,
            categoryId: payload.categoryId || "",
            subcategoryId: payload.subcategoryId || quizId,
            quizId,
            quizType: resolvedType,
            title: payload.categoryId || "Quiz",
            subtitle: payload.subcategoryId || "Subcategoria",
            completed: true,
            score: result.percentage || result.score || 0,
            totalQuestions: result.totalQuestions || 0,
            correctAnswers: result.correctAnswers || 0,
            percentage: result.percentage || result.score || 0,
            level: result.level || "Bom",
            completedAt: new Date(),
          };

      if (submittedToServer) {
        // Atualiza o espelho remoto local imediatamente para uso offline futuro
        const remoteCacheKey = this.getRemoteHistoryCacheKey(uid);
        const cachedRemote = Storage.load<IQuizHistory[]>(remoteCacheKey) || [];
        const dedupedRemote = [
          newHistoryItem,
          ...cachedRemote.filter((h) => h.id !== newHistoryItem.id),
        ];
        Storage.save(remoteCacheKey, dedupedRemote);

        // Remove eventual pendência offline antiga desse mesmo quiz/subcategoria
        const localKey = this.getHistoryStorageKey(uid);
        const localHistory = Storage.load<IQuizHistory[]>(localKey) || [];
        if (localHistory.length > 0) {
          const cleaned = localHistory.filter((h) => {
            const hType = inferQuizHistoryType(h);
            if (hType === "LESSON") return false;
            return !(
              hType === resolvedType &&
              (h.quizId === quizId ||
                (newHistoryItem.subcategoryId &&
                  h.subcategoryId === newHistoryItem.subcategoryId))
            );
          });
          Storage.save(localKey, cleaned);
        }
      } else if (resolvedType !== "LESSON" && (payload.subcategoryId || quizId)) {
        // Fallback offline: guarda apenas tentativa ainda não sincronizada
        const localKey = this.getHistoryStorageKey(uid);
        const localHistory = Storage.load<IQuizHistory[]>(localKey) || [];
        const offlineItem: IQuizHistory & { synced?: boolean } = {
          ...newHistoryItem,
          synced: false,
        };
        const existingIndex = localHistory.findIndex(
          (h) =>
            inferQuizHistoryType(h) === resolvedType &&
            (h.subcategoryId === offlineItem.subcategoryId || h.quizId === quizId)
        );
        if (existingIndex >= 0) {
          localHistory[existingIndex] = offlineItem;
        } else {
          localHistory.push(offlineItem);
        }
        Storage.save(localKey, localHistory);
      }
    } catch (e) {
      console.warn("quizApiService: Erro ao atualizar histórico local:", e);
    }

    return result;
  },

  /**
   * Obtém o histórico completo de quizzes resolvidos pelo usuário autenticado.
   * Deduplica requisições simultâneas em voo e preserva histórico remoto em cache offline seguro.
   */
  async getUserQuizHistory(): Promise<IQuizHistory[]> {
    if (pendingHistoryPromise) {
      return pendingHistoryPromise;
    }

    pendingHistoryPromise = (async () => {
      const uid = useAuthStore.getState().user?.uid || "guest";
      const remoteCacheKey = this.getRemoteHistoryCacheKey(uid);
      const localKey = this.getHistoryStorageKey(uid);

      let remoteHistory: IQuizHistory[] = [];
      let remoteFetchSucceeded = false;

      try {
        const response = await apiClient.get<any>("/quizzes/history/me");
        const data = response.data;
        if (data) {
          if (Array.isArray(data)) remoteHistory = data;
          else if (Array.isArray(data.history)) remoteHistory = data.history;
          else if (Array.isArray(data.content)) remoteHistory = data.content;
        }
        remoteFetchSucceeded = true;
        Storage.save(remoteCacheKey, remoteHistory);
      } catch (error) {
        console.warn("quizApiService: Erro ao buscar histórico remoto, usando cache local:", error);
        remoteHistory = Storage.load<IQuizHistory[]>(remoteCacheKey) || [];
      }

      try {
        const rawLocal = Storage.load<Array<IQuizHistory & { synced?: boolean }>>(localKey) || [];
        if (rawLocal.length === 0) {
          return remoteHistory;
        }

        const remoteIds = new Set(remoteHistory.map((r) => r.id).filter(Boolean));
        const remoteTypedSubKeys = new Set(
          remoteHistory.map(
            (r) =>
              `${inferQuizHistoryType(r)}:${r.subcategoryId || r.quizId || r.id || ""}`
          )
        );

        // Mantém no histórico local apenas itens não-LESSON e ainda não presentes no remoto
        const pendingLocal = rawLocal.filter((item) => {
          const itemType = inferQuizHistoryType(item);
          if (itemType === "LESSON") return false;
          if (item.id && remoteIds.has(item.id)) return false;

          const typedKey = `${itemType}:${item.subcategoryId || item.quizId || item.id || ""}`;
          // Se o fetch remoto teve sucesso e o item local não é explicitamente offline (synced === false),
          // o backend é a fonte da verdade e evita que lixo antigo sobrescreva/polua o estado.
          if (remoteFetchSucceeded && item.synced !== false) {
            return false;
          }
          if (remoteTypedSubKeys.has(typedKey) && item.synced !== false) {
            return false;
          }
          return true;
        });

        if (remoteFetchSucceeded && pendingLocal.length !== rawLocal.length) {
          Storage.save(localKey, pendingLocal);
        }

        if (pendingLocal.length === 0) {
          return remoteHistory;
        }

        return [...pendingLocal, ...remoteHistory];
      } catch (e) {
        console.warn("quizApiService: Erro ao mesclar histórico local:", e);
      }

      return remoteHistory;
    })();

    pendingHistoryPromise.finally(() => {
      pendingHistoryPromise = null;
    });

    return pendingHistoryPromise;
  },

  /**
   * Obtém o mapa de subcategorias concluídas pelo usuário agrupadas por categoria.
   * Deriva os dados exclusivamente dos registros GENERAL confirmados/válidos.
   */
  async getUserProgress(_userId?: string): Promise<Record<string, string[]>> {
    try {
      const history = await this.getUserQuizHistory();
      if (Array.isArray(history) && history.length > 0) {
        const map: Record<string, string[]> = {};
        for (const item of history) {
          if (inferQuizHistoryType(item) !== "GENERAL") {
            continue;
          }
          if (item.completed && item.subcategoryId) {
            const keys = [
              item.categoryId,
              item.categoryId?.toLowerCase(),
              item.categoryId?.toUpperCase(),
              item.title,
              item.title?.toLowerCase(),
              item.title?.toUpperCase(),
              item.title?.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""),
            ].filter(Boolean) as string[];

            for (const key of keys) {
              if (!map[key]) map[key] = [];
              if (!map[key].includes(item.subcategoryId)) {
                map[key].push(item.subcategoryId);
              }
            }
          }
        }
        return map;
      }
    } catch (e) {
      console.warn("quizApiService: Erro ao obter progresso do usuário via histórico:", e);
    }
    return {};
  },

  /**
   * Obtém as estatísticas detalhadas de desempenho do usuário calculadas a partir do histórico real.
   */
  async getUserDetailedStats(_userId?: string): Promise<IUserDetailedStats> {
    try {
      const history = await this.getUserQuizHistory();
      if (Array.isArray(history) && history.length > 0) {
        const completedItems = history.filter((h) => h.completed);
        const totalQuestions = completedItems.reduce(
          (acc, item) => acc + (item.totalQuestions || 0),
          0
        );
        const totalScorePct = completedItems.reduce(
          (acc, item) => acc + (item.percentage || item.score || 0),
          0
        );
        const accuracyRate =
          completedItems.length > 0
            ? Math.round(totalScorePct / completedItems.length)
            : 0;

        const uniqueDays = new Set(
          completedItems
            .map((item) => {
              if (!item.completedAt) return null;
              return new Date(item.completedAt).toISOString().split("T")[0];
            })
            .filter(Boolean)
        );

        const bestScore = completedItems.reduce(
          (max, item) => Math.max(max, item.percentage || item.score || 0),
          0
        );

        return {
          totalQuestions,
          accuracyRate,
          activeDays: uniqueDays.size,
          bestScore,
          categoriesProgress: [],
        };
      }
    } catch (e) {
      console.warn("quizApiService: Erro ao calcular estatísticas do usuário via histórico:", e);
    }

    return {
      totalQuestions: 0,
      accuracyRate: 0,
      activeDays: 0,
      bestScore: 0,
      categoriesProgress: [],
    };
  },

  /**
   * Envia um reporte de incorreção ou sugestão de melhoria para uma questão.
   */
  async reportQuestion(
    questionId: string,
    payload: IQuestionReportPayload
  ): Promise<void> {
    try {
      await apiClient.post(`/quizzes/questions/${questionId}/report`, payload);
    } catch (error) {
      console.warn(`quizApiService: Erro ao reportar questão ${questionId}:`, error);
      throw error;
    }
  },
};
