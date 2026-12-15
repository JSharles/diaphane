"use client";

import { LoaderCircle, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { SectionView } from "schemas";
import { Button } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/components/ui/tabs";
import { useComposeSection, useSections } from "../hooks";
import { DeleteSectionDialog } from "./delete-section-dialog";
import { SectionEditorDialog } from "./section-editor-dialog";
import { SectionProposalReview } from "./section-proposal-review";

export function stateOf(section: SectionView) {
  if (section.activeProposal?.status === "composing") return "composing";
  if (section.activeProposal?.status === "pending_review") return "awaiting";
  if (section.refreshNeeded && section.hasPublishedContent) return "stale";
  if (section.refreshNeeded) return "never";
  // Composed, approved, and still nothing the client can read: an approved
  // roadmap holding no milestone publishes nothing, and "Publiée" over an empty
  // tab is a badge that lies.
  if (!section.hasPublishedContent) return "never";
  return "published";
}

// On the tab, a mark rather than a word: a pill of text beside the name read
// as a second tab, and a row of them read as twice the tabs there are. The
// state is spelled out in the panel, where there is room for it.
//
// Exactly one of these states asks something of the developer, and periwinkle
// is the only colour allowed to say so (DESIGN.md, One Voice Rule).
function TabMark({ state }: { state: ReturnType<typeof stateOf> }) {
  if (state === "composing") {
    return (
      <LoaderCircle className="ml-2 size-3.5 shrink-0 animate-spin text-muted-foreground motion-reduce:animate-none" />
    );
  }
  if (state === "awaiting") {
    return <span className="ml-2 size-2 shrink-0 rounded-full bg-tech" />;
  }
  return null;
}

const STATE_TONE: Record<ReturnType<typeof stateOf>, string> = {
  awaiting: "bg-tech-veil text-tech",
  composing: "bg-muted text-muted-foreground",
  stale: "bg-muted text-muted-foreground",
  never: "bg-muted text-muted-foreground",
  published: "bg-muted text-muted-foreground",
};

// The developer reads their documentation the way their client will — one
// rubrique per tab — with the actions the client does not get. A list of
// rubriques above a separate "client preview" said the same thing twice, and
// the list unfolded every proposal in full, so a project with three rubriques
// was thousands of pixels of scroll.
export function SectionWorkspace({ projectId }: { projectId: string }) {
  const t = useTranslations("Projects.Documentation.Sections");
  const sections = useSections(projectId);
  const compose = useComposeSection(projectId);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<SectionView | undefined>();
  const [deleting, setDeleting] = useState<SectionView | undefined>();
  const [selected, setSelected] = useState<string | null>(null);

  const rows = sections.data?.sections ?? [];

  // Derived rather than synced: a rubrique the developer deleted, or one that
  // has not loaded yet, falls back to the first. Held in an effect instead,
  // every list refresh set state during render and cascaded.
  const active =
    selected && rows.some((row) => row.id === selected)
      ? selected
      : (rows[0]?.id ?? null);

  if (sections.isPending) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label={t("loading")}>
        <Skeleton className="h-10 w-96 rounded-lg" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  // A failed fetch is not an empty project. Falling through to the empty state
  // told a developer with eight published rubriques that they had none.
  if (sections.isError) {
    return (
      <p role="alert" className="text-sm text-destructive">
        {t("loadError")}
      </p>
    );
  }

  const addButton = (
    <Button
      type="button"
      variant={rows.length === 0 ? "default" : "outline"}
      onClick={() => setCreating(true)}
    >
      <Plus />
      {t(rows.length === 0 ? "createFirst" : "createAnother")}
    </Button>
  );

  return (
    <section aria-labelledby="sections-title">
      <div className="mb-6">
        <h2 id="sections-title" className="text-lg font-medium">
          {t("listTitle")}
        </h2>
        {rows.length === 0 && (
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {t("listDescription")}
          </p>
        )}
      </div>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-6">
          <p className="text-sm text-muted-foreground">{t("emptyTitle")}</p>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            {t("emptyDescription")}
          </p>
          <div className="mt-4">{addButton}</div>
        </div>
      ) : (
        <Tabs
          value={active ?? rows[0].id}
          onValueChange={setSelected}
          className="min-h-0"
        >
          <div className="flex flex-wrap items-center gap-3">
            <TabsList className="h-auto flex-wrap justify-start">
              {rows.map((section) => {
                const state = stateOf(section);
                return (
                  <TabsTrigger key={section.id} value={section.id}>
                    {section.name}
                    <TabMark state={state} />
                    {/* The mark carries no words, so the state is still said
                        somewhere a screen reader reaches it. */}
                    <span className="sr-only">{t(`state_${state}`)}</span>
                  </TabsTrigger>
                );
              })}
            </TabsList>
            {addButton}
          </div>

          {rows.map((section) => {
            const state = stateOf(section);
            // One mutation object serves every tab, so `isPending` alone would
            // disable all of them the moment any one is clicked.
            const busy = compose.isPending && compose.variables === section.id;
            return (
              <TabsContent
                key={section.id}
                value={section.id}
                className="mt-6 min-h-0"
              >
                {/* A workspace, not a form: the text the client will read
                    takes the room, at reading width, and every tool for the
                    rubrique (what was asked, its state, the actions) stays in
                    one column beside it, sticky while the text scrolls. On a
                    narrow screen the tools come first, above the text. */}
                <div className="grid overflow-hidden rounded-xl border border-border bg-card lg:grid-cols-[minmax(0,1fr)_18rem]">
                  <div className="order-2 min-w-0 p-6 sm:p-8 lg:order-1 lg:px-12 lg:py-10">
                    <div className="mx-auto w-full max-w-[68ch]">
                      <SectionProposalReview
                        projectId={projectId}
                        section={section}
                      />
                    </div>
                  </div>

                  <aside className="order-1 border-b border-border p-6 lg:order-2 lg:border-s lg:border-b-0">
                    <div className="flex flex-col gap-5 lg:sticky lg:top-6">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-medium">
                            {section.name}
                          </h3>
                          <span
                            className={`rounded px-2 py-0.5 text-xs ${STATE_TONE[state]}`}
                          >
                            {t(`state_${state}`)}
                          </span>
                        </div>
                        {/* A roadmap has no brief. There is nothing to show in
                            its place — the timeline says what it is. */}
                        {section.instructions && (
                          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                            {section.instructions}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col items-stretch gap-1.5">
                        {state !== "composing" && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="mb-1.5 justify-start"
                            onClick={() => compose.mutate(section.id)}
                            disabled={busy}
                          >
                            {busy ? (
                              <LoaderCircle className="animate-spin motion-reduce:animate-none" />
                            ) : (
                              <RefreshCw />
                            )}
                            {/* Three jobs behind one button, so it names the
                                one it is doing: a first write, catching up
                                with a reference document that moved, or
                                another go at a proposal the developer did not
                                want. */}
                            {state === "stale"
                              ? t("refresh")
                              : state === "never"
                                ? t("compose")
                                : t("recompose")}
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="justify-start"
                          onClick={() => setEditing(section)}
                        >
                          <Pencil />
                          {t("edit")}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="justify-start text-muted-foreground hover:text-destructive"
                          onClick={() => setDeleting(section)}
                        >
                          <Trash2 />
                          {t("delete")}
                        </Button>
                      </div>
                    </div>
                  </aside>
                </div>
              </TabsContent>
            );
          })}
        </Tabs>
      )}

      <SectionEditorDialog
        projectId={projectId}
        hasRoadmap={rows.some((row) => row.kind === "roadmap")}
        open={creating}
        onOpenChange={setCreating}
        onCreated={setSelected}
      />
      {editing && (
        <SectionEditorDialog
          key={editing.id}
          projectId={projectId}
          section={editing}
          open
          onOpenChange={(open) => !open && setEditing(undefined)}
        />
      )}
      {deleting && (
        <DeleteSectionDialog
          key={deleting.id}
          projectId={projectId}
          section={deleting}
          open
          onOpenChange={(open) => !open && setDeleting(undefined)}
        />
      )}
    </section>
  );
}
