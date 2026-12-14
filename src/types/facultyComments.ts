export type CommentVote = "like" | "dislike";
export type CommentTarget = "comment" | "reply";

export interface CommentEntry {
  id: string;
  pseudonym: string;
  content: string;
  createdAt: string;
  likes: number;
  dislikes: number;
  viewerVote: CommentVote | null;
  replyCount?: number;
  isMine?: boolean;
  /** Shown immediately while the server confirms the post. */
  isPending?: boolean;
}

export interface CommentPage {
  items: CommentEntry[];
  hasMore: boolean;
  nextCursor: string | null;
  viewerHasCommented?: boolean;
  commentCount?: number;
}
