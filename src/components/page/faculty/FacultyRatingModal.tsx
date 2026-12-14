"use client";
import Link from "next/link";
import { formatFacultyName } from "@/shared/utils/faculty";
import React, { useEffect, useState } from "react";
import { extractErrorMessage } from "@/shared/utils/functions";
import API from "@/lib/api/axiosClient";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/hooks/utils/useToast";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogWindowClose } from "@/components/ui/dialog";
import { FacultyItem, FacultyRatingSummary } from "@/types/faculty";
import { Star, Loader2 } from "lucide-react";

interface FacultyRatingModalProps {
  faculty: FacultyItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRatingSuccess: (facultyId: string, summary: FacultyRatingSummary) => void;
}

const CATEGORIES = [
  { key: "teaching", label: "Teaching", desc: "Clarity & syllabus coverage" },
  { key: "exams", label: "Exams", desc: "Paper fairness & syllabus alignment" },
  { key: "correction", label: "Correction", desc: "Strict vs lenient paper evaluation" },
  { key: "marks", label: "Marks", desc: "Generosity with internals & grading" }
] as const;

type RatingKey = (typeof CATEGORIES)[number]["key"];
type RatingValues = Record<RatingKey, number>;

const DEFAULT_RATINGS: RatingValues = {
  teaching: 4,
  exams: 4,
  correction: 4,
  marks: 4
};

function ratingValues(value: Record<string, unknown>): RatingValues | null {
  const ratings = {
    teaching: Number(value.teaching),
    exams: Number(value.exams),
    correction: Number(value.correction),
    marks: Number(value.marks)
  };
  return Object.values(ratings).every(rating => Number.isInteger(rating) && rating >= 1 && rating <= 5)
    ? ratings
    : null;
}

