import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass } from "@/components/styles";
import { ConfirmDelete, Field, PageHeader } from "@/components/ui";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { deleteMedia, saveMedia } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Media" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("content.write");
  const assets = await prisma.mediaAsset.findMany({ orderBy: { name: "asc" } });
  return (
    <>
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow="Files" title="Media register" lede="Paths such as /media/week-grid.svg. This register does not accept a binary upload." />
      <div className="grid gap-4">
        {assets.map((asset) => (
          <div key={asset.id} className={`${panelClass} grid gap-4 lg:grid-cols-[120px_1fr]`}>
            {asset.mime.startsWith("image/") ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={asset.path} alt="" className="h-24 w-full rounded-xl border border-line object-cover" />
            ) : <div />}
            <div className="grid gap-3">
              <form action={saveMedia} className="grid gap-3">
                <input type="hidden" name="id" value={asset.id} />
                <Field label="Name"><input className={inputClass} name="name" defaultValue={asset.name} required /></Field>
                <Field label="Path"><input className={inputClass} name="path" defaultValue={asset.path} required /></Field>
                <Field label="Mime"><input className={inputClass} name="mime" defaultValue={asset.mime} required /></Field>
                <Field label="Note"><input className={inputClass} name="note" defaultValue={asset.note} /></Field>
                <SubmitButton label="Save media" />
              </form>
              <ConfirmDelete action={deleteMedia} id={asset.id} label="Delete media row" hint="Remove this path from the register. The file on disk stays." />
            </div>
          </div>
        ))}
        <form action={saveMedia} className={`${panelClass} grid gap-3`}>
          <h2 className="font-display text-2xl">Add a path</h2>
          <Field label="Name"><input className={inputClass} name="name" required /></Field>
          <Field label="Path" hint="/media/file.svg or /uploads/note.txt"><input className={inputClass} name="path" required /></Field>
          <Field label="Mime"><input className={inputClass} name="mime" defaultValue="image/svg+xml" required /></Field>
          <Field label="Note"><input className={inputClass} name="note" /></Field>
          <SubmitButton label="Add media" />
        </form>
      </div>
    </>
  );
}
