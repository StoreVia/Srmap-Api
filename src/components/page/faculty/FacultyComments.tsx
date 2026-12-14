"use client";

import { useLocalStorageContext } from "@/context/LocalStorageContext";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Loader2, MessageCircle, Send, ThumbsDown, ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogWindowClose } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useFacultyComments } from "@/hooks/faculty/useFacultyComments";
import { COMMENT_LIMIT, REPLY_LIMIT } from "@/validators/faculty/comments";
import type { CommentEntry } from "@/types/facultyComments";

interface ThreadProps {
  slug: string;
  parent?: CommentEntry;
  onCountChange?: (count: number) => void;
}

function CommentForm({
  reply,
  submitting,
  submit,
}: {
  reply: boolean;
  submitting: boolean;
  submit: (content: string) => Promise<boolean>;
}) {
  const [draft, setDraft] = useState("");
  const limit = reply ? REPLY_LIMIT : COMMENT_LIMIT;
  const label = reply ? "reply" : "comment";

  return (
    <form
      className="space-y-2"
      onSubmit={async (event) => {
        event.preventDefault();
        const content = draft.trim();
        if (!content) return;
        setDraft("");
        // Restore the draft if the post fails so nothing typed is lost.
        if (!(await submit(content))) setDraft((current) => current || draft);
      }}
    >
      <Textarea
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        disabled={submitting}
        maxLength={limit}
        rows={reply ? 2 : 3}
        placeholder={"Write a " + label + "…"}
        aria-label={"Write a " + label}
      />
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          {draft.length}/{limit}
        </span>
        <Button type="submit" size="sm" disabled={submitting || !draft.trim()}>
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          Post {label}
        </Button>
      </div>
    </form>
  );
}

function CommentSkeleton({ rows = 2, compact = false }: { rows?: number; compact?: boolean }) {
  return (
    <div className={compact ? "space-y-3 py-1" : "space-y-4 py-3"} aria-hidden="true">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="space-y-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className={index % 2 === 0 ? "h-3 w-full" : "h-3 w-4/5"} />
          {!compact && <Skeleton className="h-3 w-2/3" />}
        </div>
      ))}
    </div>
  );
}

function Replies({ slug, parent }: Required<Pick<ThreadProps, "slug" | "parent">>) {
  const [open, setOpen] = useState(false);
  // Once opened the thread stays mounted (just hidden) so loaded replies and the reply draft survive collapsing.
  const [opened, setOpened] = useState(false);
  const [count, setCount] = useState(parent.replyCount ?? 0);

  return (
    <>
      <Button
        size="sm"
        variant="ghost"
        aria-expanded={open}
        disabled={parent.isPending}
        onClick={() => {
          setOpened(true);
          setOpen((value) => !value);
        }}
      >
        <MessageCircle className="h-3.5 w-3.5" />
        {count} {count === 1 ? "reply" : "replies"}
      </Button>
      {opened && (
        <div hidden={!open} className="mt-2 w-full border-l-2 pl-3 sm:ml-4">
          <CommentThread slug={slug} parent={parent} onCountChange={setCount} />
        </div>
      )}
    </>
  );
}

