export type PaywallSource =
  | "lesson"
  | "trial_completed"
  | "material"
  | "course"
  | "podcast"
  | "meditation"
  | "booklet"
  | "ai_chat"
  | "account"
  | "course_completed";

export interface PaywallContextInfo {
  source?: PaywallSource;
  itemName?: string;
}
