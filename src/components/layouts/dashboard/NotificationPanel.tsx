"use client";
import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useNotifications } from "@/hooks/utils/useNotification";
import { ChevronDown } from "lucide-react";

const mdLinkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
const routeRegex = /\/[a-zA-Z0-9\/-]+/g;
const REFRESH_INTERVAL = 30 * 1000;

export const NotificationPanel: React.FC = () => {
  const router = useRouter();
  const notifications = useNotifications();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const lastRefreshRef = useRef<number>(0);
  const notificationPanelRef = useRef<HTMLDivElement | null>(null);

  const processRoutes = (text: string) => {
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    const matches = [...text.matchAll(routeRegex)];

    matches.forEach((match, i) => {
      const matchStart = match.index!;
      const matchEnd = matchStart + match[0].length;

      if (matchStart > lastIndex) {
        parts.push(text.slice(lastIndex, matchStart));
      }

      const fullRoute = match[0];
      const displayText = fullRoute.split("/").filter(Boolean).pop();

      parts.push(
        <span
          key={`route-${i}-${fullRoute}`}
          data-notif-ignore="true"
          onClick={(e) => {
            e.stopPropagation();
            router.push(fullRoute);
          }}
          className="text-blue-300 underline cursor-pointer"
        >
          {displayText}
        </span>
      );

      lastIndex = matchEnd;
    });

    if (lastIndex < text.length) {
      parts.push(text.slice(lastIndex));
    }

    return parts;
  };

  const renderNotification = (text: string) => {
    let elements: React.ReactNode[] = [];
    let lastIndex = 0;
    const matches = [...text.matchAll(mdLinkRegex)];

    matches.forEach((match, i) => {
      const [fullMatch, linkText, url] = match;
      const matchStart = match.index!;
      const matchEnd = matchStart + fullMatch.length;
      const beforeText = text.slice(lastIndex, matchStart);
      elements.push(...processRoutes(beforeText));
      elements.push(
        <a
          key={`md-${i}`}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-300 underline"
          data-notif-ignore="true"
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          {linkText}
        </a>
      );
      lastIndex = matchEnd;
    });
    elements.push(...processRoutes(text.slice(lastIndex)));
    return elements;
  };

  const handleNotificationBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (
      target &&
      target.closest &&
      (target.closest("a") ||
        target.closest("button") ||
        target.closest("[data-notif-ignore]"))
    ) {
      return;
    }
    setIsNotificationsOpen((prev) => !prev);
    const now = Date.now();
    if (now - lastRefreshRef.current >= REFRESH_INTERVAL) {
      notifications.refresh();
      lastRefreshRef.current = now;
    }
  };

  useEffect(() => {
    if (!isNotificationsOpen) return;

    const closeNotificationsOnOutsidePress = (event: PointerEvent) => {
      if (!notificationPanelRef.current?.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };

    document.addEventListener("pointerdown", closeNotificationsOnOutsidePress);
    return () =>
      document.removeEventListener("pointerdown", closeNotificationsOnOutsidePress);
  }, [isNotificationsOpen]);

  if (!notifications.notifications.length) return null;

  return (
    <div ref={notificationPanelRef} className="relative z-10">
      <div
        onClick={handleNotificationBarClick}
        className="notifications-bar cursor-pointer bg-blue-400/10 text-blue-100 py-2 px-3 sm:px-6 flex items-start justify-between border-b border-border/40 transition-colors hover:bg-muted"
      >
        <span className="font-medium text-xs sm:text-sm min-w-0 flex-1 pr-2 whitespace-normal break-words">
          {notifications.notifications.length > 0
            ? renderNotification(notifications.notifications[0].notification)
            : "No Notifications"}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 mt-0.5 transition-transform duration-200 ${
            isNotificationsOpen ? "rotate-180" : ""
          }`}
        />
      </div>

      {isNotificationsOpen && (
        <div
          className="notifications-bar absolute left-0 right-0 top-full z-50 overflow-hidden rounded-b-2xl bg-popover border border-border shadow-lg"
        >
          <div className="max-h-60 sm:max-h-64 overflow-y-auto">
            {notifications.notifications.length === 0 ? (
              <p className="p-3 sm:p-4 text-xs sm:text-sm text-muted-foreground text-center">
                {notifications.isLoading ? "Loading..." : "No new notifications"}
              </p>
            ) : (
              notifications.notifications.slice(1).map((note, index) => (
                <div
                  key={index}
                  className="p-2.5 sm:p-3 border-b bg-accent border-border text-xs sm:text-sm whitespace-normal break-words hover:bg-accent/30 cursor-pointer"
                >
                  {renderNotification(note.notification)}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};