import { NextRequest } from "next/server";
import { getComments, postComment } from "@/server/faculty/commentRequests";

type Context = { params: Promise<{ id: string; commentId: string }> };

export async function GET(req: NextRequest, { params }: Context) {
  return getComments(req, await params);
}

export async function POST(req: NextRequest, { params }: Context) {
  return postComment(req, await params);
}
