export const PERMISSIONS = [
  {
    key: "posts.read.own",
    name: "Read own posts",
    description: "View the signed-in creator's calendar, topics, and posts.",
  },
  {
    key: "posts.write.own",
    name: "Edit own posts",
    description: "Create and update the signed-in creator's posts, personal topics, and draft requests.",
  },
  {
    key: "posts.read.all",
    name: "Read all posts",
    description: "View every creator's calendar and posts.",
  },
  {
    key: "posts.write.all",
    name: "Edit all posts",
    description: "Create, update, and delete posts for any creator.",
  },
  {
    key: "channels.manage",
    name: "Manage channels",
    description: "Edit channel names and the templates the drafter fills in.",
  },
  {
    key: "topics.manage",
    name: "Manage all topics",
    description: "Edit shared topics and topics owned by any creator.",
  },
  {
    key: "users.read",
    name: "Read users",
    description: "View the user directory.",
  },
  {
    key: "users.write",
    name: "Edit users",
    description: "Create and update user accounts. Does not include deletion.",
  },
  {
    key: "users.delete",
    name: "Delete users",
    description: "Remove user accounts. Admins only.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the POST_DRAFT queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due jobs and enqueue POST_DRAFT work.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change studio settings and the drafterEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit blog",
    description: "Publish and edit marketing articles. These are separate from planned posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit pricing plans, testimonials, and the media register.",
  },
  {
    key: "notifications.read",
    name: "Read all notifications",
    description: "View notifications across accounts.",
  },
  {
    key: "audit.read",
    name: "Read audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.posts",
    name: "Export posts",
    description: "Download the post register as CSV.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["posts.read.own", "posts.write.own"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}
