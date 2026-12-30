import { NextRequest } from "next/server";
import { deletePost } from "@/server/faculty/commentRequests";

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string; commentId: string; replyId: string }> }) {
  return deletePost(req, await params);
}