export function FacultyRatingModal({
  faculty,
  open,
  onOpenChange,
  onRatingSuccess
}: FacultyRatingModalProps) {
  const { isAuthenticated } = useAuth();
  const [ratings, setRatings] = useState<RatingValues>(DEFAULT_RATINGS);
  const [savedRating, setSavedRating] = useState<RatingValues | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loadingRating, setLoadingRating] = useState(false);
  const [ratingLoadError, setRatingLoadError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const targetId = faculty?._id || faculty?.slug;

  useEffect(() => {
    if (!open || !targetId) return;
    let active = true;
    setSavedRating(null);
    setRatings(DEFAULT_RATINGS);
    setIsEditing(false);
    setLoadingRating(false);
    setRatingLoadError(false);

    if (!isAuthenticated) return;
    setLoadingRating(true);
    API.get(`/faculty/${encodeURIComponent(targetId)}`)
      .then(response => {
        if (!active) return;
        const studentRating = response.data?.data?.studentRating;
        if (studentRating) {
          const previousRating = ratingValues(studentRating);
          if (!previousRating) {
            setRatingLoadError(true);
            return;
          }
          setSavedRating(previousRating);
          setRatings(previousRating);
        } else {
          setIsEditing(true);
        }
      })
      .catch(() => {
        if (!active) return;
        setRatingLoadError(true);
        toast({
          title: "Unable to load your rating",
          description: "Please retry before submitting so an existing rating is not overwritten.",
          variant: "destructive"
        });
      })
      .finally(() => {
        if (active) setLoadingRating(false);
      });

    return () => {
      active = false;
    };
  }, [open, targetId, isAuthenticated]);

  const displayName = formatFacultyName(faculty?.name || "");

  const handleSubmit = async () => {
    if (!targetId || !isAuthenticated || loadingRating || ratingLoadError) return;
    setSubmitting(true);
    try {
      const res = await API.post(`/faculty/${encodeURIComponent(targetId)}/rate`, ratings);
      if (res.data?.success) {
        const userRating = res.data.data.userRating;
        const updatedRating = ratingValues(userRating);
        if (!updatedRating) throw new Error("The server returned an invalid rating.");

        setSavedRating(updatedRating);
        setRatings(updatedRating);
        setIsEditing(false);
        toast({
          title: savedRating ? "Rating updated" : "Rating submitted",
          description: `Your rating for ${displayName} has been saved.`
        });
        onRatingSuccess(String(faculty?._id || targetId), res.data.data.ratingSummary);
      }
    } catch (err) {
      toast({
        title: "Submission failed",
        description: extractErrorMessage(err),
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  const cancelEdit = () => {
    if (savedRating && isEditing) {
      setRatings(savedRating);
      setIsEditing(false);
    } else {
      onOpenChange(false);
    }
  };

  const canEdit = isAuthenticated && !loadingRating && !ratingLoadError && (!savedRating || isEditing);
  const isReadOnly = !!savedRating && !isEditing;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md w-[94vw] sm:w-full max-h-[85vh] overflow-hidden flex flex-col p-0 rounded-xl">
        <DialogHeader className="p-3.5 sm:p-4 border-b bg-muted/20 flex-shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <DialogTitle className="text-base font-bold truncate">
                {isReadOnly ? `Your rating for ${displayName}` : `Rate ${displayName}`}
              </DialogTitle>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Rate each category from 1 to 5. You can edit your rating later.
              </p>
            </div>
            <DialogWindowClose />
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-3.5 space-y-2">
          {loadingRating ? (
            <div className="flex items-center justify-center gap-2 py-8 text-xs text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading your rating...
            </div>
          ) : !isAuthenticated ? (
            <div className="py-8 text-center text-sm text-muted-foreground">
              Sign in to submit or edit a faculty rating.
            </div>
          ) : ratingLoadError ? (
            <p className="py-8 text-center text-sm text-destructive">
              Could not load your existing rating. Close and reopen this dialog to retry.
            </p>
          ) : (
            <>
              {isReadOnly && (
                <p className="px-1 text-xs font-semibold text-muted-foreground">Your rating</p>
              )}
              {CATEGORIES.map(({ key, label, desc }) => (
                <div key={key} className="p-2.5 rounded-lg border bg-muted/20 flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-foreground">{label}</div>
                    <div className="text-[10px] text-muted-foreground truncate">{desc}</div>
                  </div>

                  <div className="flex items-center gap-1 flex-shrink-0">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        disabled={!canEdit}
                        aria-label={`${label}: ${star} star${star === 1 ? "" : "s"}`}
                        onClick={() => setRatings(prev => ({ ...prev, [key]: star }))}
                        className={`p-1 rounded transition-colors disabled:cursor-default ${
                          star <= ratings[key]
                            ? isReadOnly
                              ? "text-muted-foreground"
                              : "text-amber-500"
                            : "text-muted-foreground/30"
                        }`}
                      >
                        <Star className={`w-4 h-4 ${star <= ratings[key] ? (isReadOnly ? "fill-muted-foreground" : "fill-amber-500") : ""}`} />
                      </button>
                    ))}
                    <span className={`text-xs font-mono font-bold ml-1 w-6 text-right ${isReadOnly ? "text-muted-foreground" : "text-primary"}`}>
                      {ratings[key]}
                    </span>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        <DialogFooter className="p-3 border-t bg-muted/20 flex-shrink-0 flex items-center justify-end gap-2">
          <Button variant="outline" size="sm" onClick={cancelEdit} disabled={submitting}>
            {savedRating && isEditing ? "Cancel" : "Close"}
          </Button>
          {isAuthenticated && savedRating && !isEditing && !loadingRating && (
            <Button size="sm" onClick={() => setIsEditing(true)}>
              Edit rating
            </Button>
          )}
          {canEdit && (
            <Button size="sm" onClick={handleSubmit} disabled={submitting}>
              {submitting && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
              {savedRating ? "Save changes" : "Submit rating"}
            </Button>
          )}
          {!isAuthenticated && (
            <Button asChild size="sm">
              <Link href={`/login?redirect=${encodeURIComponent(`/faculty?slug=${faculty?.slug || ""}`)}`}>
                Sign in
              </Link>
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
