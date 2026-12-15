"use client";
import { useEffect, useState } from "react";
import { ExternalLink, Mail } from "lucide-react";
import API from "@/lib/api/axiosClient";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SubCard } from "@/components/ui/sub-card";
import type { FacultyDetails, FacultyItem } from "@/types/faculty";

const LISTS: { title: string; key: keyof FacultyDetails }[] = [
  { title: "Experience", key: "experience" },
  { title: "Publications", key: "publications" },
  { title: "Projects", key: "projects" },
  { title: "Patents", key: "patents" },
  { title: "Doctoral scholars", key: "doctoralScholars" },
];
const PREVIEW_ITEMS = 5;

function ListSection({ title, items }: { title: string; items: string[] }) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? items : items.slice(0, PREVIEW_ITEMS);

  return (
    <SubCard className="space-y-3">
      <h3 className="text-sm font-semibold">
        {title} <span className="font-normal text-muted-foreground">({items.length})</span>
      </h3>
      <ul className="list-disc space-y-2 pl-4 text-sm leading-relaxed text-muted-foreground">
        {visible.map((item, index) => (
          <li key={index} className="break-words">
            {item}
          </li>
        ))}
      </ul>
      {items.length > PREVIEW_ITEMS && (
        <Button variant="outline" size="sm" onClick={() => setExpanded((value) => !value)}>
          {expanded ? "Show less" : `Show all ${items.length}`}
        </Button>
      )}
    </SubCard>
  );
}

export function FacultyAbout({ faculty }: { faculty: FacultyItem }) {
  const id = faculty.slug || faculty._id || "";
  const [profile, setProfile] = useState<FacultyItem | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setFailed(false);
    API.get(`/faculty/${encodeURIComponent(id)}`, { signal: controller.signal })
      .then((response) => setProfile(response.data.data.faculty))
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [id, attempt]);

  if (failed)
    return (
      <Button variant="outline" onClick={() => setAttempt((value) => value + 1)}>
        Couldn&apos;t load the profile. Retry
      </Button>
    );
  if (!profile)
    return (
      <div className="space-y-3" role="status" aria-label="Loading profile">
        <Skeleton className="h-16 rounded-2xl" />
        <Skeleton className="h-32 rounded-2xl" />
      </div>
    );

  const details = profile.details || {};
  const interests = details.researchInterests || [];

  return (
    <div className="space-y-3">
      {(profile.email || profile.degree || profile.profileUrl) && (
        <SubCard className="space-y-3 text-sm">
          {profile.degree && <p>{profile.degree}</p>}
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {profile.email && (
              <a href={`mailto:${profile.email}`} className="flex min-w-0 items-center gap-2 hover:underline">
                <Mail className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="break-all">{profile.email}</span>
              </a>
            )}
            {profile.profileUrl && (
              <a
                href={profile.profileUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 hover:underline"
              >
                <ExternalLink className="h-4 w-4 text-muted-foreground" /> Official profile
              </a>
            )}
          </div>
        </SubCard>
      )}

      {!!details.education?.length && (
        <SubCard className="space-y-3">
          <h3 className="text-sm font-semibold">Education</h3>
          {details.education.map((item, index) => (
            <div key={index} className="text-sm">
              <p className="font-medium">
                {item.degree}
                {item.year && <span className="ml-2 font-normal text-muted-foreground">{item.year}</span>}
              </p>
              {!!item.details?.length && <p className="text-muted-foreground">{item.details.join(" · ")}</p>}
            </div>
          ))}
        </SubCard>
      )}

      {interests.length > 0 && (
        <SubCard className="space-y-3">
          <h3 className="text-sm font-semibold">Research interests</h3>
          <div className="flex flex-wrap gap-1.5">
            {interests.map((item, index) => (
              <Badge key={index} variant="outline">
                {item}
              </Badge>
            ))}
          </div>
        </SubCard>
      )}

      {LISTS.map(({ title, key }) => {
        const items = details[key] as string[] | undefined;
        return items?.length ? <ListSection key={key} title={title} items={items} /> : null;
      })}
    </div>
  );
}
