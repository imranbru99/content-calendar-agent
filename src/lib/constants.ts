export const POST_STATUSES = ["idea", "drafted", "approved", "posted"] as const;
export const CHANNEL_KINDS = ["blog", "email", "social"] as const;
export const APP_ROLES = ["ADMIN", "STAFF", "USER"] as const;
export const JOB_TYPE = "POST_DRAFT";

const LABELS: Record<string, string> = {
  idea: "Idea",
  drafted: "Drafted",
  approved: "Approved",
  posted: "Posted",
  blog: "Blog",
  email: "Email",
  social: "Social",
  ADMIN: "Admin",
  STAFF: "Editor",
  USER: "Creator",
  pending: "Pending",
  processing: "Processing",
  completed: "Completed",
  failed: "Failed",
  POST_DRAFT: "Post draft",
};

export function labelOf(value: string) {
  return LABELS[value] ?? value;
}
