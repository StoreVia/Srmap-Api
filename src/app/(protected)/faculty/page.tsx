"use client";
import React, { useState, useEffect, useRef, useCallback, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { extractErrorMessage } from "@/shared/utils/functions";
import API from "@/lib/api/axiosClient";
import { useAuth } from "@/context/AuthContext";
import { useStudentData } from "@/context/StudentContext";
import { toast } from "@/hooks/utils/useToast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FacultyCard, FacultyCardSkeleton } from "@/components/page/faculty/FacultyCard";
import { StaffCard } from "@/components/page/faculty/StaffCard";
import { FacultyDetailModal } from "@/components/page/faculty/FacultyDetailModal";
import { FacultyCommentsDialog } from "@/components/page/faculty/FacultyComments";
import { FacultyRatingModal } from "@/components/page/faculty/FacultyRatingModal";
import { FacultyItem, StaffItem, FacultyRatingSummary } from "@/types/faculty";
import { Search, Loader2, GraduationCap, Users, ArrowUpDown, ChevronDown } from "lucide-react";

function FacultyDirectoryContent() {
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get("search") || "";
  const urlSlug = searchParams.get("slug") || "";
  const urlType = searchParams.get("type");

  const { isAuthenticated } = useAuth();
  const { subjects } = useStudentData();

  const [tab, setTab] = useState<"faculty" | "staff">(urlType === "staff" ? "staff" : "faculty");
  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [searchInitialized, setSearchInitialized] = useState(false);
  const [sortBy, setSortBy] = useState<"default" | "rating_high" | "rating_low">("default");

  const [items, setItems] = useState<Array<FacultyItem | StaffItem>>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const [myFaculty, setMyFaculty] = useState<FacultyItem[]>([]);
  const [isMyFacultyOpen, setIsMyFacultyOpen] = useState(false);

  const [selectedFaculty, setSelectedFaculty] = useState<FacultyItem | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [commentsFaculty, setCommentsFaculty] = useState<FacultyItem | null>(null);
  const [ratingFaculty, setRatingFaculty] = useState<FacultyItem | null>(null);
  const [ratingModalOpen, setRatingModalOpen] = useState(false);

  const observerRef = useRef<HTMLDivElement | null>(null);
  const directoryRequest = useRef<AbortController | null>(null);
  const initialModalCheckedRef = useRef(false);
  const initialUrlSearchRef = useRef(urlSearch);

  useEffect(() => {
    const navigation = window.performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (navigation?.type === "reload" && navigation.name === window.location.href) {
      const currentUrl = new URL(window.location.href);
      if (currentUrl.searchParams.has("search")) {
        currentUrl.searchParams.delete("search");
        window.history.replaceState(null, "", `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`);
      }
      initialUrlSearchRef.current = "";
      setSearchInput("");
      setActiveSearch("");
    } else {
      setSearchInput(initialUrlSearchRef.current);
      setActiveSearch(initialUrlSearchRef.current);
    }
    setSearchInitialized(true);
  }, []);

  const rawFacultyNames = useMemo(() => {
    const names: string[] = [];
    const seen = new Set<string>();
    for (const sub of subjects || []) {
      if (!sub.faculty || sub.faculty === "null") continue;
      const parts = sub.faculty.split(",").map(p => p.trim()).filter(Boolean);
      for (const p of parts) {
        if (/skilling|trainer|tmp\d|ises\d/i.test(p)) continue;
        const clean = p.replace(/\s*\(\s*[^)]+\s*\)/g, "").trim();
        if (clean && !seen.has(clean.toLowerCase())) {
          seen.add(clean.toLowerCase());
          names.push(clean);
        }
      }
    }
    return names;
  }, [subjects]);

  useEffect(() => {
    if (!isAuthenticated || rawFacultyNames.length === 0) return;
    let isMounted = true;

    API.post("/faculty", { facultyNames: rawFacultyNames })
      .then(res => {
        if (!isMounted) return;
        if (res.data?.success && Array.isArray(res.data.data)) {
          setMyFaculty(res.data.data);
        }
      })
      .catch(() => {});

    return () => { isMounted = false; };
  }, [isAuthenticated, rawFacultyNames]);

  const displayedMyFaculty = useMemo(() => {
    let list = [...myFaculty];
    if (activeSearch) {
      const q = activeSearch.toLowerCase();
      list = list.filter(f =>
        f.name.toLowerCase().includes(q) ||
        f.departments?.some(d => d.toLowerCase().includes(q)) ||
        f.designation?.toLowerCase().includes(q)
      );
    }
    if (sortBy === "rating_high") {
      list.sort((a, b) => (b.ratingSummary?.overallAvg || 0) - (a.ratingSummary?.overallAvg || 0));
    } else if (sortBy === "rating_low") {
      list.sort((a, b) => {
        const aAvg = a.ratingSummary?.overallAvg ?? 999;
        const bAvg = b.ratingSummary?.overallAvg ?? 999;
        return aAvg - bAvg;
      });
    }
    return list;
  }, [myFaculty, activeSearch, sortBy]);

  const fetchItems = useCallback(async (targetPage = 1, isInitial = false, query = activeSearch, currentTab = tab, currentSort = sortBy) => {
    directoryRequest.current?.abort();
    const request = new AbortController();
    directoryRequest.current = request;
    if (isInitial) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const params = new URLSearchParams();
      params.set("type", currentTab);
      params.set("page", String(targetPage));
      if (currentTab === "faculty") {
        params.set("sort", currentSort);
      }
      if (urlSlug && isInitial) {
        params.set("slug", urlSlug);
      } else if (query) {
        params.set("search", query);
      }

      const res = await API.get("/faculty", { params, signal: request.signal });
      if (request.signal.aborted) return;
      if (res.data?.success) {
        const fetched: (FacultyItem | StaffItem)[] = res.data.data.items || [];
        const more = !!res.data.data.hasMore;

        if (isInitial || targetPage === 1) {
          setItems(fetched);
          setPage(1);
          if (!initialModalCheckedRef.current) {
            initialModalCheckedRef.current = true;
            if (urlSlug) {
              const matched = fetched.find(f => "slug" in f && f.slug === urlSlug);
              if (matched) {
                setSelectedFaculty(matched as FacultyItem);
                setDetailModalOpen(true);
              }
            } else if (initialUrlSearchRef.current && activeSearch && fetched.length > 0 && currentTab === "faculty") {
              const initialSearch = initialUrlSearchRef.current.toLowerCase();
              const exact = fetched.find(f => f.name?.toLowerCase().includes(initialSearch));
              if (exact) {
                setSelectedFaculty(exact as FacultyItem);
                setDetailModalOpen(true);
              }
            }
          }
        } else {
          setItems(prev => [...prev, ...fetched]);
          setPage(targetPage);
        }
        setHasMore(more);
      }
    } catch (err) {
      if (request.signal.aborted) return;
      toast({
        title: "Failed to load directory",
        description: extractErrorMessage(err),
        variant: "destructive"
      });
    } finally {
      if (!request.signal.aborted) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  }, [activeSearch, tab, sortBy, urlSlug]);

  useEffect(() => {
    if (!searchInitialized) return;
    void fetchItems(1, true, activeSearch, tab, sortBy);
    return () => directoryRequest.current?.abort();
  }, [tab, activeSearch, sortBy, fetchItems, searchInitialized]);

  const handleManualSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = searchInput.trim();
    setActiveSearch(query);
    const newUrl = query ? `/faculty?search=${encodeURIComponent(query)}` : `/faculty`;
    window.history.replaceState(null, "", newUrl);
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setActiveSearch("");
    window.history.replaceState(null, "", `/faculty`);
  };

  useEffect(() => {
    if (!observerRef.current || !hasMore || loading || loadingMore) return;

    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore && !loadingMore) {
        fetchItems(page + 1, false, activeSearch, tab, sortBy);
      }
    }, { threshold: 0.1, rootMargin: "200px" });

    observer.observe(observerRef.current);
    return () => observer.disconnect();
  }, [hasMore, loading, loadingMore, page, activeSearch, tab, sortBy, fetchItems]);

  const handleSelectFaculty = (faculty: FacultyItem) => {
    setSelectedFaculty(faculty);
    setDetailModalOpen(true);
  };

  const handleOpenComments = (faculty: FacultyItem) => {
    setDetailModalOpen(false);
    setCommentsFaculty(faculty);
  };

  const updateFaculty = useCallback((id: string, patch: Pick<FacultyItem, "commentCount" | "ratingSummary">) => {
    const update = <T extends FacultyItem | StaffItem>(item: T) =>
      "slug" in item && (item._id === id || item.slug === id) ? { ...item, ...patch } : item;
    setItems(current => current.map(update));
    setMyFaculty(current => current.map(update));
    setSelectedFaculty(current => current && update(current));
  }, []);

  const commentSlug = commentsFaculty?.slug || commentsFaculty?._id;
  const handleCommentCountChange = useCallback((commentCount: number) => {
    if (commentSlug) updateFaculty(commentSlug, { commentCount });
  }, [commentSlug, updateFaculty]);

  const handleRateFaculty = (faculty: FacultyItem) => {
    setRatingFaculty(faculty);
    setRatingModalOpen(true);
  };

  const handleRatingSuccess = (facultyId: string, ratingSummary: FacultyRatingSummary) => {
    updateFaculty(facultyId, { ratingSummary });
  };

  return (
    <div className={isAuthenticated ? "w-full space-y-6 pb-20" : "mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6"}>
      {!isAuthenticated && (
        <header className="flex items-center justify-between gap-4">
          <h1 className="text-xl font-bold sm:text-2xl">Faculty &amp; Staff Directory</h1>
          <Button asChild size="sm">
            <Link href="/login?redirect=/faculty">Sign in</Link>
          </Button>
        </header>
      )}
      <div className="flex flex-col md:flex-row md:items-center md:justify-end gap-4">

        <Tabs value={tab} onValueChange={val => { setTab(val === "staff" ? "staff" : "faculty"); handleClearSearch(); }} className="w-full md:w-auto">
          <TabsList className="grid w-full md:w-64 grid-cols-2">
            <TabsTrigger value="faculty" className="text-xs sm:text-sm flex items-center gap-2">
              <GraduationCap className="w-4 h-4" />
              Faculty
            </TabsTrigger>
            <TabsTrigger value="staff" className="text-xs sm:text-sm flex items-center gap-2">
              <Users className="w-4 h-4" />
              Staff
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <form onSubmit={handleManualSearch} className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={`Search ${tab === "faculty" ? "faculty by name, dept, designation..." : "staff members..."}`}
              className="pl-9 pr-4"
            />
          </div>
          <Button type="submit">Search</Button>
          {activeSearch && (
            <Button type="button" variant="outline" onClick={handleClearSearch}>
              Clear
            </Button>
          )}
        </form>

        {tab === "faculty" && (
          <div className="w-full sm:w-auto">
            <Select value={sortBy} onValueChange={val => setSortBy(val === "rating_high" || val === "rating_low" ? val : "default")}>
              <SelectTrigger className="w-full sm:w-[170px] text-xs h-10">
                <ArrowUpDown className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="default">Default</SelectItem>
                <SelectItem value="rating_high">Highest Rated</SelectItem>
                <SelectItem value="rating_low">Lowest Rated</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {isAuthenticated && tab === "faculty" && displayedMyFaculty.length > 0 && (
        <div className="rounded-xl border border-border/70 bg-card/60 p-3.5 sm:p-4 shadow-sm transition-all">
          <button
            type="button"
            onClick={() => setIsMyFacultyOpen((prev) => !prev)}
            className="flex w-full items-center justify-between text-left group cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-primary/10 text-primary group-hover:bg-primary/20 transition-colors">
                <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <span className="text-base sm:text-lg font-bold tracking-tight text-foreground group-hover:text-primary transition-colors">
                My Faculty
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors">
              <span>{isMyFacultyOpen ? "Collapse" : "Expand"}</span>
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isMyFacultyOpen ? "rotate-180" : ""}`} />
            </div>
          </button>

          {isMyFacultyOpen && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pt-4 border-t border-border/50 mt-3 animate-in fade-in-50 duration-200">
              {displayedMyFaculty.map((item) => (
                <FacultyCard
                  key={`my-${item._id || item.slug}`}
                  faculty={item}
                  onSelect={handleSelectFaculty}
                  onComment={handleOpenComments}
                  onRate={handleRateFaculty}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {isAuthenticated && tab === "faculty" && displayedMyFaculty.length > 0 && isMyFacultyOpen && (
        <div className="flex items-center justify-between pt-1">
          <h2 className="text-base sm:text-lg font-semibold tracking-tight text-foreground flex items-center gap-2">
            <Users className="w-4 h-4 text-muted-foreground" />
            <span>All Faculty Directory</span>
          </h2>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" role="status" aria-label="Loading directory">
          {Array.from({ length: 8 }, (_, index) => <FacultyCardSkeleton key={index} />)}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 border rounded-lg bg-card/40">
          <p className="text-base font-medium text-foreground">No records found</p>
          <p className="text-xs text-muted-foreground mt-1">
            {activeSearch ? `No matches for "${activeSearch}". Try another query.` : "Directory is currently empty."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {items.map((item) => (
            tab === "faculty" ? (
              <FacultyCard
                key={item._id || item.name}
                faculty={item as FacultyItem}
                onSelect={handleSelectFaculty}
                onComment={handleOpenComments}
                onRate={handleRateFaculty}
              />
            ) : (
              <StaffCard
                key={item._id || item.name}
                staff={item as StaffItem}
              />
            )
          ))}
        </div>
      )}

      {loadingMore && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" role="status" aria-label="Loading more faculty">
          {Array.from({ length: 4 }, (_, index) => <FacultyCardSkeleton key={index} />)}
        </div>
      )}

      <div ref={observerRef} className="h-6 w-full" />

      <FacultyDetailModal
        faculty={selectedFaculty}
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        onRateClick={handleRateFaculty}
      />

      {commentsFaculty && commentSlug && (
        <FacultyCommentsDialog
          key={commentSlug}
          facultyName={commentsFaculty.name}
          facultySlug={commentSlug}
          onClose={() => setCommentsFaculty(null)}
          onCountChange={handleCommentCountChange}
        />
      )}

      <FacultyRatingModal
        faculty={ratingFaculty}
        open={ratingModalOpen}
        onOpenChange={setRatingModalOpen}
        onRatingSuccess={handleRatingSuccess}
      />
    </div>
  );
}

export default function FacultyDirectoryPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-muted-foreground"><Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />Loading directory...</div>}>
      <FacultyDirectoryContent />
    </Suspense>
  );
}
