"use client";
import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { PlayStoreLogo, WhatsAppLogo } from "@/components/icons/AppLogos";
import { playStoreUrl } from "@/config/apps";
import { whatsapp } from "@/shared/utils/functions";

const SWITCH_INTERVAL = 10000;
const playStoreFirst = Math.random() < 0.5;

export const HeaderAppButton: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const [isAndroid] = useState(() => typeof navigator !== "undefined" && /android/i.test(navigator.userAgent));
  const [showPlayStore, setShowPlayStore] = useState(isAndroid && playStoreFirst);

  useEffect(() => {
    if (!isAndroid) return;
    const timer = setInterval(() => setShowPlayStore((current) => !current), SWITCH_INTERVAL);
    return () => clearInterval(timer);
  }, [isAndroid]);

  const handleClick = () => {
    if (showPlayStore) window.open(playStoreUrl, "_blank");
    else whatsapp();
  };

  return (
    <Button
      type="button"
      onClick={handleClick}
      className={`relative size-10 shrink-0 overflow-hidden border border-white/10 bg-white/5 px-0 text-xs hover:bg-emerald-400/10 ${isAndroid ? "sm:w-32" : "sm:w-auto sm:px-4"} ${showPlayStore ? "text-foreground" : "text-emerald-300"}`}
      aria-label={showPlayStore ? "Get the Srmapi app on Google Play" : "Join the Srmapi WhatsApp channel"}
    >
      {isAndroid ? (
        <AnimatePresence initial={false}>
          <motion.span
            key={showPlayStore ? "playstore" : "whatsapp"}
            initial={{ y: "100%" }}
            animate={{ y: "0%" }}
            exit={{ y: "-100%" }}
            transition={{ duration: reducedMotion ? 0 : 0.5, ease: "easeInOut" }}
            className="absolute inset-0 flex items-center justify-center gap-2"
          >
            {showPlayStore ? <PlayStoreLogo /> : <WhatsAppLogo />}
            <span className="hidden sm:inline">{showPlayStore ? "Google Play" : "WhatsApp"}</span>
          </motion.span>
        </AnimatePresence>
      ) : (
        <>
          <WhatsAppLogo />
          <span className="hidden sm:inline">WhatsApp</span>
        </>
      )}
    </Button>
  );
};