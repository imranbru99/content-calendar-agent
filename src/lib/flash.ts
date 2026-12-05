export const ERRORS: Record<string, string> = {
  credentials: "Email or password does not match.",
  email: "Enter a valid email address.",
  password: "Use a password between 8 and 72 characters.",
  "password-match": "The password and confirmation do not match.",
  "password-current": "The current password does not match.",
  name: "Enter a name between 2 and 80 characters.",
  taken: "That email is already registered.",
  inactive: "This account is inactive. Ask an admin to restore it.",
  fields: "Check the form and try again.",
  phone: "Phone may include digits, spaces, and + ( ) . - and must be 7 to 30 characters.",
  address: "Address must be 160 characters or fewer.",
  note: "That note is too long for this field.",
  owner: "Choose an active creator.",
  date: "Enter a valid date.",
  weekend: "Pick a weekday. Saturday and Sunday are not slots.",
  "date-range": "Use a weekday within two years of today.",
  "slot-taken": "That creator already has a post on this channel that weekday.",
  status: "Choose idea, drafted, approved, or posted.",
  title: "Enter a title between 2 and 140 characters.",
  body: "A drafted, approved, or posted item needs a body between 20 and 8,000 characters.",
  audience: "Enter an audience between 2 and 180 characters.",
  angle: "Enter an angle between 2 and 240 characters.",
  channel: "Choose an active channel.",
  "channel-missing": "That channel was not found.",
  "channel-taken": "That channel slug is already used.",
  "channel-in-use": "Move the posts off this channel before deleting it.",
  topic: "Choose a topic.",
  "topic-missing": "That topic was not found.",
  "topic-taken": "That topic slug is already used.",
  "topic-in-use": "Move the posts off this topic before deleting it.",
  "post-missing": "That post is not available.",
  template: "Enter a channel template between 40 and 4,000 characters.",
  "template-tokens": "The template must include {topic}, {audience}, and {channel}.",
  kind: "Choose blog, email, or social.",
  "drafter-off": "The drafter is turned off. Turn drafterEnabled on in settings, or write the post by hand.",
  forbidden: "Your role cannot do that.",
  "user-missing": "That user was not found.",
  "user-self": "You cannot delete, deactivate, or change the role on your own account.",
  "user-last-admin": "The studio must keep at least one active admin.",
  "user-has-records": "Delete or reassign this person's posts and topics before deleting the account.",
  "user-admin": "Editors cannot change an admin account.",
  "user-role": "Choose a role you are allowed to assign.",
  slug: "Use a slug of lowercase letters, numbers, and hyphens.",
  "slug-taken": "That slug is already used.",
  excerpt: "Enter a short excerpt between 20 and 280 characters.",
  content: "Enter the article body.",
  quote: "Enter a testimonial quote between 20 and 400 characters.",
  price: "Enter a price such as 0, 18, or 49.",
  features: "Add at least one feature, one per line.",
  setting: "Check the setting values.",
  subject: "Enter a subject between 3 and 120 characters.",
  message: "Enter a message between 10 and 4,000 characters.",
  confirm: "Confirm the deletion before continuing.",
  media: "Enter a media name and a mime type.",
  path: "Path must look like /media/week-grid.svg or /uploads/note.txt.",
  "role-missing": "That role was not found.",
  "sort-order": "Sort order must be a whole number from 0 to 999.",
  blurb: "The channel blurb must be 400 characters or fewer.",
};

export const NOTICES: Record<string, string> = {
  created: "Saved.",
  saved: "Changes saved.",
  deleted: "Deleted.",
  registered: "Account created. You are signed in.",
  "profile-saved": "Profile saved.",
  "password-changed": "Password changed.",
  "settings-saved": "Preferences saved.",
  "contact-sent": "Message received. The studio desk can read it in the app.",
  "notifications-read": "Notifications marked read.",
  drafted: "Draft written from the topic, audience, and channel template. Nothing was sent to a network.",
  queued: "POST_DRAFT queued. Run due jobs to write the post.",
  posted: "Status set to posted. Cadence did not call a channel.",
  "desk-settings-saved": "Studio settings saved.",
  "role-saved": "Role permissions saved.",
  "user-saved": "User account saved.",
  "jobs-ran": "Due jobs finished.",
};

export function flashError(code: string | undefined) {
  if (!code) return null;
  return ERRORS[code] ?? null;
}

export function flashNotice(code: string | undefined) {
  if (!code) return null;
  return NOTICES[code] ?? null;
}

export function jobSummary(processed: string | undefined, completed: string | undefined, failed: string | undefined) {
  if (processed === undefined) return null;
  const values = [processed, completed ?? "0", failed ?? "0"].map((item) => Number(item));
  if (values.some((item) => !Number.isInteger(item) || item < 0 || item > 1000)) return null;
  const [ran, done, bad] = values;
  return `Processed ${ran} due job${ran === 1 ? "" : "s"}: ${done} completed, ${bad} failed.`;
}
