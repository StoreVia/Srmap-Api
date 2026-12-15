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
import { FacultyRatingModal } from "@/components/page/faculty/FacultyRatingModal";
import { FacultyItem, FacultySort, StaffItem, FacultyRatingSummary } from "@/types/faculty";
import { Search, Loader2, GraduationCap, Users, ArrowUpDown } from "lucide-react";

const SORT_OPTIONS: { value: FacultySort; label: string }[] = [
  { value: "comments", label: "Most comments" },
  { value: "ratings", label: "Most ratings" },
  { value: "rating_high", label: "Highest rated" },
  { value: "rating_low", label: "Lowest rated" },
];
const SEARCH_DELAY = 350;
const GRID = "grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3";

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
  const [sortBy, setSortBy] = useState<FacultySort>("comments");

  const [items, setItems] = useState<Array<FacultyItem | StaffItem>>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const [myFaculty, setMyFaculty] = useState<FacultyItem[]>([]);

  const [selectedFaculty, setSelectedFaculty] = useState<FacultyItem | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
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

  const applySearch = useCallback((value: string) => {
    const query = value.trim();
    setActiveSearch(query);
    window.history.replaceState(null, "", query ? `/faculty?search=${encodeURIComponent(query)}` : "/faculty");
  }, []);

  // Search as you type.
  useEffect(() => {
    if (!searchInitialized || searchInput.trim() === activeSearch) return;
    const timer = setTimeout(() => applySearch(searchInput), SEARCH_DELAY);
    return () => clearTimeout(timer);
  }, [searchInput, activeSearch, applySearch, searchInitialized]);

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

  const handleDetailOpenChange = (open: boolean) => {
    setDetailModalOpen(open);
    // A ?slug= link lists only that person, so drop it on close to show the full directory.
    if (!open && urlSlug) {
      window.history.replaceState(null, "", "/faculty");
    }
  };

  const updateFaculty = useCallback((id: string, patch: Partial<Pick<FacultyItem, "commentCount" | "ratingSummary">>) => {
    const update = <T extends FacultyItem | StaffItem>(item: T) =>
      "slug" in item && (item._id === id || item.slug === id) ? { ...item, ...patch } : item;
    setItems(current => current.map(update));
    setMyFaculty(current => current.map(update));
    setSelectedFaculty(current => current && update(current));
  }, []);

  const selectedSlug = selectedFaculty?.slug || selectedFaculty?._id;
  const handleCommentCountChange = useCallback((commentCount: number) => {
    if (selectedSlug) updateFaculty(selectedSlug, { commentCount });
  }, [selectedSlug, updateFaculty]);

  const handleRateFaculty = (faculty: FacultyItem) => {
    setRatingFaculty(faculty);
    setRatingModalOpen(true);
  };

  const handleRatingSuccess = (facultyId: string, ratingSummary: FacultyRatingSummary) => {
    updateFaculty(facultyId, { ratingSummary });
  };

  // Search results already include the student's own faculty.
  const showMyFaculty = isAuthenticated && tab === "faculty" && !activeSearch && myFaculty.length > 0;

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
      <div className="flex flex-col gap-3 lg:flex-row">
        <Tabs value={tab} onValueChange={val => { setTab(val === "staff" ? "staff" : "faculty"); handleClearSearch(); }}>
          <TabsList className="grid w-full grid-cols-2 lg:w-56">
            <TabsTrigger value="faculty" className="gap-2">
              <GraduationCap className="h-4 w-4" /> Faculty
            </TabsTrigger>
            <TabsTrigger value="staff" className="gap-2">
              <Users className="h-4 w-4" /> Staff
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <form
          onSubmit={(event) => { event.preventDefault(); applySearch(searchInput); }}
          className="relative min-w-0 flex-1"
        >
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder={tab === "faculty" ? "Search name or department" : "Search staff"}
            aria-label={tab === "faculty" ? "Search faculty" : "Search staff"}
            className="h-11 pl-10"
          />
        </form>
      </div>

      {showMyFaculty && (
        <section className="space-y-3">
          <h2 className="font-semibold">
            My faculty <span className="font-normal text-muted-foreground">({myFaculty.length})</span>
          </h2>
          <div className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-2">
            {myFaculty.map((item) => (
              <FacultyCard
                key={item._id || item.slug}
                faculty={item}
                onSelect={handleSelectFaculty}
                onRate={handleRateFaculty}
                className="w-[280px] shrink-0 snap-start"
              />
            ))}
          </div>
        </section>
      )}

      {tab === "faculty" && (
        <div className="flex items-center justify-between gap-3">
          <h2 className="min-w-0 truncate font-semibold">
            {activeSearch ? "Results" : "All faculty"}
          </h2>
          <Select value={sortBy} onValueChange={(value) => setSortBy(value as FacultySort)}>
            <SelectTrigger aria-label="Sort faculty" className="h-10 w-auto shrink-0 gap-2">
              <ArrowUpDown className="h-4 w-4 shrink-0 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              {SORT_OPTIONS.map(({ value, label }) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {loading ? (
        <div className={GRID} role="status" aria-label="Loading directory">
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
        <div className={GRID}>
          {items.map((item) => (
            tab === "faculty" ? (
              <FacultyCard
                key={item._id || item.name}
                faculty={item as FacultyItem}
                onSelect={handleSelectFaculty}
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
        <div className={GRID} role="status" aria-label="Loading more faculty">
          {Array.from({ length: 4 }, (_, index) => <FacultyCardSkeleton key={index} />)}
        </div>
      )}

      <div ref={observerRef} className="h-6 w-full" />

      <FacultyDetailModal
        faculty={selectedFaculty}
        open={detailModalOpen}
        onOpenChange={handleDetailOpenChange}
        onRateClick={handleRateFaculty}
        onCommentCountChange={handleCommentCountChange}
      />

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
