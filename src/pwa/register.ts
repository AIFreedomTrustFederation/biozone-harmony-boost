import {
  APPLY_UPDATE_MESSAGE,
  MANIFEST_FILE,
  SERVICE_WORKER_FILE,
  UPDATE_READY_EVENT,
  installEnabledFor,
} from "./config";

let waitingWorker: ServiceWorker | null = null;

function announceUpdate(worker: ServiceWorker) {
  waitingWorker = worker;
  window.dispatchEvent(new Event(UPDATE_READY_EVENT));
}

export function hasWaitingUpdate(): boolean {
  return waitingWorker !== null;
}

// Swap to the waiting release, then reload once it has taken over.
export function applyUpdate(): void {
  if (!waitingWorker) return;
  let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (reloaded) return;
    reloaded = true;
    window.location.reload();
  });
  waitingWorker.postMessage(APPLY_UPDATE_MESSAGE);
}

function linkManifest(base: string) {
  if (document.querySelector('link[rel="manifest"]')) return;
  const link = document.createElement("link");
  link.rel = "manifest";
  link.href = base + MANIFEST_FILE;
  document.head.appendChild(link);
}

async function registerServiceWorker(base: string) {
  if (!("serviceWorker" in navigator)) return;
  const registration = await navigator.serviceWorker.register(base + SERVICE_WORKER_FILE, { scope: base });

  const watch = (worker: ServiceWorker | null) => {
    if (!worker) return;
    worker.addEventListener("statechange", () => {
      // "installed" with an existing controller means a newer release is waiting.
      if (worker.state === "installed" && navigator.serviceWorker.controller) announceUpdate(worker);
    });
  };

  if (registration.waiting && navigator.serviceWorker.controller) announceUpdate(registration.waiting);
  watch(registration.installing);
  registration.addEventListener("updatefound", () => watch(registration.installing));

  // Check for a new release whenever the app comes back into view.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") registration.update().catch(() => undefined);
  });
}

export function setupInstallableApp(): void {
  if (!installEnabledFor(window.location.hostname)) return;
  const base = import.meta.env.BASE_URL;
  linkManifest(base);
  if (import.meta.env.PROD) {
    window.addEventListener("load", () => {
      registerServiceWorker(base).catch(() => undefined);
    });
  }
}
