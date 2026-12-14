"use client";

import { useEffect, useRef, useState } from "react";

interface TurnstileApi {
  render: (container: HTMLElement, options: Record<string, unknown>) => string;
  remove: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITEKEY;
let scriptReady: Promise<TurnstileApi> | undefined;

function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!scriptReady) {
    scriptReady = new Promise<TurnstileApi>((resolve, reject) => {
      const script = document.createElement("script");
      const fail = () => {
        script.remove();
        scriptReady = undefined;
        reject(new Error("Cloudflare verification could not load."));
      };

      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.onload = () => window.turnstile ? resolve(window.turnstile) : fail();
      script.onerror = fail;
      document.head.appendChild(script);
    });
  }
  return scriptReady;
}

type TokenHandler = (token: string | null) => void;

export function Turnstile({ onTokenChange }: { onTokenChange: TokenHandler }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const host = wrapper.current;
    if (!host) return;
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      if (width > 0) setScale(Math.min(1, width / 300));
    });
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const target = container.current;
    if (!target) return;

    const resolution = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    const refresh = () => setAttempt(value => value + 1);
    resolution.addEventListener("change", refresh);

    let active = true;
    let widgetId: string | undefined;
    const invalidate = () => {
      if (active) onTokenChange(null);
    };
    const fail = () => {
      if (!active) return;
      invalidate();
      setFailed(true);
    };

    invalidate();
    setFailed(false);
    loadTurnstile().then(api => {
      if (!active) return;
      widgetId = api.render(target, {
        sitekey,
        theme: "dark",
        appearance: "always",
        size: "flexible",
        callback: (token: string) => {
          if (!active) return;
          setFailed(false);
          onTokenChange(token);
        },
        "expired-callback": invalidate,
        "timeout-callback": invalidate,
        "error-callback": fail,
      });
    }).catch(fail);

    return () => {
      active = false;
      resolution.removeEventListener("change", refresh);
      if (widgetId) window.turnstile?.remove(widgetId);
    };
  }, [attempt, onTokenChange]);

  return (
    <div ref={wrapper} className="w-full min-w-0">
      <div className="relative w-full overflow-clip" style={{ height: 65 * scale }}>
        <div
          ref={container}
          className="absolute left-0 top-0 w-full min-w-[300px] origin-top-left leading-[0]"
          style={{ transform: scale < 1 ? `scale(${scale})` : undefined }}
        />
      </div>
      {failed && (
        <p role="alert" className="mt-2 text-center text-sm text-muted-foreground">
          Verification failed.{" "}
          <button type="button" className="text-blue-300 underline" onClick={() => setAttempt(value => value + 1)}>
            Retry
          </button>
        </p>
      )}
    </div>
  );
}

export function useTurnstile() {
  const [token, setToken] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  function reset() {
    setToken(null);
    setAttempt(value => value + 1);
  }

  return { token, reset, widget: <Turnstile key={attempt} onTokenChange={setToken} /> };
}
