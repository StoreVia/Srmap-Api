"use client";

import { useLocalStorageContext } from "@/context/LocalStorageContext";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Loader2, MessageCircle, Send, ThumbsDown, ThumbsUp, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SubCard } from "@/components/ui/sub-card";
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
  failure,
  submit,
}: {
  reply: boolean;
  submitting: boolean;
  failure: string;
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
      {failure && <p role="alert" className="text-sm text-destructive">{failure}</p>}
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

function Replies({
  slug,
  parent,
  onCountChange,
}: {
  slug: string;
  parent: CommentEntry;
  onCountChange: (commentId: string, count: number) => void;
}) {
  const [open, setOpen] = useState(false);
  // Once opened the thread stays mounted (just hidden) so loaded replies and the reply draft survive collapsing.
  const [opened, setOpened] = useState(false);
  const count = parent.replyCount ?? 0;
  const handleCount = useCallback((value: number) => onCountChange(parent.id, value), [onCountChange, parent.id]);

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
          <CommentThread slug={slug} parent={parent} onCountChange={handleCount} />
        </div>
      )}
    </>
  );
}

function CommentThread({ slug, parent, onCountChange }: ThreadProps) {
  const { isAuthenticated, isAdmin, page, loading, submitting, failure, pending, load, submit, vote, remove, setReplyCount } = useFacultyComments(
    slug,
    parent?.id,
  );
  const [confirming, setConfirming] = useState<string | null>(null);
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

  const form = isAuthenticated && !parent?.isMine && (!page.viewerHasCommented || submitting) && (
    <CommentForm reply={!!parent} submit={submit} submitting={submitting} failure={failure} />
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
      {page.viewerHasCommented && !submitting && (
        <p className="text-xs text-muted-foreground">You already commented.</p>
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
              {isAdmin && (
                <Button
                  variant={confirming === entry.id ? "destructive" : "ghost"}
                  size="sm"
                  aria-label={confirming === entry.id ? "Delete permanently" : "Delete"}
                  className={confirming === entry.id ? "" : "text-muted-foreground"}
                  disabled={!!pending || entry.isPending}
                  onBlur={() => setConfirming(null)}
                  onClick={() => (confirming === entry.id ? remove(entry) : setConfirming(entry.id))}
                >
                  {pending === entry.id && confirming === entry.id ? <Loader2 className="animate-spin" /> : <Trash2 />}
                  {confirming === entry.id && (entry.replyCount ? "Delete with replies" : "Delete permanently")}
                </Button>
              )}
              {!parent && <Replies slug={slug} parent={entry} onCountChange={setReplyCount} />}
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

/** Comments for one faculty member, with the one-time guidelines shown first. */
export function FacultyCommentsPanel({
  slug,
  onCountChange,
}: {
  slug: string;
  onCountChange?: (count: number) => void;
}) {
  const { settings, updateSettings, ready } = useLocalStorageContext();

  if (!ready) return <CommentSkeleton rows={3} />;
  if (settings.facultyGuidelinesSeen) return <CommentThread slug={slug} onCountChange={onCountChange} />;

  return (
    <SubCard className="space-y-3 text-sm text-muted-foreground">
      <p className="font-semibold text-foreground">Keep faculty feedback respectful</p>
      <p>Share constructive feedback about your experience. Avoid personal attacks and private information.</p>
      <p>
        Comments and replies are public and appear under a random alias. You cannot remove them through the app.
      </p>
      <Button className="w-full" onClick={() => updateSettings({ facultyGuidelinesSeen: true })}>
        I understand, show comments
      </Button>
    </SubCard>
  );
}