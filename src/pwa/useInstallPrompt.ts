import { useCallback, useEffect, useState } from "react";
import { installEnabledFor } from "./config";

// Chromium browsers (Chrome, Edge, Android) fire this event when the app can be
// installed. It is not in the standard DOM typings.
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export type InstallRoute = "prompt" | "ios" | "mac-safari" | "none";

function isStandalone(): boolean {
  const nav = navigator as Navigator & { standalone?: boolean };
  return window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true;
}

function detectManualRoute(): InstallRoute {
  const ua = navigator.userAgent;
  const iPadOnMac = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  if (/iPhone|iPad|iPod/.test(ua) || iPadOnMac) return "ios";
  const safari = /Safari/.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|Edg|OPR|Android/.test(ua);
  if (safari && /Macintosh/.test(ua)) return "mac-safari";
  return "none";
}

export function useInstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [manualRoute, setManualRoute] = useState<InstallRoute>("none");
  const enabled = typeof window !== "undefined" && installEnabledFor(window.location.hostname);

  useEffect(() => {
    if (!enabled) return;
    setInstalled(isStandalone());
    setManualRoute(detectManualRoute());

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, [enabled]);

  const install = useCallback(async () => {
    if (!deferred) return;
    await deferred.prompt();
    const choice = await deferred.userChoice;
    if (choice.outcome === "accepted") setInstalled(true);
    setDeferred(null);
  }, [deferred]);

  let route: InstallRoute = "none";
  if (enabled && !installed) route = deferred ? "prompt" : manualRoute;

  return { route, install };
}
