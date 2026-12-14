"use client";
import { useEffect } from "react";

export default function ServiceWorkerUpdates() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;

    const workers = navigator.serviceWorker;
    let controller = workers.controller;
    let registration: ServiceWorkerRegistration | undefined;
    let reloading = false;
    let disposed = false;

    const onControllerChange = () => {
      const previous = controller;
      controller = workers.controller;
      if (!previous || !controller || previous === controller || reloading) return;

      const channel = new MessageChannel();
      channel.port1.onmessage = ({ data }) => {
        channel.port1.close();
        if (disposed || reloading || data === process.env.SRMAPI_BUILD_ID) return;
        reloading = true;
        window.location.reload();
      };
      controller.postMessage("SRMAPI_BUILD_ID", [channel.port2]);
    };

    const checkForUpdates = () => {
      if (document.visibilityState === "visible" && navigator.onLine && !registration?.installing) {
        registration?.update().catch(() => {});
      }
    };

    workers.addEventListener("controllerchange", onControllerChange);
    workers.register("/sw.js", { updateViaCache: "none" }).then(result => {
      registration = result;
      if (!disposed && result.active) checkForUpdates();
    }).catch(() => {});

    const timer = window.setInterval(checkForUpdates, 30 * 60 * 1000);
    document.addEventListener("visibilitychange", checkForUpdates);
    window.addEventListener("online", checkForUpdates);
    return () => {
      disposed = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", checkForUpdates);
      window.removeEventListener("online", checkForUpdates);
      workers.removeEventListener("controllerchange", onControllerChange);
    };
  }, []);

  return null;
}
