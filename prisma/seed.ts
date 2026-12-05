import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { composeDraft } from "../src/lib/draft";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";
import { atNoonUtc } from "../src/lib/planner";

const prisma = new PrismaClient();

const channels = [
  {
    slug: "studio-blog",
    name: "Studio blog",
    kind: "blog",
    blurb: "A long page on the studio site. Cadence stores the draft. You paste it into the blog when it is ready.",
    template: `{date} — {channel}

{audience} keep asking for a longer take on {topic}. This {channel} essay is that take.

{angle}

Open with a scene {audience} already lived through this month. Name {topic} in the first screen, then show the one change that made the work repeatable. Close with a weekday task: write the next sentence before the following empty slot.

This draft stays in Cadence. Publishing it on {channel} is still a manual step.`,
  },
  {
    slug: "monday-letter",
    name: "Monday letter",
    kind: "email",
    blurb: "The weekly email. The subject and the body are planned here. Sending still happens in your mail tool.",
    template: `Subject idea: {topic} for {audience}

{channel} for {date}.

{angle}

Hello — this letter is for {audience}. The subject is {topic}. I am not asking you to buy anything in the first half. I am showing the decision I would make if I had one hour on {topic} before the next send.

One story. One takeaway. One sentence a reader can forward. When the letter is ready, send it from your own email tool. Cadence only stores the draft for {channel}.`,
  },
  {
    slug: "linkedin-note",
    name: "LinkedIn note",
    kind: "social",
    blurb: "A short professional note. The draft is written for the channel. It is not posted there.",
    template: `{channel} for {audience}

{angle}

{topic} is the work {audience} postpone until the week is already full. Say that in the first line. Then give one concrete move they can finish before the next weekday. Ask what they will try.

Keep the line breaks. Stay under 180 words. This {channel} draft is not posted anywhere except Cadence.`,
  },
  {
    slug: "caption-card",
    name: "Caption card",
    kind: "social",
    blurb: "A caption meant to sit under one image. The image itself is chosen outside Cadence.",
    template: `{channel} — {topic}

Hook for {audience}: {angle}

Why {topic} fits a single image: it has one decision, not a thread.
The step {audience} can take today is to write that decision in one sentence.
Save this caption for the next weekday you publish on {channel}.

The caption lives in Cadence until you paste it into the app you actually publish from.`,
  },
] as const;

const topics = [
  {
    slug: "weekly-letter",
    name: "Shipping the weekly letter",
    audience: "solo creators who send one letter a week",
    angle: "Name the single promise the letter keeps.",
    notes: "Promise for North Room: one useful decision, no pitch in the first half.",
  },
  {
    slug: "long-essay",
    name: "Turning one essay into a week of posts",
    audience: "writers who already publish a blog",
    angle: "Slice the essay by question, not by paragraph count.",
    notes: "Pull three questions from the latest studio essay.",
  },
  {
    slug: "launch-week",
    name: "A quiet launch week",
    audience: "indie makers with a list under two thousand people",
    angle: "Tell the list what changed, then stop selling.",
    notes: "Launch is the office-hours page, not a countdown.",
  },
  {
    slug: "edit-notes",
    name: "Showing the edit",
    audience: "editors who review other people's drafts",
    angle: "Publish one before-and-after sentence and say why it moved.",
    notes: "Use a sentence from the Monday letter, not a client's private draft.",
  },
  {
    slug: "soft-offer",
    name: "Offering help without a pitch deck",
    audience: "consultants who dislike hard-sell posts",
    angle: "Describe the situation you can fix and the person it is for.",
    notes: "Situation: a creator with a full week and no empty weekday.",
  },
] as const;