function CommentThread({ slug, parent, onCountChange }: ThreadProps) {
  const { isAuthenticated, page, loading, submitting, pending, load, submit, vote } = useFacultyComments(
    slug,
    parent?.id,
  );
  const count = page?.commentCount;
  useEffect(() => {
    if (count !== undefined) onCountChange?.(count);
  }, [count, onCountChange]);

  if (!page)
    return loading ? (
      <CommentSkeleton rows={parent ? 2 : 3} compact={!!parent} />
    ) : (
      <Button variant="outline" onClick={() => load()}>
        Retry
      </Button>
    );

  const form = isAuthenticated && !parent?.isMine && !page.viewerHasCommented && (
    <CommentForm reply={!!parent} submit={submit} submitting={submitting} />
  );

  return (
    <div className="space-y-3">
      {!parent && form}
      {!isAuthenticated && !parent && (
        <p className="text-sm text-muted-foreground">
          <Link
            href={"/login?redirect=" + encodeURIComponent("/faculty?slug=" + slug)}
            className="text-primary underline"
          >
            Sign in
          </Link>{" "}
          to comment, reply, and vote.
        </p>
      )}
      {page.viewerHasCommented && (
        <p className="text-xs text-muted-foreground">You have already commented from this browser.</p>
      )}
      {!page.items.length && (
        <p className="text-sm text-muted-foreground">No {parent ? "replies" : "comments"} yet.</p>
      )}
      <div className="divide-y">
        {page.items.map((entry) => (
          <article key={entry.id} className="space-y-2 py-3">
            <header className="flex flex-wrap items-baseline gap-2 text-xs">
              <strong>{entry.pseudonym}</strong>
              {entry.isMine && <span className="text-primary">You</span>}
              {entry.isPending && (
                <span className="flex items-center gap-1 text-muted-foreground" aria-live="polite">
                  <Loader2 className="h-3 w-3 animate-spin" /> Sending…
                </span>
              )}
              <time className="text-muted-foreground" dateTime={entry.createdAt}>
                {new Date(entry.createdAt).toLocaleString()}
              </time>
            </header>
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{entry.content}</p>
            <div className="flex flex-wrap items-center">
              {(["like", "dislike"] as const).map((value) => (
                <Button
                  key={value}
                  variant="ghost"
                  size="sm"
                  aria-label={value}
                  aria-pressed={entry.viewerVote === value}
                  className={entry.viewerVote === value ? "text-primary" : "text-muted-foreground"}
                  disabled={!isAuthenticated || !!pending || entry.isPending}
                  onClick={() => vote(entry, value)}
                >
                  {value === "like" ? <ThumbsUp /> : <ThumbsDown />}
                  {value === "like" ? entry.likes : entry.dislikes}
                </Button>
              ))}
              {!parent && <Replies slug={slug} parent={entry} />}
            </div>
          </article>
        ))}
      </div>
      {loading && <CommentSkeleton rows={parent ? 1 : 2} compact={!!parent} />}
      {page.nextCursor && !loading && (
        <Button
          size="sm"
          variant="outline"
          disabled={submitting}
          onClick={() => load(page.nextCursor || undefined)}
        >
          Load more
        </Button>
      )}
      {parent?.isMine && <p className="text-xs text-muted-foreground">You cannot reply to your own comment.</p>}
      {parent && form}
    </div>
  );
}

export function FacultyCommentsDialog({
  facultyName,
  facultySlug,
  onClose,
  onCountChange,
}: {
  facultyName: string;
  facultySlug: string;
  onClose: () => void;
  onCountChange: (count: number) => void;
}) {
  const { settings, updateSettings, ready } = useLocalStorageContext();
  const showGuidelines = !settings.facultyGuidelinesSeen;
  const acknowledge = () => updateSettings({ facultyGuidelinesSeen: true });

  if (!ready) return null;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          if (showGuidelines) acknowledge();
          onClose();
        }
      }}
    >
      <DialogContent
        className={
          "flex max-h-[88dvh] w-[94vw] flex-col rounded-xl " + (showGuidelines ? "max-w-md" : "max-w-3xl")
        }
      >
        <DialogHeader className="pr-5">
          <DialogTitle>
            {showGuidelines ? "Keep faculty feedback respectful" : "Comments for " + facultyName}
          </DialogTitle>
          <DialogWindowClose />
        </DialogHeader>
        <div className="min-h-0 overflow-y-auto">
          {showGuidelines ? (
            <div className="space-y-4 text-sm text-muted-foreground">
              <p>
                Share constructive feedback about your experience. Avoid personal attacks and private information.
              </p>
              <p>
                Comments and replies are public and appear under a random alias. You cannot remove them through the
                app.
              </p>
              <Button className="w-full" onClick={acknowledge}>
                I understand
              </Button>
            </div>
          ) : (
            <CommentThread slug={facultySlug} onCountChange={onCountChange} />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
