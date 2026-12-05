import { weekdayLabel } from "@/lib/format";

export type DraftInput = {
  topicName: string;
  audience: string;
  angle: string;
  notes: string;
  channelName: string;
  channelKind: string;
  template: string;
  scheduledFor: Date;
};

const TOKENS = ["{topic}", "{audience}", "{channel}", "{angle}", "{kind}", "{date}"] as const;

export function templateHasRequiredTokens(template: string) {
  return template.includes("{topic}") && template.includes("{audience}") && template.includes("{channel}");
}

export function composeDraft(input: DraftInput) {
  const dateLabel = weekdayLabel(input.scheduledFor);
  const replacements: Record<string, string> = {
    "{topic}": input.topicName,
    "{audience}": input.audience,
    "{channel}": input.channelName,
    "{angle}": input.angle,
    "{kind}": input.channelKind,
    "{date}": dateLabel,
  };
  let body = input.template;
  for (const token of TOKENS) {
    body = body.split(token).join(replacements[token]);
  }
  if (input.notes.trim()) {
    body = `${body.trim()}\n\nWorking notes: ${input.notes.trim()}`;
  }
  body = body.trim();
  if (!body.includes(input.topicName) || !body.includes(input.audience) || !body.includes(input.channelName)) {
    throw new Error("Channel template must keep {topic}, {audience}, and {channel} so the draft names all three.");
  }
  const title = clip(`${input.topicName} for ${input.audience}`, 140);
  return { title, body, dateLabel };
}

function clip(value: string, max: number) {
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1).trimEnd()}…`;
}
