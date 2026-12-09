// Installing Biozoe is switched on only at its permanent address. An installed
// app is tied to the address it was installed from, so installs from a
// temporary address would all need reinstalling after a move.
export const CANONICAL_HOST = "biozoe.aifreedomtrust.com";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);

export function installEnabledFor(hostname: string): boolean {
  return hostname === CANONICAL_HOST || LOCAL_HOSTS.has(hostname);
}

export const MANIFEST_FILE = "manifest.webmanifest";
export const SERVICE_WORKER_FILE = "sw.js";
export const UPDATE_READY_EVENT = "biozoe:update-ready";
export const APPLY_UPDATE_MESSAGE = "biozoe:apply-update";
