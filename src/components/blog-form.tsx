import { SubmitButton } from "@/components/submit-button";
import { inputClass } from "@/components/styles";
import { CheckField, Field } from "@/components/ui";
import { saveBlog } from "@/server/admin-actions";

export function BlogForm({
  post,
}: {
  post?: {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    authorName: string;
    published: boolean;
  };
}) {
  return (
    <form action={saveBlog} className="grid gap-4">
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <Field label="Title"><input className={inputClass} name="title" required defaultValue={post?.title ?? ""} /></Field>
      <Field label="Slug"><input className={inputClass} name="slug" required defaultValue={post?.slug ?? ""} /></Field>
      <Field label="Author"><input className={inputClass} name="authorName" required defaultValue={post?.authorName ?? ""} /></Field>
      <Field label="Excerpt"><textarea className={`${inputClass} min-h-20`} name="excerpt" required defaultValue={post?.excerpt ?? ""} /></Field>
      <Field label="Body" hint="Separate paragraphs with a blank line. This journal is the public site, not a creator's planned post.">
        <textarea className={`${inputClass} min-h-64`} name="content" required defaultValue={post?.content ?? ""} />
      </Field>
      <CheckField name="published" label="Published on the public journal" defaultChecked={post?.published ?? false} />
      <SubmitButton label={post ? "Save article" : "Create article"} />
    </form>
  );
}
