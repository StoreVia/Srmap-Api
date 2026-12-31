import { formatFacultyName } from "@/shared/utils/faculty";
import { NextRequest, NextResponse } from "next/server";
import { backfillMissingCommentCounts, withCommentCounts } from "@/server/faculty/comments";
import { requireStudentResponse } from "@/server/app/requireStudent";
import { errorResponse } from "@/server/utils/functions";
import { useSecondaryMongo } from "@/lib/database/useMongo";
import { matchFacultyProfiles } from "@/server/faculty/timetableService";

// Missing values sort last in descending order; _id keeps pages stable when values tie.
const SORTS: Record<string, Record<string, 1 | -1>> = {
  comments: { topLevelCommentCount: -1, "ratingSummary.totalRatings": -1, _id: 1 },
  ratings: { "ratingSummary.totalRatings": -1, _id: 1 },
  rating_high: { "ratingSummary.overallAvg": -1, "ratingSummary.totalRatings": -1, _id: 1 },
  rating_low: { hasRating: -1, "ratingSummary.overallAvg": 1, "ratingSummary.totalRatings": -1, _id: 1 },
};

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const type = url.searchParams.get("type") === "staff" ? "staff" : "faculty";
  const search = (url.searchParams.get("search") || "").trim();
  const slug = (url.searchParams.get("slug") || "").trim();
  const sort = url.searchParams.get("sort") || "default";
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10) || 1);
  const PAGE_SIZE = 20;
  const skip = (page - 1) * PAGE_SIZE;

  try {
    const client = await useSecondaryMongo();
    const db = client.db("faculty");
    const collection = db.collection(type);

    const query: Record<string, any> = {};

    if (slug) {
      query.slug = slug;
    } else if (search) {
      const searchRegex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      query.$or = [
        { name: searchRegex },
        { slug: searchRegex },
        { designation: searchRegex },
        { departments: searchRegex },
        { email: searchRegex }
      ];
    }

    const projection: Record<string, any> = type === "faculty" && !slug ? {
      name: 1,
      slug: 1,
      designation: 1,
      departments: 1,
      degree: 1,
      email: 1,
      imageUrl: 1,
      officeLocation: 1,
      ratingSummary: 1
    } : {};

    const pipeline: any[] = [{ $match: query }];

    const order = type === "faculty" && !slug && Object.hasOwn(SORTS, sort) ? SORTS[sort] : undefined;
    if (order) {
      if (sort === "comments") await backfillMissingCommentCounts();
      if (sort === "rating_low") {
        // Unrated faculty go last instead of counting as the lowest rating.
        pipeline.push({ $addFields: { hasRating: { $gt: ["$ratingSummary.totalRatings", 0] } } });
      }
      pipeline.push({ $sort: order });
    } else {
      pipeline.push({ $sort: { _id: 1 } });
    }

    pipeline.push({ $skip: skip });
    pipeline.push({ $limit: PAGE_SIZE + 1 });

    if (Object.keys(projection).length > 0) {
      pipeline.push({ $project: projection });
    }

    const items = await collection.aggregate(pipeline).toArray();
    const hasMore = items.length > PAGE_SIZE;
    const rawResultItems = hasMore ? items.slice(0, PAGE_SIZE) : items;
    const resultItems = rawResultItems.map(item => {
      const name = formatFacultyName(item.name);
      return { ...item, _id: item._id?.toString() || item.slug, name };
    });

    return NextResponse.json({
      success: true,
      data: {
        items: type === "faculty" ? await withCommentCounts(resultItems) : resultItems,
        hasMore,
        nextPage: hasMore ? page + 1 : null,
        page
      }
    });
  } catch {
    return errorResponse("Failed to load directory", {}, 500);
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireStudentResponse(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const body = await req.json();
    const facultyNames = Array.isArray(body?.facultyNames) ? body.facultyNames : [];
    const results = await matchFacultyProfiles(facultyNames);
    return NextResponse.json({ success: true, data: await withCommentCounts(results) });
  } catch (err: any) {
    return errorResponse(err.message || "Failed to match assigned faculty", {}, 500);
  }
}
