export type PrayerRequestCategory =
  | "SAUDE"
  | "FAMILIA"
  | "PAZ"
  | "LUTO"
  | "ANIMO"
  | "GRATIDAO";

export type PrayerRequestStatus =
  | "ACTIVE"
  | "EXPIRED"
  | "DELETED"
  | "HIDDEN_BY_MODERATION"
  | "THANKED";

export type PrayerSupportType =
  | "ENVIANDO_LUZ"
  | "EM_PRECE"
  | "PAZ_E_FORCA"
  | "FORCA_E_FE"
  | "GRATIDAO";

export type FeedSortOption = "aguardando" | "recentes";

export interface PrayerRequestItem {
  id: string;
  category: PrayerRequestCategory;
  content: string;
  isAnonymous: boolean;
  status: PrayerRequestStatus;
  durationDays: number;
  expiresAt: string;
  renewedCount: number;
  intercessionsCount: number;
  systemWelcome: boolean;
  gratitudeSentAt?: string | null;
  createdAt: string;
  authorDisplayName: string;
  authorInitials?: string | null;
  isMine: boolean;
  hasVibrated: boolean;
  todaySupportReaction?: PrayerSupportType | null;
  supportCounts: Record<string, number>;
  canRenew: boolean;
  daysRemaining: number;
}

export interface PrayerChainPage {
  content: PrayerRequestItem[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  last?: boolean;
}

export interface PrayerChainSummary {
  vibrationsReceived: number;
  vibrationsOffered: number;
  waitingRequestsCount: number;
  myRequests: PrayerRequestItem[];
}

export interface CreatePrayerRequestPayload {
  category: PrayerRequestCategory;
  content: string;
  durationDays: 7 | 14;
  isAnonymous: boolean;
}

export interface ReportPrayerRequestPayload {
  reason: string;
  details?: string;
}

export interface VibrationNotebookItem {
  id: string;
  personName: string;
  reason?: string | null;
  isActive: boolean;
  totalVibrations: number;
  lastVibratedDate?: string | null;
  vibratedToday: boolean;
  lastPrayedDate?: string | null;
  prayedToday?: boolean;
  createdAt: string;
}

export interface CreateNotebookItemPayload {
  personName: string;
  reason?: string;
}

export interface VibrationTargetParams {
  name: string;
  context?: string;
  category?: PrayerRequestCategory | string;
  requestId?: string;
  notebookIds?: string[];
}

export function mapRequestCategoryToPrayerMoment(
  category?: PrayerRequestCategory | string
): string {
  switch (category) {
    case "SAUDE":
      return "POR-CURA";
    case "PAZ":
      return "POR-PAZ";
    case "ANIMO":
      return "POR-ANIMO";
    case "GRATIDAO":
      return "POR-GRATIDAO";
    case "FAMILIA":
    case "LUTO":
    default:
      return "POR-ALGUEM";
  }
}

export const PRAYER_CATEGORY_META: Record<
  PrayerRequestCategory,
  { label: string; colorKey: "primary" | "success" | "warning" | "reflection" }
> = {
  SAUDE: { label: "Saúde", colorKey: "success" },
  FAMILIA: { label: "Família", colorKey: "primary" },
  PAZ: { label: "Paz Interior", colorKey: "reflection" },
  LUTO: { label: "Luto", colorKey: "reflection" },
  ANIMO: { label: "Ânimo", colorKey: "warning" },
  GRATIDAO: { label: "Gratidão", colorKey: "primary" },
};

export const PRAYER_SUPPORT_OPTIONS: Array<{
  type: PrayerSupportType;
  label: string;
}> = [
  { type: "ENVIANDO_LUZ", label: "Enviando luz" },
  { type: "EM_PRECE", label: "Estou em prece por você" },
  { type: "PAZ_E_FORCA", label: "Paz e serenidade" },
  { type: "FORCA_E_FE", label: "Força e fé" },
];
