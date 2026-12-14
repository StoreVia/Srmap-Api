/// <reference lib="webworker" />

import { CacheFirst, ExpirationPlugin, NetworkFirst, NetworkOnly } from "serwist";
import { installSerwist } from "@serwist/sw";
import type { PrecacheEntry } from "@serwist/precaching";

declare global {
  interface WorkerGlobalScope {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

self.addEventListener("message", event => {
  if (event.data === "SRMAPI_BUILD_ID") {
    event.ports[0]?.postMessage(process.env.SRMAPI_BUILD_ID);
  }
});

installSerwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [
    {
      matcher: ({ url }) =>
        url.origin === "https://student.srmap.edu.in" &&
        url.pathname.startsWith("/srmapstudentcorner/resources/photos/"),
      handler: new NetworkOnly(),
    },
    {
      matcher: ({ url }) =>
        url.pathname === "/_next/image" &&
        url.searchParams.get("url")?.startsWith("https://student.srmap.edu.in/srmapstudentcorner/resources/photos/") === true,
      handler: new NetworkOnly(),
    },
    {
      matcher: ({ url }) => url.pathname.startsWith("/student/srmapstudentcorner/resources/photos/"),
      handler: new NetworkOnly(),
    },
    {
      matcher: ({ url }) => url.pathname.startsWith("/student/srmapstudentcorner/captchas"),
      handler: new NetworkOnly(),
    },
    {
      matcher: ({ url }) =>
        url.pathname === "/student-enhancer.js",
      handler: new NetworkOnly(),
    },
    {
      matcher: ({ request, url }) =>
        request.destination === "image" &&
        url.origin === self.location.origin &&
        !url.pathname.startsWith("/student/"),
      handler: new CacheFirst({
        cacheName: "site-images",
        plugins: [
          new ExpirationPlugin({
            maxEntries: 200,
            maxAgeSeconds: 60 * 60 * 24 * 30,
          }),
        ],
      }),
    },
    {
      matcher: ({ request, url }) =>
        request.destination === "image" &&
        url.origin === "https://www.srmap.edu.in" &&
        url.pathname.startsWith("/wp-content/uploads/"),
      handler: new CacheFirst({
        cacheName: "faculty-profile-images",
        plugins: [
          new ExpirationPlugin({
            maxEntries: 700,
            maxAgeSeconds: 60 * 60 * 24 * 30,
          }),
        ],
      }),
    },
    {
      matcher: ({ url, request }) =>
        url.origin === self.location.origin && url.pathname.startsWith("/_next/static/") &&
        (request.destination === "script" || request.destination === "style" || request.destination === "font"),
      handler: new CacheFirst({
        cacheName: "next-static-assets",
        plugins: [new ExpirationPlugin({ maxEntries: 300, maxAgeSeconds: 365 * 86400 })],
      }),
    },
    {
      matcher: ({ request, url }) =>
        url.origin === self.location.origin && request.mode === "navigate" &&
        !/^\/(api|student)(?:\/|$)/.test(url.pathname),
      handler: new NetworkFirst({
        cacheName: "portal-pages",
        plugins: [new ExpirationPlugin({ maxEntries: 30, maxAgeSeconds: 86400 })],
      }),
    },
    {
      matcher: ({ request, url }) =>
        url.origin === self.location.origin && (request.destination === "script" || request.destination === "style"),
      handler: new NetworkOnly({ fetchOptions: { cache: "no-cache" } }),
    },
  ],
  cleanupOutdatedCaches: true,
});
