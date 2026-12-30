import { useCallback, useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { extractErrorMessage, string2Json } from "@/shared/utils/functions";
import API from "@/lib/api/axiosClient";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/hooks/utils/useToast";
import { isValidToken } from "@/validators/faculty/comments";
import type { CommentPage, CommentEntry, CommentVote } from "@/types/facultyComments";

const STORAGE_KEY = "srmap:faculty-comments:v1";

interface CommentIdentity {
  authorTokens?: Record<string, string>;
  voterToken?: string;
}

function newToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function anonymousHeaders(slug: string, action?: "post" | "vote") {
  const headers: Record<string, string> = {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const state: CommentIdentity = raw ? string2Json<CommentIdentity>(raw) : {};
    let author = state.authorTokens?.[slug];
    let voter = state.voterToken;
    if (action === "post" && !isValidToken(author ?? null)) {
      author = newToken();
      state.authorTokens = { ...state.authorTokens, [slug]: author };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
    if (action === "vote" && !isValidToken(voter ?? null)) {
      voter = newToken();
      state.voterToken = voter;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
    if (author && isValidToken(author)) headers["x-anonymous-author"] = author;
    if (voter && isValidToken(voter)) headers["x-anonymous-voter"] = voter;
  } catch {
    if (action) throw new Error("Browser storage is required for anonymous comments and votes.");
  }
  return headers;
}

function reportError(title: string, error: unknown) {
  toast({ title, description: extractErrorMessage(error), variant: "destructive" });
}

export function useFacultyComments(slug: string, parentId?: string) {
  const { isAuthenticated, isAdmin } = useAuth();
  const base = "/faculty/" + encodeURIComponent(slug) + "/comments";
  const path = parentId ? base + "/" + parentId + "/replies" : base;
  const [page, setPage] = useState<CommentPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [failure, setFailure] = useState("");
  const [pending, setPending] = useState<string | null>(null);

  const load = useCallback(
    async (cursor?: string, signal?: AbortSignal) => {
      setLoading(true);
      try {
        const { data } = await API.get<{ data: CommentPage }>(path, {
          signal,
          params: { cursor },
          headers: isAuthenticated ? anonymousHeaders(slug) : {},
        });
        if (signal?.aborted) return;
        const result = data.data;
        setPage((previous) =>
          cursor && previous ? { ...result, items: [...previous.items, ...result.items] } : result,
        );
      } catch (error) {
        if (!signal?.aborted) reportError("Unable to load comments", error);
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [isAuthenticated, path, slug],
  );

  useEffect(() => {
    const controller = new AbortController();
    void load(undefined, controller.signal);
    return () => controller.abort();
  }, [load]);

  // Shows the post immediately and swaps in the saved record once the server confirms it.
  async function submit(content: string) {
    if (!isAuthenticated || submitting || !page || page.viewerHasCommented) return false;
    setFailure("");
    let headers: Record<string, string>;
    try {
      headers = anonymousHeaders(slug, "post");
    } catch (error) {
      setFailure(extractErrorMessage(error));
      return false;
    }
    const tempId = "pending-" + newToken().slice(0, 12);
    const optimistic: CommentEntry = {
      id: tempId,
      pseudonym: "Anonymous",
      content,
      createdAt: new Date().toISOString(),
      likes: 0,
      dislikes: 0,
      viewerVote: null,
      replyCount: 0,
      isMine: !parentId,
      isPending: true,
    };
    setSubmitting(true);
    setPage(
      (current) =>
        current && {
          ...current,
          items: [optimistic, ...current.items],
          viewerHasCommented: current.viewerHasCommented || !parentId,
          commentCount: (current.commentCount ?? current.items.length) + 1,
        },
    );
    try {
      const response = await API.post(path, { content }, { headers });
      const saved = response.data.data;
      const entry: CommentEntry = { ...saved, isMine: !parentId, likes: 0, dislikes: 0, viewerVote: null, replyCount: 0 };
      setPage(
        (current) =>
          current && {
            ...current,
            items: current.items.map((row) => (row.id === tempId ? entry : row)),
            commentCount: parentId ? saved.replyCount : saved.commentCount,
          },
      );
      return true;
    } catch (error) {
      setPage(
        (current) =>
          current && {
            ...current,
            items: current.items.filter((row) => row.id !== tempId),
            viewerHasCommented: parentId ? current.viewerHasCommented : false,
            commentCount: Math.max(0, (current.commentCount ?? 1) - 1),
          },
      );
      if (isAxiosError(error) && error.response?.status === 409) await load();
      setFailure(extractErrorMessage(error));
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  const setReplyCount = useCallback((commentId: string, replyCount: number) => {
    setPage((current) => {
      const item = current?.items.find((row) => row.id === commentId);
      if (!current || !item || item.replyCount === replyCount) return current;
      return {
        ...current,
        items: current.items.map((row) => (row.id === commentId ? { ...row, replyCount } : row)),
      };
    });
  }, []);

  async function vote(item: CommentEntry, selected: CommentVote) {
    if (!isAuthenticated || pending || item.isPending) return;
    const viewerVote = selected === item.viewerVote ? null : selected;
    const delta = (value: CommentVote) => Number(viewerVote === value) - Number(item.viewerVote === value);
    const update = (entry: CommentEntry) =>
      setPage(
        (current) =>
          current && {
            ...current,
            items: current.items.map((row) => (row.id === entry.id ? entry : row)),
          },
      );

    setPending(item.id);
    update({ ...item, viewerVote, likes: item.likes + delta("like"), dislikes: item.dislikes + delta("dislike") });
    try {
      await API.post(
        base + "/" + (parentId || item.id) + "/votes",
        {
          targetType: parentId ? "reply" : "comment",
          replyId: parentId ? item.id : undefined,
          vote: viewerVote,
        },
        { headers: anonymousHeaders(slug, "vote") },
      );
    } catch (error) {
      update(item);
      reportError("Unable to record vote", error);
    } finally {
      setPending(null);
    }
  }

  async function remove(item: CommentEntry) {
    if (!isAdmin || pending || item.isPending) return;
    setPending(item.id);
    try {
      const { data } = await API.delete(parentId ? path + "/" + item.id : base + "/" + item.id);
      setPage(
        (current) =>
          current && {
            ...current,
            items: current.items.filter((row) => row.id !== item.id),
            viewerHasCommented: current.viewerHasCommented && !item.isMine,
            commentCount: data.data.commentCount,
          },
      );
    } catch (error) {
      reportError("Unable to delete", error);
    } finally {
      setPending(null);
    }
  }

  return { isAuthenticated, isAdmin, page, loading, submitting, failure, pending, load, submit, vote, remove, setReplyCount };
}