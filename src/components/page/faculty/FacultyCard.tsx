"use client";
import { MessageCircle, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatFacultyName } from "@/shared/utils/faculty";
import { cn } from "@/shared/utils/functions";
import type { FacultyItem } from "@/types/faculty";
import { FacultyAvatar } from "./FacultyAvatar";

interface FacultyCardProps {
  faculty: FacultyItem;
  onSelect: (faculty: FacultyItem) => void;
  onRate: (faculty: FacultyItem) => void;
  className?: string;
}

/** The whole card opens the profile; only Rate is a separate action. */
export function FacultyCard({ faculty, onSelect, onRate, className }: FacultyCardProps) {
  const name = formatFacultyName(faculty.name);
  const summary = faculty.ratingSummary;
  const ratings = summary?.totalRatings ?? 0;
  const comments = faculty.commentCount ?? 0;

  return (
    <Card
      className={cn(
        "relative flex flex-col justify-between gap-4 p-4 transition-colors hover:border-foreground/25",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <FacultyAvatar name={name} imageUrl={faculty.imageUrl} />
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 font-semibold leading-snug">
            <button
              type="button"
              onClick={() => onSelect(faculty)}
              className="text-left after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
            >
              {name}
            </button>
          </h3>
          <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{faculty.designation}</p>
          {!!faculty.departments?.length && (
            <p className="line-clamp-1 text-xs text-muted-foreground">{faculty.departments.join(", ")}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4 border-t pt-3 text-sm">
        <span className="flex items-center gap-1.5">
          <Star className={cn("h-4 w-4", ratings ? "fill-amber-500 text-amber-500" : "text-muted-foreground")} />
          {ratings ? (
            <>
              <span className="font-semibold tabular-nums">{summary!.overallAvg}</span>
              <span className="text-xs tabular-nums text-muted-foreground">({ratings})</span>
            </>
          ) : (
            <span className="text-xs text-muted-foreground">No ratings</span>
          )}
        </span>
        <span className={cn("flex items-center gap-1.5", !comments && "text-muted-foreground")}>
          <MessageCircle className="h-4 w-4" />
          <span className="font-semibold tabular-nums">{comments}</span>
          <span className="sr-only">comments</span>
        </span>
        <Button
          variant="outline"
          size="sm"
          className="relative z-10 ml-auto h-8"
          aria-label={`Rate ${name}`}
          onClick={() => onRate(faculty)}
        >
          Rate
        </Button>
      </div>
    </Card>
  );
}

export function FacultyCardSkeleton() {
  return (
    <Card className="space-y-4 p-4" aria-hidden="true">
      <div className="flex items-start gap-3">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="flex-1 space-y-2 pt-1">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
      <div className="flex items-center justify-between border-t pt-3">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-8 w-14 rounded-full" />
      </div>
    </Card>
  );
}