const fortnight: { date: string; channel: string; topic: string; status: "idea" | "drafted" | "approved" | "posted" }[] = [
  { date: "2026-11-30", channel: "linkedin-note", topic: "weekly-letter", status: "posted" },
  { date: "2026-12-01", channel: "studio-blog", topic: "long-essay", status: "posted" },
  { date: "2026-12-02", channel: "monday-letter", topic: "weekly-letter", status: "posted" },
  { date: "2026-12-03", channel: "caption-card", topic: "edit-notes", status: "approved" },
  { date: "2026-12-04", channel: "linkedin-note", topic: "soft-offer", status: "drafted" },
  { date: "2026-12-07", channel: "monday-letter", topic: "launch-week", status: "drafted" },
  { date: "2026-12-08", channel: "studio-blog", topic: "soft-offer", status: "approved" },
  { date: "2026-12-09", channel: "caption-card", topic: "launch-week", status: "idea" },
  { date: "2026-12-10", channel: "linkedin-note", topic: "long-essay", status: "drafted" },
  { date: "2026-12-11", channel: "studio-blog", topic: "edit-notes", status: "idea" },
];

async function main() {
  await prisma.job.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.post.deleteMany();
  await prisma.topic.deleteMany();
  await prisma.channel.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.user.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.permission.deleteMany();

  await prisma.permission.createMany({
    data: PERMISSIONS.map((permission) => ({
      key: permission.key,
      name: permission.name,
      description: permission.description,
    })),
  });
  const permissionRows = await prisma.permission.findMany();
  const permissionId = new Map(permissionRows.map((row) => [row.key, row.id]));

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full studio access, including role permissions and account deletion.",
      permissions: { create: permissionRows.map((row) => ({ permissionId: row.id })) },
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Editors plan, draft, and update accounts. They cannot change role permissions or delete users.",
      permissions: {
        create: permissionRows
          .filter((row) => !STAFF_EXCLUDED.includes(row.key as (typeof STAFF_EXCLUDED)[number]))
          .map((row) => ({ permissionId: row.id })),
      },
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Creators plan and draft their own calendar.",
      permissions: {
        create: USER_PERMISSIONS.map((key) => ({ permissionId: permissionId.get(key)! })),
      },
    },
  });

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      name: "Nia Rahman",
      email: "admin@contentcal.test",
      passwordHash: adminHash,
      phone: "+1 503 555 0142",
      address: "12 Harbor Lane, Portland",
      audienceDefault: "studio leads who approve the week",
      roleId: adminRole.id,
    },
  });
  const staff = await prisma.user.create({
    data: {
      name: "Ellis Ward",
      email: "staff@contentcal.test",
      passwordHash: staffHash,
      phone: "+1 401 555 0194",
      address: "88 Market Street, Providence",
      audienceDefault: "editors who review other people's drafts",
      roleId: staffRole.id,
    },
  });
  const creator = await prisma.user.create({
    data: {
      name: "Mira Chen",
      email: "user@contentcal.test",
      passwordHash: userHash,
      phone: "+1 510 555 0177",
      address: "415 Cedar Ave, Oakland",
      audienceDefault: "solo creators who send one letter a week",
      roleId: userRole.id,
    },
  });

  const channelRows = new Map<string, { id: string; name: string; kind: string; template: string }>();
  for (const channel of channels) {
    const row = await prisma.channel.create({ data: channel });
    channelRows.set(channel.slug, row);
  }
  const topicRows = new Map<string, { id: string; name: string; audience: string; angle: string; notes: string }>();
  for (const topic of topics) {
    const row = await prisma.topic.create({ data: { ...topic, ownerId: null } });
    topicRows.set(topic.slug, row);
  }

  let draftedPostId = "";
  for (const slot of fortnight) {
    const channel = channelRows.get(slot.channel)!;
    const topic = topicRows.get(slot.topic)!;
    const scheduledFor = atNoonUtc(slot.date);
    const filled = composeDraft({
      topicName: topic.name,
      audience: topic.audience,
      angle: topic.angle,
      notes: slot.status === "idea" ? "" : topic.notes,
      channelName: channel.name,
      channelKind: channel.kind,
      template: channel.template,
      scheduledFor,
    });
    const body = slot.status === "idea"
      ? `Hold ${slot.date} for ${topic.name}.\nAudience: ${topic.audience}\nChannel: ${channel.name}\nThe drafter has not filled this slot. The angle waiting here is: ${topic.angle}`
      : filled.body;
    const title = slot.status === "idea" ? `${topic.name} for ${topic.audience}` : filled.title;
    if (!body.includes(topic.name) || !body.includes(topic.audience) || !body.includes(channel.name)) {
      throw new Error(`Seed draft missed topic, audience, or channel for ${slot.date}.`);
    }
    const post = await prisma.post.create({
      data: {
        channelId: channel.id,
        topicId: topic.id,
        ownerId: creator.id,
        scheduledFor,
        status: slot.status,
        title: title.slice(0, 140),
        body,
        audience: topic.audience,
      },
    });
    if (slot.date === "2026-12-04") draftedPostId = post.id;
  }

  await prisma.job.create({
    data: {
      type: "POST_DRAFT",
      payload: JSON.stringify({ postId: draftedPostId }),
      status: "completed",
      attempts: 1,
      result: "Drafted the 4 Dec LinkedIn note from the soft-offer topic. Status only. No network was called.",
      postId: draftedPostId,
      createdById: staff.id,
      runAt: new Date("2026-12-03T15:00:00.000Z"),
    },
  });

  const pendingChannel = channelRows.get("studio-blog")!;
  const pendingTopic = topicRows.get("weekly-letter")!;
  await prisma.job.create({
    data: {
      type: "POST_DRAFT",
      payload: JSON.stringify({
        topicId: pendingTopic.id,
        channelId: pendingChannel.id,
        ownerId: creator.id,
        audience: pendingTopic.audience,
      }),
      status: "pending",
      createdById: admin.id,
      runAt: new Date("2026-11-30T12:00:00.000Z"),
    },
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: creator.id,
        title: "Monday letter drafted for 7 Dec",
        body: "A quiet launch week for indie makers with a list under two thousand people is drafted on Monday letter. It stays in Cadence until you send it yourself.",
        read: false,
      },
      {
        userId: creator.id,
        title: "LinkedIn note is ready to review",
        body: "Offering help without a pitch deck is drafted for 4 Dec on LinkedIn note. Mark it posted only after you publish it.",
        read: true,
      },
      {
        userId: staff.id,
        title: "Mira marked a letter posted in the app",
        body: "The 2 Dec Monday letter status is posted. Cadence did not send the email.",
        read: true,
      },
    ],
  });

  await prisma.auditLog.createMany({
    data: [
      { actorId: admin.id, action: "seed", entity: "Post", detail: "Seeded Mira Chen's weekday calendar from 30 Nov through 11 Dec 2026." },
      { actorId: staff.id, action: "posts.draft", entity: "Post", entityId: draftedPostId, detail: "Editor reviewed the 4 Dec LinkedIn draft." },
      { actorId: creator.id, action: "posts.posted", entity: "Post", detail: "Marked the 2 Dec Monday letter posted. No channel API was called." },
    ],
  });

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Cadence" },
      { key: "supportEmail", value: "desk@contentcal.test" },
      { key: "studioName", value: "North Room" },
      { key: "drafterEnabled", value: "true" },
    ],
  });

  await prisma.blogPost.createMany({
    data: [
      {
        slug: "empty-weekday",
        title: "What an empty weekday is for",
        excerpt: "A content calendar fails when every day looks full and none of the posts have a reader.",
        authorName: "Nia Rahman",
        published: true,
        publishedAt: new Date("2026-11-12T12:00:00.000Z"),
        content: `North Room kept a color-coded calendar that was full by Wednesday and still had nothing worth sending. The problem was not effort. The problem was that a filled cell did not say who the piece was for.\n\nCadence treats a slot as one creator, one channel, and one weekday. Saturday and Sunday are not slots. If Monday letter already has a draft, the planner does not pile a second letter on that Monday. It walks forward to the next open weekday.\n\nThat rule is small on purpose. It keeps the week from turning into a pile of ideas with no day attached.`,
      },
      {
        slug: "template-not-a-model",
        title: "The draft is a template, not a model call",
        excerpt: "Channel templates already know the voice. The drafter only fills the topic, the audience, and the channel.",
        authorName: "Ellis Ward",
        published: true,
        publishedAt: new Date("2026-11-18T12:00:00.000Z"),
        content: `We tried a blank text box and people pasted the same opening every week. The opening belonged on the channel, not in each person's head.\n\nA Studio blog template is an essay shape. A Monday letter template is a subject line, a story, and a takeaway. A LinkedIn note template is a short argument with a question. Each template must keep the tokens {topic}, {audience}, and {channel}. When drafterEnabled is on, those tokens are replaced and the post is saved as drafted.\n\nTurn the flag off and the queue refuses to write. You can still type a post by hand. Nothing in either path calls a paid API or a social network.`,
      },
      {
        slug: "posted-means-here",
        title: "Posted means posted here",
        excerpt: "Marking a post posted changes a status. It does not publish the work for you.",
        authorName: "Mira Chen",
        published: true,
        publishedAt: new Date("2026-11-25T12:00:00.000Z"),
        content: `I still send the Monday letter from my mail tool and I still paste the caption into the app where the image lives. Cadence is the place I decide the day and the draft.\n\nWhen the letter is out, I mark it posted. The audit log says the status changed and that no channel was called. That sentence is the whole integration. If a tool ever offered to post for me, I would not turn it on for this studio.\n\nEditors can see that status. They cannot delete my account, and they cannot rewrite what an editor is allowed to do. Those two switches stay with an admin.`,
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Helen Cho",
        role: "Letter writer, Oakland",
        quote: "I stopped guessing which day the letter belonged on. Monday is the letter. Thursday is the short note. The other days stay empty until they earn a topic.",
        sortOrder: 1,
      },
      {
        name: "Samir Adeyemi",
        role: "Editor at a three-person studio",
        quote: "The draft already names the audience because the topic carries it. I spend the review on the angle, not on inventing a reader.",
        sortOrder: 2,
      },
      {
        name: "Priya Nandakumar",
        role: "Consultant, independent",
        quote: "Marking a post posted is a checklist, not a publish button. That is the feature I wanted and the feature I was afraid to ask for.",
        sortOrder: 3,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Desk",
        price: "0",
        period: "month",
        description: "One creator learning the weekday rule.",
        features: "Two active channels\nManual posts and ideas\nPersonal calendar\nIn-app status, no network posting",
        sortOrder: 1,
      },
      {
        name: "Studio",
        price: "18",
        period: "month",
        description: "A working calendar with the drafter on.",
        features: "All channels and shared topics\nTemplate drafts when drafterEnabled is on\nTwo-week calendar\nPOST_DRAFT queue",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "House",
        price: "49",
        period: "month",
        description: "Editors and an admin on the same studio.",
        features: "Staff seats without role editing\nAudit log and CSV export\nUser directory\nSettings, including the drafter flag",
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      { name: "Week grid", path: "/media/week-grid.svg", mime: "image/svg+xml", note: "Five weekday marks used on the marketing page." },
      { name: "Draft mark", path: "/media/draft-mark.svg", mime: "image/svg+xml", note: "Pen and slot mark for channel templates." },
      { name: "Letter rule", path: "/media/letter-rule.svg", mime: "image/svg+xml", note: "A simple rule for the Monday letter length." },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "Jonah Ellis",
      email: "jonah@harborstudio.test",
      subject: "Can the drafter post to LinkedIn?",
      message: "We want the weekday planner. We do not want a tool that posts on our behalf. Please confirm the status change stays inside the app.",
      userId: null,
    },
  });

  console.log("Seeded Cadence: 4 channels, 5 topics, 10 weekday posts, 1 pending POST_DRAFT.");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
